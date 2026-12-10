import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  CloudRain, Crosshair, Database, FileText, LayoutDashboard, Map, Menu,
  PackageCheck, Radio, Search, Settings, ShieldCheck, Siren, Truck,
  Users, Warehouse, X, BrainCircuit, Clock3, CheckCircle2,
  Bell, Boxes, ChevronLeft, ChevronRight, ClipboardList,
  Activity, AlertTriangle
} from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'
import { runReliefAnalysis } from './services/api.js'

const demoDisasters = [
  { id: 'DS-001', name: 'Riverine Flood — Brahmapuri', type: 'Flood', severity: 'Critical', status: 'Active', areas: 3, source: 'Simulated' },
  { id: 'DS-002', name: 'Cyclone Watch — East Coast', type: 'Cyclone', severity: 'High', status: 'Monitoring', areas: 2, source: 'Simulated' },
]
const demoAreas = [
  { name: 'Kaveri Nagar', village: 'Kaveri Nagar', district: 'Brahmapuri', population: 1850, affected: 620, severity: 'Critical', priority: 94, lat: 20.28, lng: 85.82, state: 'Odisha' },
  { name: 'Lotus Colony', village: 'Lotus Colony', district: 'Brahmapuri', population: 1320, affected: 410, severity: 'High', priority: 82, lat: 20.31, lng: 85.86, state: 'Odisha' },
  { name: 'Riverbend', village: 'Riverbend', district: 'Brahmapuri', population: 980, affected: 290, severity: 'Moderate', priority: 67, lat: 20.25, lng: 85.79, state: 'Odisha' },
]
const demoRequests = [
  { id: 'ER-1042', requester: 'Anita Rao', location: 'Kaveri Nagar', category: 'Drinking Water', quantity: 600, urgency: 'Critical', status: 'Approved' },
  { id: 'ER-1043', requester: 'Mohit Das', location: 'Lotus Colony', category: 'Food', quantity: 350, urgency: 'High', status: 'Under Review' },
  { id: 'ER-1044', requester: 'S. Patnaik', location: 'Riverbend', category: 'Medicine', quantity: 120, urgency: 'High', status: 'Assigned' },
]
const demoInventory = [
  { id: 'INV-201', name: 'Food Kits', sku: 'FD-KIT-01', category: 'Food', quantity: 1240, available: 980, reserved: 260, warehouse: 'Central Relief Hub', status: 'Healthy' },
  { id: 'INV-202', name: 'Drinking Water — 20L', sku: 'WAT-20L', category: 'Drinking Water', quantity: 1800, available: 1420, reserved: 380, warehouse: 'Central Relief Hub', status: 'Healthy' },
  { id: 'INV-203', name: 'Emergency Medicines', sku: 'MED-BOX', category: 'Medicine', quantity: 280, available: 48, reserved: 232, warehouse: 'East Coast Depot', status: 'Low Stock' },
]
const navItems = [
  ['Overview', '/', LayoutDashboard], ['Disaster Monitoring', '/disasters', Siren], ['Affected Areas', '/areas', Crosshair],
  ['AI Agent Command Center', '/agents', BrainCircuit], ['Emergency Requests', '/requests', ClipboardList], ['Inventory Management', '/inventory', Boxes],
  ['Warehouses', '/warehouses', Warehouse], ['Vehicle Fleet', '/vehicles', Truck], ['Route Optimization', '/routes', Map],
  ['Relief Orders', '/orders', PackageCheck], ['Delivery Tracking', '/deliveries', Radio], ['Reports & Analytics', '/reports', FileText],
  ['Notifications', '/notifications', Bell], ['User Management', '/users', Users], ['Audit Logs', '/audit', Activity], ['Settings', '/settings', Settings],
]

function MiniMap({ height = 340 }) {
  useEffect(() => {
    const map = L.map('operational-map', { zoomControl: true }).setView([20.28, 85.82], 11)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(map)
    const add = (lat, lng, color, title, text) => L.circleMarker([lat, lng], { radius: 8, fillColor: color, color: '#fff', weight: 2, fillOpacity: 0.95 }).addTo(map).bindPopup(`<strong>${title}</strong><br/>${text}`)
    add(20.28,85.82,'#ef4444','Kaveri Nagar','620 affected · Critical')
    add(20.31,85.86,'#f97316','Lotus Colony','410 affected · High')
    add(20.25,85.79,'#eab308','Riverbend','290 affected · Moderate')
    add(20.34,85.75,'#38bdf8','Central Relief Hub','1,240 food kits available')
    add(20.22,85.88,'#22c55e','Vehicle TR-18','Available · 4.0 tonne')
    L.polyline([[20.34,85.75],[20.31,85.86],[20.28,85.82]], { color:'#38bdf8', weight:4, dashArray:'8 8' }).addTo(map)
    return () => map.remove()
  }, [])
  return <div id="operational-map" style={{ height }} />
}

function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery,setSearchQuery] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    const focusSearch = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector('.global-search input')?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><ShieldCheck size={20}/></div>{!collapsed && <div><b>RESQ</b><span>SWARM AI</span></div>}</div>
      <button className="collapse-btn" aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight/> : <ChevronLeft/>}</button>
      <nav>{navItems.map(([label, path, Icon]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setMobileOpen(false)} title={collapsed ? label : undefined}><Icon size={18}/>{!collapsed && <span>{label}</span>}</NavLink>)}</nav>
    </aside>
    {mobileOpen && <div className="mobile-backdrop" onClick={() => setMobileOpen(false)} />}
    <div className="main-shell">
      <header className="topbar">
        <button className="mobile-menu" aria-label="Open navigation menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
        <div className="global-search"><Search size={16}/><input aria-label="Global search" value={searchQuery} onChange={event=>setSearchQuery(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'){const query=searchQuery.toLowerCase();const match=navItems.find(([label])=>label.toLowerCase().includes(query));if(match)navigate(match[1])}}} placeholder="Search disasters, areas, requests…"/><kbd>⌘ K</kbd></div>
        <div className="top-actions">
          <span className="mode-pill"><span/>DEMO MODE</span>
          <span className="health"><Radio size={14}/> AI HEALTHY</span>
          <button className="icon-btn"><Bell size={18}/><i/></button>
          <button className="profile"><div>AO</div><span><b>Arjun Okafor</b><small>Super Admin</small></span></button>
        </div>
      </header>
      <main id="main-content">{children}</main>
    </div>
  </div>
}

function PageHeader({ eyebrow, title, action, onAction }) {
  return <div className="page-header"><div><p>{eyebrow}</p><h1>{title}</h1></div>{action && <button className="primary-btn" onClick={onAction}>{action}</button>}</div>
}

function Status({ value }) { const c = String(value).toLowerCase().replaceAll(' ','-'); return <span className={`status status-${c}`}><i/> {value}</span> }

function Kpi({ icon: Icon, label, value, tone, detail, to }) {
  const navigate = useNavigate()
  return <button className="kpi" onClick={() => to && navigate(to)}><div className={`kpi-icon ${tone}`}><Icon size={19}/></div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></button>
}

function Card({ title, subtitle, children, className='' }) { return <section className={`card ${className}`}><div className="card-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div>{children}</section> }

function Dashboard() {
  const kpis = [
    ['Active Disasters',2,'critical','/disasters',Siren],['Affected Areas',3,'blue','/areas',Crosshair],['People Requiring Assistance',1320,'orange','/areas',Users],['Critical Requests',1,'critical','/requests',AlertTriangle],
    ['Pending Requests',2,'yellow','/requests',Clock3],['Available Inventory',3488,'green','/inventory',Boxes],['Active Warehouses',2,'blue','/warehouses',Warehouse],['Available Vehicles',3,'green','/vehicles',Truck],
    ['Vehicles on Route',1,'blue','/deliveries',Radio],['Active Relief Orders',2,'orange','/orders',PackageCheck],['Completed Deliveries',7,'green','/deliveries',CheckCircle2],['Failed Deliveries',0,'grey','/deliveries',X],
  ]
  const requestData = [{d:'Mon',v:24},{d:'Tue',v:31},{d:'Wed',v:28},{d:'Thu',v:43},{d:'Fri',v:38},{d:'Sat',v:52},{d:'Sun',v:47}]
  const supplyData = [{name:'Food',v:1240},{name:'Water',v:1800},{name:'Medicine',v:280},{name:'Kits',v:410},{name:'Blankets',v:758}]
  const deliveryData = [{name:'Mon',done:4,pending:2},{name:'Tue',done:5,pending:3},{name:'Wed',done:7,pending:2},{name:'Thu',done:6,pending:4},{name:'Fri',done:9,pending:2},{name:'Sat',done:11,pending:3},{name:'Sun',done:7,pending:1}]
  const navigate = useNavigate()
  return <>
    <PageHeader eyebrow="Operations Command Center" title="Emergency Operations Overview" action="RUN FLOOD RELIEF SIMULATION" onAction={() => navigate('/agents')}/>
    <div className="kpi-grid">{kpis.map(([label,value,tone,to,Icon]) => <Kpi key={label} icon={Icon} label={label} value={value} tone={tone} detail="Historical change not yet available" to={to}/>)}</div>
    <div className="dashboard-grid">
      <Card title="Live Operational Map" subtitle="Simulated relief operations · OpenStreetMap / Leaflet" className="map-card"><MiniMap height={390}/><div className="map-legend"><span><i className="red"/>Disaster</span><span><i className="orange"/>Affected area</span><span><i className="blue"/>Warehouse</span><span><i className="green"/>Available vehicle</span></div></Card>
      <Card title="Response Activity" subtitle="Live demo event stream" className="activity-card"><div className="activity-list">
        {[['Critical emergency request','Kaveri Nagar requires drinking water','2 min ago','red'],['Inventory reserved','600 water units assigned to ER-1042','8 min ago','blue'],['Vehicle assigned','TR-18 assigned to Central Relief Hub','12 min ago','green'],['AI analysis completed','Affected Area Agent ranked 3 villages','18 min ago','purple'],['Weather report','Simulated flood risk increased','24 min ago','orange']].map(([a,b,t,c]) => <div className="activity-item" key={a}><span className={`dot ${c}`}/><div><b>{a}</b><p>{b}</p></div><small>{t}</small></div>)}
      </div></Card>
      <Card title="Emergency Requests" subtitle="Requests over the last 7 days"><ResponsiveContainer width="100%" height={220}><AreaChart data={requestData}><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35}/><stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#263244"/><XAxis dataKey="d" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Area type="monotone" dataKey="v" stroke="#38bdf8" fill="url(#a)"/></AreaChart></ResponsiveContainer></Card>
      <Card title="Supply Distribution" subtitle="Units currently available"><ResponsiveContainer width="100%" height={220}><BarChart data={supplyData}><CartesianGrid stroke="#263244"/><XAxis dataKey="name" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Bar dataKey="v" fill="#22c55e" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></Card>
      <Card title="Delivery Performance" subtitle="Completed vs pending"><ResponsiveContainer width="100%" height={220}><LineChart data={deliveryData}><CartesianGrid stroke="#263244"/><XAxis dataKey="name" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Legend/><Line type="monotone" dataKey="done" stroke="#22c55e"/><Line type="monotone" dataKey="pending" stroke="#f97316"/></LineChart></ResponsiveContainer></Card>
      <Card title="Quick Actions" subtitle="Common command operations"><div className="quick-actions">
        <button onClick={()=>navigate('/disasters')}><Siren/>Create Disaster</button><button onClick={()=>navigate('/requests')}><ClipboardList/>Add Emergency Request</button><button onClick={()=>navigate('/inventory')}><Boxes/>Add Inventory</button><button onClick={()=>navigate('/vehicles')}><Truck/>Register Vehicle</button><button onClick={()=>navigate('/orders')}><PackageCheck/>Create Relief Order</button><button onClick={()=>navigate('/agents')}><BrainCircuit/>Run AI Analysis</button><button onClick={()=>navigate('/routes')}><Map/>View Live Map</button>
      </div></Card>
    </div>
  </>
}

function TablePage({ title, eyebrow, columns, rows, action='Add Record', onAction }) {
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState('All')
  const visible=useMemo(()=>rows.filter(r=>Object.values(r).join(' ').toLowerCase().includes(query.toLowerCase())) .filter(r=>filter==='All'||Object.values(r).includes(filter)),[rows,query,filter])
  const filters=['All',...new Set(rows.flatMap(r=>Object.values(r).filter(v=>['Critical','High','Moderate','Active','Approved','Healthy','Low Stock','Available','Monitoring','Under Review','Assigned','Delivered'].includes(v)).slice(0,2)))]
  return <><PageHeader eyebrow={eyebrow} title={title} action={action} onAction={onAction}/><Card title={`${title} Registry`} subtitle={`${visible.length} records`}><div className="table-toolbar"><div className="table-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search records…"/></div><select value={filter} onChange={e=>setFilter(e.target.value)}>{filters.map(f=><option key={f}>{f}</option>)}</select></div><div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead><tbody>{visible.map((r,i)=><tr key={r.id||i}>{columns.map(c=><td key={c.key}>{c.status?<Status value={r[c.key]}/>:r[c.key]}</td>)}</tr>)}</tbody></table></div></Card></>
}

function SimpleFormModal({ title, fields, onClose, onSubmit }) {
  const [data,setData]=useState({})
  return <div className="modal-backdrop"><div className="modal"><div className="modal-head"><h2>{title}</h2><button onClick={onClose}><X/></button></div><div className="form-grid">{fields.map(f=><label key={f}>{f}<input placeholder={`Enter ${f.toLowerCase()}...`} value={data[f]||''} onChange={e=>setData({...data,[f]:e.target.value})}/></label>)}</div><div className="modal-actions"><button onClick={onClose}>Cancel</button><button className="primary-btn" onClick={()=>onSubmit(data)}>Save Record</button></div></div></div>
}

function ManagementPage({ kind }) {
  const [modal,setModal]=useState(false)
  const configs={
    disasters:['Disaster Monitoring','Crisis registry',demoDisasters,[['name','Disaster'],['type','Type'],['severity','Severity'],['status','Status'],['areas','Affected Areas'],['source','Source']],['Disaster Name','Disaster Type','Severity','Status','Geographic Coordinates']],
    areas:['Affected Areas','Population and priority intelligence',demoAreas,[['name','Area'],['district','District'],['population','Population'],['affected','Affected Population'],['severity','Severity'],['priority','Priority Score']],['Area Name','Village / Town','District','State','Latitude','Longitude','Population']],
    requests:['Emergency Requests','Needs intake and review',demoRequests,[['id','Request ID'],['requester','Requester'],['location','Location'],['category','Category'],['quantity','Quantity'],['urgency','Urgency'],['status','Status']],['Requester Name','Contact Number','Location','Disaster','Category','Quantity','Urgency']],
    inventory:['Inventory Management','Stock and warehouse availability',demoInventory,[['name','Item'],['sku','SKU'],['category','Category'],['available','Available'],['reserved','Reserved'],['warehouse','Warehouse'],['status','Status']],['Item Name','SKU','Category','Quantity','Unit','Warehouse','Minimum Stock']],
    warehouses:['Warehouses','Storage and dispatch facilities',[{name:'Central Relief Hub',city:'Brahmapuri',district:'Brahmapuri',capacity:'80%',status:'Operational',inventory:'1,240 food kits',manager:'Neha Singh'}, {name:'East Coast Depot',city:'Puri',district:'Puri',capacity:'64%',status:'Operational',inventory:'280 medicine boxes',manager:'R. Mohanty'}],[['name','Warehouse'],['city','City'],['district','District'],['capacity','Utilisation'],['status','Status'],['inventory','Key Inventory'],['manager','Manager']],['Warehouse Name','Address','City','District','Latitude','Longitude','Storage Capacity']],
    vehicles:['Vehicle Fleet','Field transport and availability',[{id:'TR-18',registration:'OD-05-TR-18',type:'Truck',capacity:'4 tonnes',driver:'M. Behera',status:'Available',location:'Central Relief Hub'},{id:'VN-07',registration:'OD-02-VN-07',type:'Van',capacity:'1.2 tonnes',driver:'A. Kumar',status:'On Route',location:'Kaveri Nagar'},{id:'AM-03',registration:'OD-01-AM-03',type:'Ambulance',capacity:'4 patients',driver:'Dr. N. Das',status:'Available',location:'East Coast Depot'}],[['registration','Registration'],['type','Type'],['capacity','Capacity'],['driver','Driver'],['status','Status'],['location','Location']],['Registration Number','Vehicle Type','Capacity','Capacity Unit','Driver Name','Contact Number']],
    orders:['Relief Orders','Approval and dispatch workflow',[{id:'RO-501',disaster:'Flood — Brahmapuri',area:'Kaveri Nagar',warehouse:'Central Relief Hub',priority:'Critical',status:'Pending Approval',vehicle:'TR-18'},{id:'RO-502',disaster:'Flood — Brahmapuri',area:'Lotus Colony',warehouse:'Central Relief Hub',priority:'High',status:'Stock Reserved',vehicle:'VN-07'}],[['id','Order ID'],['disaster','Disaster'],['area','Destination'],['warehouse','Warehouse'],['priority','Priority'],['status','Status'],['vehicle','Vehicle']],['Disaster','Affected Area','Warehouse','Priority','Requested Supplies']],
    deliveries:['Delivery Tracking','Shipment progress and proof',[{id:'DL-701',order:'RO-501',vehicle:'TR-18',destination:'Kaveri Nagar',driver:'M. Behera',status:'In Transit',eta:'14:35'},{id:'DL-702',order:'RO-502',vehicle:'VN-07',destination:'Lotus Colony',driver:'A. Kumar',status:'Delivered',eta:'Completed'}],[['id','Delivery ID'],['order','Relief Order'],['vehicle','Vehicle'],['destination','Destination'],['driver','Driver'],['status','Status'],['eta','ETA']],['Relief Order','Vehicle','Destination','Driver','Dispatch Time']],
  }
  const c=configs[kind]||configs.disasters
  return <><TablePage title={c[0]} eyebrow={c[1]} rows={c[2]} columns={c[3].map(x=>({key:x[0],label:x[1],status:['severity','status','urgency','priority'].includes(x[0])}))} action={`Add ${c[0].replace(' Management','').replace(' Monitoring','')}`} onAction={()=>setModal(true)}/>{modal&&<SimpleFormModal title={`Add ${c[0].replace(' Monitoring','')}`} fields={c[4]} onClose={()=>setModal(false)} onSubmit={()=>setModal(false)}/>}</>
}

function Agents() {
  const [running,setRunning]=useState(false)
  const [toast,setToast]=useState('')
  const agents=[['Weather Intelligence',CloudRain,'Demo weather assessment','Completed','1.2 sec'],['Affected Area Intelligence',Crosshair,'Villages ranked by urgency','Completed','0.8 sec'],['Inventory Intelligence',Boxes,'Stock availability analysed','Completed','1.1 sec'],['Vehicle Fleet',Truck,'Suitable vehicles identified','Completed','0.6 sec'],['Route Optimization',Map,'OSRM-ready routes prepared','Awaiting Approval','1.4 sec'],['Emergency Order',ClipboardList,'Proposed relief orders prepared','Awaiting Approval','1.5 sec'],['Delivery Coordination',Radio,'Delivery plan awaiting approval','Waiting','—'],['Central Orchestrator',BrainCircuit,'Flood response workflow','Awaiting Approval','4.7 sec']]
  const run=async()=>{setRunning(true);setToast('Flood relief workflow is running');const result=await runReliefAnalysis({disasterId:'DS-001',mode:'demo'});setToast(result.data?.status ? `Workflow status: ${result.data.status}` : 'Flood relief coordination completed');setRunning(false)}
  return <><PageHeader eyebrow="Multi-Agent Operations" title="AI Agent Command Center" action={running?'WORKFLOW RUNNING':'RUN COMPLETE ANALYSIS'} onAction={run}/>
    {toast&&<div className="toast"><CheckCircle2/> {toast}<button onClick={()=>setToast('')}><X/></button></div>}
    <div className="workflow-strip"><div className="workflow-node main"><BrainCircuit/><b>Central Orchestrator</b><span>Awaiting Approval</span></div>{['Weather','Affected Area','Inventory','Vehicle','Route','Order','Delivery'].map((n,i)=><div key={n} className="workflow-segment"><ChevronRight className="workflow-arrow"/><div className="workflow-node"><span className="workflow-index">{i+1}</span><b>{n}</b><span>{i===6?'Waiting':'Completed'}</span></div></div>)}</div>
    <div className="agent-grid">{agents.map(([name,Icon,result,status,duration])=>{const tone=status==='Failed'?'red':status==='Awaiting Approval'?'orange':status==='Waiting'?'grey':'green';return <Card key={name} title={name} subtitle="Specialised autonomous agent"><div className="agent-card"><div className={`agent-icon ${tone}`}><Icon/></div><Status value={status}/><p>{result}</p><div className="agent-meta"><span>Last run: 18 min ago</span><span>Duration: {duration}</span></div><div className="agent-actions"><button onClick={()=>setToast(`${name} execution requested`)}>Run Agent</button><button>View Details</button></div></div></Card>})}</div>
  </>
}

function RoutesPage() { return <><PageHeader eyebrow="Map and routing" title="Route Optimization"/><div className="route-grid"><Card title="Relief Route Plan" subtitle="OSRM route demo · verification incomplete"><MiniMap height={460}/></Card><Card title="Proposed Route" subtitle="Central Relief Hub → Kaveri Nagar"><div className="route-summary"><div><span>Approx. distance</span><b>18.4 km</b></div><div><span>Estimated duration</span><b>36 min</b></div><div><span>Verification</span><b className="warning">Demo route</b></div><h3>Route notes</h3><p>Road closure and live flood conditions are not verified. A field operator must confirm route accessibility.</p><button className="primary-btn">Request Human Approval</button></div></Card></div></>
}

function Reports() { const data=[{name:'Food',value:1240},{name:'Water',value:1800},{name:'Medicine',value:280},{name:'Kits',value:410}]; const colors=['#38bdf8','#22c55e','#ef4444','#f97316']; return <><PageHeader eyebrow="Data and performance" title="Reports & Analytics" action="Export CSV"/><div className="report-grid"><Card title="Affected Population" subtitle="By village"><ResponsiveContainer width="100%" height={250}><BarChart data={demoAreas}><XAxis dataKey="name" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Bar dataKey="affected" fill="#ef4444"/></BarChart></ResponsiveContainer></Card><Card title="Inventory Mix" subtitle="Available units"><ResponsiveContainer width="100%" height={250}><PieChart><Pie data={data} dataKey="value" nameKey="name" outerRadius={90}>{data.map((x,i)=><Cell key={x.name} fill={colors[i]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></Card><Card title="Emergency Response Time" subtitle="Demo operational metric"><div className="metric-large"><strong>18.4 min</strong><span>average first response</span></div></Card><Card title="Relief Order Report" subtitle="Status summary"><div className="metric-large"><strong>68%</strong><span>orders with supply confirmed</span></div></Card></div></>}

function Notifications() { const items=[['Critical: new emergency request','Kaveri Nagar · drinking water','Just now','red'],['Low stock warning','Emergency medicines below threshold','12 min ago','orange'],['Approval required','RO-501 is awaiting dispatch approval','28 min ago','blue'],['Delivery completed','DL-702 confirmed by relief worker','1 hr ago','green']]; return <><PageHeader eyebrow="System alerts" title="Notifications" action="Mark All as Read"/><Card title="Notification Centre" subtitle="4 notifications"><div className="notifications">{items.map(([t,b,tm,c])=><div className="notification-row" key={t}><span className={`dot ${c}`}/><div><b>{t}</b><p>{b}</p></div><small>{tm}</small></div>)}</div></Card></>}

function UsersPage() { return <TablePage title="User Management" eyebrow="Role and access control" rows={[{name:'Arjun Okafor',email:'arjun@resq.demo',role:'Super Admin',status:'Active'},{name:'Neha Singh',email:'neha@resq.demo',role:'Warehouse Manager',status:'Active'},{name:'M. Behera',email:'behera@resq.demo',role:'Relief Worker',status:'Active'}]} columns={[{key:'name',label:'Name'},{key:'email',label:'Email'},{key:'role',label:'Role'},{key:'status',label:'Status',status:true}]} action="Invite User"/> }

function Audit() { const rows=[{time:'10:42:16',actor:'Arjun Okafor',action:'Created simulated disaster',target:'DS-001',result:'Success'},{time:'10:41:08',actor:'AI Orchestrator',action:'Ran affected area analysis',target:'Brahmapuri flood',result:'Success'},{time:'10:39:44',actor:'Neha Singh',action:'Reserved inventory',target:'ER-1042',result:'Success'}]; return <TablePage title="Audit Logs" eyebrow="Immutable operational history" rows={rows} columns={[{key:'time',label:'Time'},{key:'actor',label:'Actor'},{key:'action',label:'Action'},{key:'target',label:'Target'},{key:'result',label:'Result',status:true}] } action="Export Audit Log"/> }

function SettingsPage() { const providers=[['Supabase','Database and authentication','Connected'],['Gemini','AI reasoning and structured analysis','Connected'],['OpenWeather','Current weather and forecasts','Connected'],['OpenStreetMap / OSRM','Maps and routing','Demo Fallback'],['Resend','Email notifications','Optional'],['MSG91','SMS notifications','Optional'],['Sentry','Error monitoring','Optional']]; return <><PageHeader eyebrow="System configuration" title="Settings"/><div className="settings-grid"><Card title="API Integrations" subtitle="Credential status · secrets are never displayed"><div className="provider-list">{providers.map(([name,purpose,status])=><div className="provider-row" key={name}><div className="provider-icon"><Database/></div><div><b>{name}</b><p>{purpose}</p></div><span className={`integration-status ${status==='Demo Fallback'?'demo':status==='Optional'?'off':'connected'}`}>{status}</span><button>Configure</button></div>)}</div></Card><Card title="Operating Mode" subtitle="Control real and simulated operations"><div className="mode-settings"><div><b>HYBRID MODE</b><p>Verified providers are active; unconfigured features use clearly labelled demo fallbacks.</p></div><span className="mode-toggle active"><i/></span><button className="primary-btn">Run Demo Health Check</button></div></Card></div></> }

function Login() { return <div className="login-page"><div className="login-card"><div className="brand login-brand"><div className="brand-mark"><ShieldCheck/></div><div><b>RESQ</b><span>SWARM AI</span></div></div><h1>Emergency Operations Portal</h1><p>Secure access for authorised disaster response personnel.</p><label>Email address<input defaultValue="arjun@resq.demo"/></label><label>Password<input type="password" defaultValue="demo-access"/></label><button className="primary-btn" onClick={()=>location.assign('/')}>Sign In — Demo Mode</button><small><ShieldCheck/> Protected by Supabase Auth</small></div></div> }

function NotFound(){return <><PageHeader eyebrow="Navigation" title="Page Not Found"/><Card title="Unable to open this module"><p className="empty-state">Return to the emergency operations overview.</p></Card></>}

export default function App() {
 return <BrowserRouter><Routes><Route path="/login" element={<Login/>}/><Route path="*" element={<AppLayout><Routes>
  <Route path="/" element={<Dashboard/>}/><Route path="/disasters" element={<ManagementPage kind="disasters"/>}/><Route path="/areas" element={<ManagementPage kind="areas"/>}/><Route path="/requests" element={<ManagementPage kind="requests"/>}/><Route path="/inventory" element={<ManagementPage kind="inventory"/>}/><Route path="/warehouses" element={<ManagementPage kind="warehouses"/>}/><Route path="/vehicles" element={<ManagementPage kind="vehicles"/>}/><Route path="/orders" element={<ManagementPage kind="orders"/>}/><Route path="/deliveries" element={<ManagementPage kind="deliveries"/>}/><Route path="/agents" element={<Agents/>}/><Route path="/routes" element={<RoutesPage/>}/><Route path="/reports" element={<Reports/>}/><Route path="/notifications" element={<Notifications/>}/><Route path="/users" element={<UsersPage/>}/><Route path="/audit" element={<Audit/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="*" element={<NotFound/>}/>
 </Routes></AppLayout>}/></Routes></BrowserRouter>
}
