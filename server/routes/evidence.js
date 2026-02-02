import express from 'express';
import { EvidenceService } from '../services/evidence-ladder.js';

const router = express.Router();
const evidenceService = new EvidenceService();

/**
 * GET /api/evidence
 * Get all evidence items with optional filtering
 */
router.get('/', async (req, res) => {
  try {
    const { 
      type, 
      maturity, 
      context, 
      intervention,
      startDate,
      endDate,
      limit = 100,
      offset = 0
    } = req.query;

    const filters = {
      type,
      maturity,
      context,
      intervention,
      startDate,
      endDate
    };

    const evidence = await evidenceService.getEvidence(filters, { limit, offset });
    res.json(evidence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/evidence/:id
 * Get a specific evidence item
 */
router.get('/:id', async (req, res) => {
  try {
    const evidence = await evidenceService.getEvidenceById(req.params.id);
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }
    res.json(evidence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/evidence
 * Create a new evidence item
 */
router.post('/', async (req, res) => {
  try {
    const evidence = await evidenceService.createEvidence(req.body);
    res.status(201).json(evidence);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /api/evidence/:id
 * Update an evidence item
 */
router.put('/:id', async (req, res) => {
  try {
    const evidence = await evidenceService.updateEvidence(req.params.id, req.body);
    if (!evidence) {
      return res.status(404).json({ error: 'Evidence not found' });
    }
    res.json(evidence);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE /api/evidence/:id
 * Delete an evidence item
 */
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await evidenceService.deleteEvidence(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Evidence not found' });
    }
    res.json({ message: 'Evidence deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/evidence/ladder/maturity
 * Get evidence organized by maturity level
 */
router.get('/ladder/maturity', async (req, res) => {
  try {
    const ladder = await evidenceService.getEvidenceLadder();
    res.json(ladder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/evidence/analytics/summary
 * Get analytics summary
 */
router.get('/analytics/summary', async (req, res) => {
  try {
    const summary = await evidenceService.getAnalyticsSummary();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
