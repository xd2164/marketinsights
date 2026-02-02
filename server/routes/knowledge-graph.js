import express from 'express';
import { KnowledgeGraphService } from '../services/knowledge-graph.js';

const router = express.Router();
const kgService = new KnowledgeGraphService();

/**
 * GET /api/knowledge-graph/interventions
 * Get all interventions
 */
router.get('/interventions', async (req, res) => {
  try {
    const interventions = await kgService.getInterventions();
    res.json(interventions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/knowledge-graph/interventions/:id
 * Get a specific intervention with related evidence
 */
router.get('/interventions/:id', async (req, res) => {
  try {
    const intervention = await kgService.getIntervention(req.params.id);
    if (!intervention) {
      return res.status(404).json({ error: 'Intervention not found' });
    }
    res.json(intervention);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/knowledge-graph/contexts
 * Get all contexts (classrooms, schools, systems)
 */
router.get('/contexts', async (req, res) => {
  try {
    const contexts = await kgService.getContexts();
    res.json(contexts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/knowledge-graph/relationships
 * Get relationships between entities
 */
router.get('/relationships', async (req, res) => {
  try {
    const { from, to, type } = req.query;
    const relationships = await kgService.getRelationships({ from, to, type });
    res.json(relationships);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/knowledge-graph/interventions
 * Create a new intervention
 */
router.post('/interventions', async (req, res) => {
  try {
    const intervention = await kgService.createIntervention(req.body);
    res.status(201).json(intervention);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/knowledge-graph/relationships
 * Create a relationship between entities
 */
router.post('/relationships', async (req, res) => {
  try {
    const relationship = await kgService.createRelationship(req.body);
    res.status(201).json(relationship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/knowledge-graph/predictive/:interventionId
 * Get predictive insights for an intervention
 */
router.get('/predictive/:interventionId', async (req, res) => {
  try {
    const insights = await kgService.getPredictiveInsights(req.params.interventionId);
    res.json(insights);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/knowledge-graph/inflection-points
 * Get causal inflection points
 */
router.get('/inflection-points', async (req, res) => {
  try {
    const points = await kgService.getInflectionPoints(req.query);
    res.json(points);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
