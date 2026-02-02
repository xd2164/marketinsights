// Predictive queries for the knowledge graph

// Get predictive insights for an intervention
// Returns: contexts where intervention is likely to succeed
MATCH (i:Intervention {id: $interventionId})
MATCH (i)-[r:TESTED_IN]->(c:Context)
MATCH (i)-[:PRODUCES]->(o:Outcome)
WITH i, c, o, r,
     CASE WHEN r.success = true THEN 1 ELSE 0 END as success
WITH c, 
     COUNT(*) as totalTests,
     SUM(success) as successfulTests,
     AVG(o.effectSize) as avgEffectSize
WHERE totalTests >= 3
RETURN c.id as contextId,
       c.type as contextType,
       c.name as contextName,
       successfulTests * 1.0 / totalTests as successProbability,
       avgEffectSize,
       totalTests as sampleSize
ORDER BY successProbability DESC, avgEffectSize DESC

// Find similar interventions that succeeded in a context
MATCH (target:Intervention {id: $interventionId})
MATCH (target)-[:TESTED_IN]->(targetContext:Context {id: $contextId})
MATCH (similar:Intervention)-[:TESTED_IN {success: true}]->(targetContext)
WHERE similar.id <> target.id
  AND similar.category = target.category
RETURN similar.id as interventionId,
       similar.name as interventionName,
       COUNT(*) as successCount
ORDER BY successCount DESC
LIMIT 5

// Predict outcomes based on context characteristics
MATCH (i:Intervention {id: $interventionId})
MATCH (i)-[r:TESTED_IN]->(c:Context)
MATCH (i)-[:PRODUCES]->(o:Outcome)
WITH c, o, r,
     c.studentPopulation as population,
     c.gradeLevel as grade,
     c.resourceLevel as resources
WITH population, grade, resources,
     AVG(o.effectSize) as avgEffect,
     COUNT(*) as sampleSize
WHERE sampleSize >= 2
RETURN population, grade, resources, avgEffect, sampleSize
ORDER BY avgEffect DESC
