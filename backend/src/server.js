import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { z } from 'zod'

const app = express()
const port = Number(process.env.PORT || 4000)

app.use(helmet({ crossOriginResourcePolicy: false }))

const allowedOrigins = new Set([
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean))

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true)
    callback(new Error('Origin not allowed'))
  },
  methods: ['GET','POST','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}))

const requestCounts = new Map()
app.use((req, res, next) => {
  const key = req.ip || 'unknown'
  const now = Date.now()
  const entry = requestCounts.get(key) || { count: 0, resetAt: now + 60_000 }
  if (now > entry.resetAt) {
    entry.count = 0
    entry.resetAt = now + 60_000
  }
  entry.count += 1
  requestCounts.set(key, entry)
  if (entry.count > 300) {
    return res.status(429).json({ error: 'Too many requests', retryAfterSeconds: 60 })
  }
  next()
})

app.use(express.json({ limit: '1mb' }))

const disasters = [{ id:'DS-001', name:'Riverine Flood — Brahmapuri', type:'Flood', severity:'Critical', status:'Active', source:'Simulated', areas:3 }]
const areas = [{ id:'AR-1', name:'Kaveri Nagar', district:'Brahmapuri', population:1850, affected:620, severity:'Critical', priority:94 }]
const requests = [{ id:'ER-1042', requester:'Anita Rao', location:'Kaveri Nagar', category:'Drinking Water', quantity:600, urgency:'Critical', status:'Approved' }]
const inventory = [{ id:'INV-201', name:'Food Kits', sku:'FD-KIT-01', category:'Food', available:980, reserved:260, warehouse:'Central Relief Hub' }]
const warehouses = [{ id:'WH-1', name:'Central Relief Hub', city:'Brahmapuri', status:'Operational' }]
const vehicles = [{ id:'TR-18', registration:'OD-05-TR-18', type:'Truck', capacity:'4 tonnes', status:'Available' }]
const orders = [{ id:'RO-501', disaster:'Flood — Brahmapuri', area:'Kaveri Nagar', priority:'Critical', status:'Pending Approval' }]
const deliveries = [{ id:'DL-701', order:'RO-501', vehicle:'TR-18', destination:'Kaveri Nagar', status:'In Transit' }]

const schemas = {
  disaster: z.object({
    name: z.string().trim().min(3).max(120),
    type: z.string().trim().min(2).max(40),
    severity: z.enum(['Low','Moderate','High','Critical']),
    status: z.enum(['Monitoring','Active','Contained','Recovery','Closed']).optional(),
  }).passthrough(),
  area: z.object({
    name: z.string().trim().min(2).max(120),
    district: z.string().trim().min(2).max(120).optional(),
    population: z.coerce.number().int().nonnegative().optional(),
    affected: z.coerce.number().int().nonnegative().optional(),
    severity: z.enum(['Low','Moderate','High','Critical']).optional(),
  }).passthrough(),
  request: z.object({
    requester: z.string().trim().min(2).max(120),
    location: z.string().trim().min(2).max(160),
    category: z.string().trim().min(2).max(60),
    quantity: z.coerce.number().int().positive().max(1_000_000),
    urgency: z.enum(['Low','Moderate','High','Critical']),
  }).passthrough(),
  inventory: z.object({
    name: z.string().trim().min(2).max(120),
    sku: z.string().trim().min(2).max(60).optional(),
    category: z.string().trim().min(2).max(60),
    quantity: z.coerce.number().int().nonnegative().max(10_000_000),
    warehouse: z.string().trim().min(2).max(120),
  }).passthrough(),
  vehicle: z.object({
    registration: z.string().trim().min(3).max(30),
    type: z.string().trim().min(2).max(60),
    capacity: z.string().trim().min(1).max(40),
    driver: z.string().trim().min(2).max(120).optional(),
  }).passthrough(),
}

function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        issues: parsed.error.issues.map(issue => ({ path: issue.path.join('.'), message: issue.message })),
      })
    }
    req.validatedBody = parsed.data
    next()
  }
}

app.get('/api/health', (_req, res) => res.json({ status:'healthy', mode:'demo', service:'ResQ Swarm AI backend' }))
app.get('/api/profile', (_req, res) => res.json({ id:'demo-admin', name:'Arjun Okafor', role:'Super Admin', mode:'demo' }))
app.get('/api/disasters', (_req, res) => res.json(disasters))
app.post('/api/disasters', validate(schemas.disaster), (req, res) => { const item={ id:`DS-${Date.now()}`, source:'Manually Entered — Demo', status:req.validatedBody.status || 'Monitoring', areas:0, ...req.validatedBody }; disasters.push(item); res.status(201).json(item) })
app.get('/api/areas', (_req, res) => res.json(areas))
app.post('/api/areas', validate(schemas.area), (req, res) => { const item={ id:`AR-${Date.now()}`, ...req.validatedBody }; areas.push(item); res.status(201).json(item) })
app.get('/api/requests', (_req, res) => res.json(requests))
app.post('/api/requests', validate(schemas.request), (req, res) => { const item={ id:`ER-${Date.now()}`, status:'New', ...req.validatedBody }; requests.push(item); res.status(201).json(item) })
app.get('/api/inventory', (_req, res) => res.json(inventory))
app.post('/api/inventory', validate(schemas.inventory), (req, res) => { const item={ id:`INV-${Date.now()}`, available:req.validatedBody.quantity, reserved:0, status:req.validatedBody.quantity > 0 ? 'Healthy' : 'Out of Stock', ...req.validatedBody }; inventory.push(item); res.status(201).json(item) })
app.get('/api/warehouses', (_req, res) => res.json(warehouses))
app.get('/api/vehicles', (_req, res) => res.json(vehicles))
app.post('/api/vehicles', validate(schemas.vehicle), (req, res) => { const existing=vehicles.some(vehicle=>vehicle.registration===req.validatedBody.registration); if(existing) return res.status(409).json({error:'Duplicate vehicle registration'}); const item={ id:`VH-${Date.now()}`, status:'Available', ...req.validatedBody }; vehicles.push(item); res.status(201).json(item) })
app.get('/api/orders', (_req, res) => res.json(orders))
app.post('/api/orders', (req, res) => { const item={ id:`RO-${Date.now()}`, status:'Pending Approval', ...req.body }; orders.push(item); res.status(201).json(item) })
app.patch('/api/orders/:id/approve', (req, res) => { const item=orders.find(x=>x.id===req.params.id); if(!item) return res.status(404).json({error:'Relief order not found'}); item.status='Approved'; res.json(item) })
app.get('/api/deliveries', (_req, res) => res.json(deliveries))
app.get('/api/notifications', (_req,res)=>res.json([{id:'N-1',type:'Approval Request',title:'RO-501 is awaiting dispatch approval',read:false}]))
app.get('/api/reports/overview', (_req,res)=>res.json({activeDisasters:1,affectedAreas:3,criticalRequests:1,availableInventory:3488,activeWarehouses:2,availableVehicles:3,activeOrders:2,completedDeliveries:7}))
app.post('/api/ai/analyse-disaster', (_req,res)=>res.json({mode:'demo',risk:'High',summary:'Simulated flood risk assessment. Weather source not configured.',verified:false}))
app.post('/api/ai/coordinate-relief', (_req,res)=>res.json({runId:`RUN-${Date.now()}`,status:'Awaiting Approval',mode:'demo',proposedOrders:1,warning:'Human approval required before dispatch.'}))
app.get('/api/ai/agents', (_req,res)=>res.json(['Weather Intelligence','Affected Area Intelligence','Inventory Intelligence','Vehicle Fleet','Route Optimization','Emergency Order','Delivery Coordination','Central Orchestrator'].map(name=>({name,status:'Completed'}))))
app.get('/api/ai/runs', (_req,res)=>res.json([{id:'RUN-DEMO-001',status:'Awaiting Approval',mode:'demo'}]))

app.use((req, res) => res.status(404).json({ error:'API route not found', path:req.originalUrl }))

export { app }

export default app

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, '127.0.0.1', () => console.log(`ResQ Swarm AI backend listening on http://127.0.0.1:${port}`))
}
