import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'

const app = express()
const port = Number(process.env.PORT || 4000)

app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://127.0.0.1:5173' }))
app.use(express.json({ limit: '1mb' }))

const disasters = [{ id:'DS-001', name:'Riverine Flood — Brahmapuri', type:'Flood', severity:'Critical', status:'Active', source:'Simulated', areas:3 }]
const areas = [{ id:'AR-1', name:'Kaveri Nagar', district:'Brahmapuri', population:1850, affected:620, severity:'Critical', priority:94 }]
const requests = [{ id:'ER-1042', requester:'Anita Rao', location:'Kaveri Nagar', category:'Drinking Water', quantity:600, urgency:'Critical', status:'Approved' }]
const inventory = [{ id:'INV-201', name:'Food Kits', sku:'FD-KIT-01', category:'Food', available:980, reserved:260, warehouse:'Central Relief Hub' }]
const warehouses = [{ id:'WH-1', name:'Central Relief Hub', city:'Brahmapuri', status:'Operational' }]
const vehicles = [{ id:'TR-18', registration:'OD-05-TR-18', type:'Truck', capacity:'4 tonnes', status:'Available' }]
const orders = [{ id:'RO-501', disaster:'Flood — Brahmapuri', area:'Kaveri Nagar', priority:'Critical', status:'Pending Approval' }]
const deliveries = [{ id:'DL-701', order:'RO-501', vehicle:'TR-18', destination:'Kaveri Nagar', status:'In Transit' }]

app.get('/api/health', (_req, res) => res.json({ status:'healthy', mode:'demo', service:'ResQ Swarm AI backend' }))
app.get('/api/profile', (_req, res) => res.json({ id:'demo-admin', name:'Arjun Okafor', role:'Super Admin', mode:'demo' }))
app.get('/api/disasters', (_req, res) => res.json(disasters))
app.post('/api/disasters', (req, res) => { const item={ id:`DS-${Date.now()}`, source:'Manually Entered — Demo', status:'Monitoring', areas:0, ...req.body }; disasters.push(item); res.status(201).json(item) })
app.get('/api/areas', (_req, res) => res.json(areas))
app.post('/api/areas', (req, res) => { const item={ id:`AR-${Date.now()}`, ...req.body }; areas.push(item); res.status(201).json(item) })
app.get('/api/requests', (_req, res) => res.json(requests))
app.post('/api/requests', (req, res) => { const item={ id:`ER-${Date.now()}`, status:'New', ...req.body }; requests.push(item); res.status(201).json(item) })
app.get('/api/inventory', (_req, res) => res.json(inventory))
app.post('/api/inventory', (req, res) => { const item={ id:`INV-${Date.now()}`, available:Number(req.body.quantity || 0), reserved:0, ...req.body }; inventory.push(item); res.status(201).json(item) })
app.get('/api/warehouses', (_req, res) => res.json(warehouses))
app.get('/api/vehicles', (_req, res) => res.json(vehicles))
app.post('/api/vehicles', (req, res) => { const item={ id:`VH-${Date.now()}`, status:'Available', ...req.body }; vehicles.push(item); res.status(201).json(item) })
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
