from typing import Dict, Any

from agents.specialist_agents import (
    WeatherAgent, AffectedAreaAgent, InventoryAgent,
    VehicleAgent, RouteAgent, OrderAgent, DeliveryAgent,
)


class ReliefCoordinationWorkflow:
    """Deterministic relief coordination workflow with human approval checkpoint."""

    def __init__(self):
        self.agents = [
            WeatherAgent(), AffectedAreaAgent(), InventoryAgent(),
            VehicleAgent(), RouteAgent(), OrderAgent(), DeliveryAgent(),
        ]

    def run(self, state: Dict[str, Any]) -> Dict[str, Any]:
        result = dict(state)
        logs = []
        for agent in self.agents:
            try:
                updates = agent.run(result)
                result.update(updates)
                logs.append({'agent': agent.name, 'status': 'completed', 'error': None})
            except Exception as exc:
                logs.append({'agent': agent.name, 'status': 'failed', 'error': str(exc)})
        result['approval_status'] = 'required'
        result['execution_status'] = 'awaiting_approval'
        result['logs'] = logs
        return result
