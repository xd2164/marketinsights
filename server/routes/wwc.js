import express from 'express';
import { WWCImporter } from '../services/wwc-importer.js';
import { EvidenceService } from '../services/evidence-ladder.js';

const router = express.Router();
const evidenceService = new EvidenceService();

/**
 * POST /api/wwc/import
 * Import WWC CSV files
 */
router.post('/import', async (req, res) => {
  try {
    const { studiesPath, findingsPath, reportsPath } = req.body;
    
    if (!studiesPath || !findingsPath) {
      return res.status(400).json({ 
        error: 'Studies and Findings CSV paths are required' 
      });
    }

    // Import data
    const studies = WWCImporter.importStudies(studiesPath);
    const findings = WWCImporter.importFindings(findingsPath);
    let reports = [];
    
    if (reportsPath) {
      reports = WWCImporter.importInterventionReports(reportsPath);
    }

    // Convert to evidence ladder format
    const evidenceItems = WWCImporter.convertToEvidenceLadder(studies, findings);

    // Import into evidence service
    const imported = [];
    for (const evidence of evidenceItems) {
      const created = await evidenceService.createEvidence(evidence);
      imported.push(created);
    }

    res.json({
      message: 'WWC data imported successfully',
      imported: imported.length,
      studies: studies.length,
      findings: findings.length,
      reports: reports.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/wwc/comparison
 * Get comparison between WWC and Learning-Oriented approaches
 */
router.get('/comparison', async (req, res) => {
  try {
    const allEvidence = await evidenceService.getEvidence();
    const wwcEvidence = allEvidence.items.filter(e => e.source === 'What Works Clearinghouse');
    
    const comparison = {
      wwc: {
        total: wwcEvidence.length,
        byType: {},
        byMaturity: {},
        averageEffectSize: 0,
        averageConfidence: 0,
        contextVariation: analyzeContextVariation(wwcEvidence)
      },
      learningOriented: {
        total: allEvidence.items.length - wwcEvidence.length,
        byType: {},
        byMaturity: {},
        averageEffectSize: 0,
        averageConfidence: 0,
        contextVariation: analyzeContextVariation(
          allEvidence.items.filter(e => e.source !== 'What Works Clearinghouse')
        )
      },
      differences: identifyDifferences(wwcEvidence, allEvidence.items)
    };

    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function analyzeContextVariation(evidence) {
  const contexts = {
    gradeLevels: new Set(),
    regions: new Set(),
    demographics: {
      ell: [],
      frpl: [],
      swd: []
    }
  };

  evidence.forEach(e => {
    if (e.context?.gradeLevels) {
      e.context.gradeLevels.forEach(g => contexts.gradeLevels.add(g));
    }
    if (e.context?.region) {
      e.context.region.forEach(r => contexts.regions.add(r));
    }
  });

  return {
    gradeLevels: contexts.gradeLevels.size,
    regions: contexts.regions.size,
    diversity: contexts.gradeLevels.size + contexts.regions.size
  };
}

function identifyDifferences(wwcEvidence, allEvidence) {
  return {
    retrospective: {
      focus: 'Average effects under controlled conditions',
      question: 'Does it work?',
      strengths: [
        'Methodological rigor',
        'Quality gate for validation',
        'Aggregated effect sizes'
      ],
      limitations: [
        'Limited contextual variation',
        'Static judgments',
        'Weak support for forward-looking decisions'
      ]
    },
    learningOriented: {
      focus: 'Contextual variation and predictive reasoning',
      question: 'When, for whom, and under what conditions does it work?',
      strengths: [
        'Context-aware decision-making',
        'Predictive reasoning',
        'Continuous learning and adaptation',
        'Implementation dynamics'
      ],
      limitations: [
        'Requires more diverse evidence',
        'More complex analysis'
      ]
    }
  };
}

export default router;
