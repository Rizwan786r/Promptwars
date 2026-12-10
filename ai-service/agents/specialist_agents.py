from typing import Dict, Any


class BaseAgent:
    name: str

    def run(self, state: Dict[str, Any]) -> Dict[str, Any]:
        raise NotImplementedError


class WeatherAgent(BaseAgent):
    name = 'weather_intelligence'

    def run(self, state):
        weather = state.get('weather')
        return {'weather': weather or {'summary': 'Simulated weather assessment', 'risk_level': 'high', 'source': 'demo', 'verified': False, 'data': {}}}


class AffectedAreaAgent(BaseAgent):
    name = 'affected_area_intelligence'

    def run(self, state):
        return {'affected_areas': [
            {'area': 'Kaveri Nagar', 'priority_score': 94, 'severity': 'critical', 'affected_population': 620},
            {'area': 'Lotus Colony', 'priority_score': 82, 'severity': 'high', 'affected_population': 410},
            {'area': 'Riverbend', 'priority_score': 67, 'severity': 'moderate', 'affected_population': 290},
        ]}


class InventoryAgent(BaseAgent):
    name = 'inventory_intelligence'

    def run(self, state):
        return {'inventory': {'food_kits': 980, 'water_containers': 1420, 'medicine_boxes': 48, 'shortages': ['Emergency Medicines']}}


class VehicleAgent(BaseAgent):
    name = 'vehicle_fleet'

    def run(self, state):
        return {'vehicles': [{'registration': 'OD-05-TR-18', 'capacity': '4000 kg', 'status': 'available'}]}


class RouteAgent(BaseAgent):
    name = 'route_optimization'

    def run(self, state):
        return {'routes': [{'origin': 'Central Relief Hub', 'destination': 'Kaveri Nagar', 'distance_km': 18.4, 'duration_min': 36, 'verification': 'demo'}]}


class OrderAgent(BaseAgent):
    name = 'emergency_order'

    def run(self, state):
        return {'proposed_orders': [{'order_id': 'RO-DEMO-501', 'priority': 'critical', 'destination': 'Kaveri Nagar', 'status': 'pending_approval'}]}


class DeliveryAgent(BaseAgent):
    name = 'delivery_coordination'

    def run(self, state):
        return {'delivery_plan': {'status': 'awaiting_approval', 'vehicle': 'OD-05-TR-18', 'destination': 'Kaveri Nagar'}}
