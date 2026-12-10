import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get('/health')
    assert response.status_code == 200
    body = response.json()
    assert body['status'] == 'healthy'
    assert body['service'] == 'resq-swarm-ai'


def test_agent_run_requires_approval():
    response = client.post('/api/agents/run', json={'lat': 20.28, 'lon': 85.82})
    assert response.status_code == 200
    body = response.json()
    assert body['run_id']
    assert body['status'] == 'awaiting_approval'
    assert 'warnings' in body
