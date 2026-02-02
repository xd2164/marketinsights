import { z } from 'zod';

/**
 * Evidence types in the ladder methodology
 */
export const EvidenceType = {
  EXPERIMENTAL: 'experimental',
  QUASI_EXPERIMENTAL: 'quasi_experimental',
  IMPLEMENTATION: 'implementation',
  QUALITATIVE: 'qualitative',
  MARKET: 'market'
};

/**
 * Evidence maturity levels
 */
export const EvidenceMaturity = {
  EMERGING: 'emerging',
  DEVELOPING: 'developing',
  MATURE: 'mature',
  ESTABLISHED: 'established'
};

/**
 * Evidence schema validation
 */
export const EvidenceSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  type: z.enum([
    EvidenceType.EXPERIMENTAL,
    EvidenceType.QUASI_EXPERIMENTAL,
    EvidenceType.IMPLEMENTATION,
    EvidenceType.QUALITATIVE,
    EvidenceType.MARKET
  ]),
  maturity: z.enum([
    EvidenceMaturity.EMERGING,
    EvidenceMaturity.DEVELOPING,
    EvidenceMaturity.MATURE,
    EvidenceMaturity.ESTABLISHED
  ]),
  description: z.string().optional(),
  source: z.string().optional(),
  citation: z.string().optional(),
  
  // Context information
  context: z.object({
    classroom: z.string().optional(),
    school: z.string().optional(),
    system: z.string().optional(),
    studentPopulation: z.string().optional(),
    gradeLevel: z.string().optional()
  }).optional(),
  
  // Intervention information
  intervention: z.object({
    id: z.string().optional(),
    name: z.string(),
    type: z.string().optional(),
    description: z.string().optional()
  }),
  
  // Outcomes
  outcomes: z.array(z.object({
    type: z.string(), // e.g., 'learning_impact', 'equity', 'engagement'
    value: z.union([z.number(), z.string()]),
    metric: z.string().optional(),
    confidence: z.number().min(0).max(1).optional()
  })).optional(),
  
  // Implementation conditions
  implementationConditions: z.object({
    fidelity: z.string().optional(),
    duration: z.string().optional(),
    support: z.string().optional(),
    constraints: z.array(z.string()).optional()
  }).optional(),
  
  // Study characteristics (for experimental/quasi-experimental)
  studyCharacteristics: z.object({
    design: z.string().optional(), // RCT, quasi-experimental, etc.
    sampleSize: z.number().optional(),
    duration: z.string().optional(),
    quality: z.string().optional()
  }).optional(),
  
  // Market attributes (for market evidence)
  marketAttributes: z.object({
    adoptionTrend: z.string().optional(),
    vendorActivity: z.string().optional(),
    pricingModel: z.string().optional(),
    integrationBurden: z.string().optional(),
    deploymentScale: z.string().optional()
  }).optional(),
  
  // Temporal information
  date: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  
  // Confidence and uncertainty
  confidence: z.number().min(0).max(1).optional(),
  uncertainty: z.string().optional(),
  
  // Relationships to other evidence
  relatedEvidence: z.array(z.string()).optional(), // IDs of related evidence
  supersedes: z.array(z.string()).optional(), // IDs of evidence this supersedes
});

export type Evidence = z.infer<typeof EvidenceSchema>;
