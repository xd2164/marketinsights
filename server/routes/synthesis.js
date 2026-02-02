import express from 'express';
import { SynthesisService } from '../services/agentic-synthesis.js';

const router = express.Router();
const synthesisService = new SynthesisService();

/**
 * POST /api/synthesis/query
 * Synthesize evidence based on a query
 */
router.post('/query', async (req, res) => {
  try {
    const { query, context, evidenceTypes } = req.body;
    const synthesis = await synthesisService.synthesize(query, {
      context,
      evidenceTypes
    });
    res.json(synthesis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/synthesis/hypothesis
 * Generate hypotheses based on evidence patterns
 */
router.post('/hypothesis', async (req, res) => {
  try {
    const { intervention, context, outcomes } = req.body;
    const hypotheses = await synthesisService.generateHypotheses({
      intervention,
      context,
      outcomes
    });
    res.json(hypotheses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/synthesis/variation/:interventionId
 * Analyze why learning impacts differ across contexts
 */
router.get('/variation/:interventionId', async (req, res) => {
  try {
    const analysis = await synthesisService.analyzeVariation(req.params.interventionId);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/synthesis/confidence/:interventionId
 * Get confidence evolution over time
 */
router.get('/confidence/:interventionId', async (req, res) => {
  try {
    const confidence = await synthesisService.getConfidenceEvolution(req.params.interventionId);
    res.json(confidence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
