// Knowledge Graph Schema for Interventions
// Neo4j Cypher queries for creating the graph structure

// Create Intervention nodes
CREATE CONSTRAINT intervention_id IF NOT EXISTS
FOR (i:Intervention) REQUIRE i.id IS UNIQUE;

// Create Context nodes
CREATE CONSTRAINT context_id IF NOT EXISTS
FOR (c:Context) REQUIRE c.id IS UNIQUE;

// Create Outcome nodes
CREATE CONSTRAINT outcome_id IF NOT EXISTS
FOR (o:Outcome) REQUIRE o.id IS UNIQUE;

// Create Evidence nodes
CREATE CONSTRAINT evidence_id IF NOT EXISTS
FOR (e:Evidence) REQUIRE e.id IS UNIQUE;

// Create Study nodes
CREATE CONSTRAINT study_id IF NOT EXISTS
FOR (s:Study) REQUIRE s.id IS UNIQUE;

// Example: Create an intervention
CREATE (i:Intervention {
  id: 'int_001',
  name: 'AI-Powered Tutoring System',
  description: 'Adaptive learning system using AI',
  category: 'Technology',
  createdAt: datetime()
})

// Example: Link intervention to evidence
MATCH (i:Intervention {id: 'int_001'})
MATCH (e:Evidence {id: 'ev_001'})
CREATE (i)-[:HAS_EVIDENCE {
  confidence: 0.8,
  relevance: 'high'
}]->(e)

// Example: Link intervention to context
MATCH (i:Intervention {id: 'int_001'})
MATCH (c:Context {id: 'ctx_001'})
CREATE (i)-[:TESTED_IN {
  success: true,
  duration: '6 months'
}]->(c)

// Example: Link intervention to outcomes
MATCH (i:Intervention {id: 'int_001'})
MATCH (o:Outcome {id: 'out_001'})
CREATE (i)-[:PRODUCES {
  effectSize: 0.45,
  confidence: 0.75
}]->(o)
