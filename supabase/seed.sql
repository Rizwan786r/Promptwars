-- ResQ Swarm AI demo seed data. Every record is labelled simulated/demo.
insert into public.disasters (name, disaster_type, severity, status, latitude, longitude, source_type, description, is_demo)
values ('Riverine Flood — Brahmapuri', 'flood', 'critical', 'active', 20.2800, 85.8200, 'simulated', 'Simulated flood response exercise', true)
returning id;

with d as (select id from public.disasters where is_demo and name = 'Riverine Flood — Brahmapuri' limit 1)
insert into public.affected_areas (disaster_id,name,village,district,state,country,latitude,longitude,population,affected_population,severity,assistance_priority,required_food,required_water,required_medicines,required_emergency_kits,is_demo)
select d.id, v.name, v.name, 'Brahmapuri', 'Odisha', 'India', v.lat, v.lng, v.population, v.affected, v.severity, v.priority, v.food, v.water, v.medicine, v.kits, true
from d cross join (values
  ('Kaveri Nagar',20.2800,85.8200,1850,620,'critical',94,350,600,120,100),
  ('Lotus Colony',20.3100,85.8600,1320,410,'high',82,250,400,80,70),
  ('Riverbend',20.2500,85.7900,980,290,'moderate',67,180,300,120,50)
) v(name,lat,lng,population,affected,severity,priority,food,water,medicine,kits);

insert into public.warehouses (name,address,city,district,state,country,latitude,longitude,storage_capacity,utilization_percent,operational_status,is_demo)
values
 ('Central Relief Hub','Brahmapuri Relief Corridor','Brahmapuri','Brahmapuri','Odisha','India',20.3400,85.7500,10000,78,'operational',true),
 ('East Coast Depot','Puri Logistics Zone','Puri','Puri','Odisha','India',20.2200,85.8800,7000,64,'operational',true);

insert into public.inventory_items (warehouse_id,name,sku,category,quantity,reserved_quantity,dispatched_quantity,minimum_stock_level,unit,is_demo)
select w.id, i.name, i.sku, i.category, i.quantity, i.reserved, i.dispatched, i.minimum, i.unit, true
from public.warehouses w cross join (values
 ('Central Relief Hub','Food Kits','FD-KIT-01','Food',1240,260,0,300,'kits'),
 ('Central Relief Hub','Drinking Water — 20L','WAT-20L','Drinking Water',1800,380,0,500,'containers'),
 ('East Coast Depot','Emergency Medicines','MED-BOX','Medicine',280,232,0,100,'boxes')
) i(warehouse_name,name,sku,category,quantity,reserved,dispatched,minimum,unit)
where w.name=i.warehouse_name;

insert into public.vehicles (registration_number,vehicle_type,capacity,capacity_unit,driver_name,driver_contact,current_latitude,current_longitude,status,is_demo)
values
 ('OD-05-TR-18','Truck',4000,'kg','M. Behera','+91-90000-00018',20.3400,85.7500,'available',true),
 ('OD-02-VN-07','Van',1200,'kg','A. Kumar','+91-90000-00007',20.3100,85.8600,'on_route',true),
 ('OD-01-AM-03','Ambulance',400,'kg','Dr. N. Das','+91-90000-00003',20.2200,85.8800,'available',true);
