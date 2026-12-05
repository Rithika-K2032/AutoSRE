# AutoSRE API Contract

Base URL: http://127.0.0.1:8000

## Projects

POST /api/projects/connect
GET /api/projects
GET /api/projects/{id}
GET /api/projects/{id}/health

## Incidents

GET /api/incidents
GET /api/incidents/{id}
POST /api/incidents/{id}/investigate
POST /api/incidents/{id}/repair
POST /api/incidents/{id}/approve
POST /api/incidents/{id}/reject
POST /api/incidents/{id}/test
POST /api/incidents/{id}/recover
POST /api/incidents/{id}/verify
GET /api/incidents/{id}/history

## Integration rules

- All responses use JSON.
- IDs are UUID strings.
- Timestamps use ISO 8601.
- Errors use a consistent JSON response.
- Never expose API keys or private credentials.
- Incident status must reflect actual execution.