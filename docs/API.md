# API Documentation

## Base URL

Development: `http://localhost:3000/api`

## Evidence API

### Get All Evidence

```http
GET /api/evidence
```

**Query Parameters:**
- `type` - Filter by evidence type (experimental, quasi_experimental, implementation, qualitative, market)
- `maturity` - Filter by maturity (emerging, developing, mature, established)
- `context` - Filter by context
- `intervention` - Filter by intervention ID or name
- `startDate` - Filter by start date (ISO format)
- `endDate` - Filter by end date (ISO format)
- `limit` - Number of results (default: 100)
- `offset` - Pagination offset (default: 0)

**Response:**
```json
{
  "items": [...],
  "total": 42,
  "limit": 100,
  "offset": 0
}
```

### Get Evidence by ID

```http
GET /api/evidence/:id
```

### Create Evidence

```http
POST /api/evidence
Content-Type: application/json

{
  "title": "Evidence Title",
  "type": "experimental",
  "maturity": "mature",
  "intervention": {
    "name": "Intervention Name"
  },
  "description": "Evidence description",
  "outcomes": [{
    "type": "learning_impact",
    "value": 0.45,
    "metric": "effect_size",
    "confidence": 0.8
  }]
}
```

### Update Evidence

```http
PUT /api/evidence/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "confidence": 0.9
}
```

### Delete Evidence

```http
DELETE /api/evidence/:id
```

### Get Evidence Ladder

```http
GET /api/evidence/ladder/maturity
```

Returns evidence organized by type and maturity level.

**Response:**
```json
{
  "experimental": [...],
  "quasi_experimental": [...],
  "implementation": [...],
  "qualitative": [...],
  "market": [...]
}
```

### Get Analytics Summary

```http
GET /api/evidence/analytics/summary
```

**Response:**
```json
{
  "total": 42,
  "byType": {
    "experimental": 10,
    "quasi_experimental": 8,
    ...
  },
  "byMaturity": {
    "emerging": 5,
    "developing": 12,
    ...
  },
  "confidenceDistribution": {
    "high": 15,
    "medium": 20,
    "low": 7
  }
}
```

## Knowledge Graph API

### Get All Interventions

```http
GET /api/knowledge-graph/interventions
```

### Get Intervention

```http
GET /api/knowledge-graph/interventions/:id
```

Returns intervention with related evidence, contexts, and outcomes.

### Get Contexts

```http
GET /api/knowledge-graph/contexts
```

### Get Relationships

```http
GET /api/knowledge-graph/relationships?from=id&to=id&type=HAS_EVIDENCE
```

### Create Intervention

```http
POST /api/knowledge-graph/interventions
Content-Type: application/json

{
  "name": "Intervention Name",
  "description": "Description",
  "category": "Technology"
}
```

### Create Relationship

```http
POST /api/knowledge-graph/relationships
Content-Type: application/json

{
  "from": "intervention_id",
  "to": "evidence_id",
  "type": "HAS_EVIDENCE",
  "properties": {
    "confidence": 0.8
  }
}
```

### Get Predictive Insights

```http
GET /api/knowledge-graph/predictive/:interventionId
```

Returns predictive insights about where the intervention is likely to succeed.

**Response:**
```json
{
  "intervention": "Intervention Name",
  "predictions": [{
    "contextType": "urban_elementary",
    "successProbability": 0.75,
    "sampleSize": 12,
    "confidence": 0.8
  }],
  "recommendation": "Strong evidence for success in urban_elementary contexts"
}
```

### Get Inflection Points

```http
GET /api/knowledge-graph/inflection-points
```

## Synthesis API

### Synthesize Query

```http
POST /api/synthesis/query
Content-Type: application/json

{
  "query": "What is the impact of AI tutoring on learning outcomes?",
  "context": "elementary_education",
  "evidenceTypes": ["experimental", "quasi_experimental"]
}
```

**Response:**
```json
{
  "query": "...",
  "synthesis": {
    "summary": "Synthesis summary",
    "keyFindings": [...],
    "confidence": 0.75,
    "evidenceCount": 15
  },
  "recommendations": [...]
}
```

### Generate Hypotheses

```http
POST /api/synthesis/hypothesis
Content-Type: application/json

{
  "intervention": "AI Tutoring System",
  "context": "urban_schools",
  "outcomes": ["learning_impact"]
}
```

### Analyze Variation

```http
GET /api/synthesis/variation/:interventionId
```

Analyzes why learning impacts differ across contexts.

### Get Confidence Evolution

```http
GET /api/synthesis/confidence/:interventionId
```

Returns how confidence in evidence has evolved over time.

## Error Responses

All endpoints may return error responses in this format:

```json
{
  "error": "Error message"
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error
