/**
 * WWC Data Importer
 * Imports and processes What Works Clearinghouse CSV data
 */

import fs from 'fs';
import { parse } from 'csv-parse/sync';

export class WWCImporter {
  /**
   * Parse CSV file
   */
  static parseCSV(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const records = parse(content, {
        columns: true,
        skip_empty_lines: true,
        cast: true
      });
      return records;
    } catch (error) {
      throw new Error(`Failed to parse CSV: ${error.message}`);
    }
  }

  /**
   * Import studies data
   */
  static importStudies(filePath) {
    const studies = this.parseCSV(filePath);
    return studies.map(study => ({
      wwcId: study.StudyID,
      reviewId: study.ReviewID,
      citation: study.Citation,
      interventionName: study.Intervention_Name,
      studyDesign: study.Study_Design,
      studyRating: study.Study_Rating,
      publication: study.Publication,
      publicationDate: study.Publication_Date,
      protocol: study.Protocol,
      // Context data
      context: {
        gradeLevels: this.extractGradeLevels(study),
        demographics: this.extractDemographics(study),
        region: this.extractRegion(study),
        schoolType: this.extractSchoolType(study),
        urbanicity: this.extractUrbanicity(study)
      },
      // WWC-specific fields
      wwc: {
        rating: study.Study_Rating,
        ratingReason: study.Rating_Reason,
        ineligibilityReason: study.Ineligibility_Reason,
        meetsStandards: this.meetsStandards(study.Study_Rating)
      }
    }));
  }

  /**
   * Import findings data
   */
  static importFindings(filePath) {
    const findings = this.parseCSV(filePath);
    return findings.map(finding => ({
      findingId: finding.FindingID,
      reviewId: finding.ReviewID,
      interventionId: finding.InterventionID,
      interventionName: finding.Intervention_Name,
      outcomeDomain: finding.Outcome_Domain,
      outcomeMeasure: finding.Outcome_Measure,
      effectSize: finding.Effect_Size_WWC || finding.Effect_Size_Study,
      improvementIndex: finding.Improvement_Index,
      isStatisticallySignificant: finding.Is_Statistically_Significant === 'True',
      sampleSize: finding.Outcome_Sample_Size,
      period: finding.Period,
      sampleDescription: finding.Sample_Description,
      // Convert to our evidence format
      evidence: {
        type: this.mapToEvidenceType(finding),
        maturity: this.mapToMaturity(finding),
        outcomes: [{
          type: finding.Outcome_Domain.toLowerCase().replace(/\s+/g, '_'),
          value: finding.Effect_Size_WWC || finding.Effect_Size_Study,
          metric: 'effect_size',
          confidence: this.calculateConfidence(finding)
        }]
      }
    }));
  }

  /**
   * Import intervention reports
   */
  static importInterventionReports(filePath) {
    const reports = this.parseCSV(filePath);
    return reports.map(report => ({
      interventionId: report.InterventionID,
      interventionName: report.Intervention_Name,
      protocol: report.Protocol,
      outcomeDomain: report.Outcome_Domain,
      numStudiesMeetingStandards: report.NumStudiesMeetingStandards,
      numStudiesEligible: report.NumStudiesEligible,
      effectivenessRating: report.Effectiveness_Rating,
      sampleSize: report.Sample_Size_Intervention,
      // Aggregate context
      context: {
        deliveryMethods: this.extractDeliveryMethods(report),
        programTypes: this.extractProgramTypes(report),
        demographics: this.extractDemographics(report)
      }
    }));
  }

  /**
   * Convert WWC data to evidence ladder format
   */
  static convertToEvidenceLadder(studies, findings) {
    const evidenceItems = [];

    // Group findings by intervention
    const findingsByIntervention = {};
    findings.forEach(finding => {
      const key = finding.interventionId || finding.interventionName;
      if (!findingsByIntervention[key]) {
        findingsByIntervention[key] = [];
      }
      findingsByIntervention[key].push(finding);
    });

    // Create evidence items
    Object.entries(findingsByIntervention).forEach(([interventionKey, interventionFindings]) => {
      const firstFinding = interventionFindings[0];
      const study = studies.find(s => 
        s.interventionName === firstFinding.interventionName ||
        s.wwcId === firstFinding.reviewId
      );

      evidenceItems.push({
        title: `${firstFinding.interventionName} - ${firstFinding.outcomeDomain}`,
        type: this.mapToEvidenceType(firstFinding),
        maturity: this.mapToMaturity(firstFinding),
        description: `WWC evidence: ${firstFinding.outcomeMeasure}`,
        source: 'What Works Clearinghouse',
        citation: study?.citation || '',
        intervention: {
          name: firstFinding.interventionName,
          id: firstFinding.interventionId
        },
        outcomes: interventionFindings.map(f => ({
          type: f.outcomeDomain.toLowerCase().replace(/\s+/g, '_'),
          value: f.effectSize,
          metric: 'effect_size',
          confidence: f.evidence?.outcomes?.[0]?.confidence || 0.5
        })),
        context: study?.context || {},
        studyCharacteristics: {
          design: study?.studyDesign || '',
          sampleSize: firstFinding.sampleSize,
          quality: study?.wwc?.rating || ''
        },
        date: study?.publicationDate || '',
        confidence: this.calculateOverallConfidence(interventionFindings),
        wwc: {
          effectivenessRating: firstFinding.evidence?.effectivenessRating,
          meetsStandards: study?.wwc?.meetsStandards || false
        }
      });
    });

    return evidenceItems;
  }

  // Helper methods
  static extractGradeLevels(study) {
    const grades = [];
    for (let i = 1; i <= 12; i++) {
      if (study[`Grade_${i}`]) grades.push(i);
    }
    if (study.Grade_K) grades.push('K');
    if (study.Grade_PK) grades.push('PK');
    return grades;
  }

  static extractDemographics(study) {
    return {
      ell: study.Demographics_of_Study_Sample_English_language_learners,
      frpl: study.Demographics_of_Study_Sample_Free_or_reduced_price_lunch,
      swd: study.Demographics_of_Study_Sample_Students_with_disabilities,
      minority: study.Demographics_of_Study_Sample_Minority,
      gender: {
        female: study.Gender_Female,
        male: study.Gender_Male
      },
      race: {
        asian: study.Race_Asian,
        black: study.Race_Black,
        white: study.Race_White,
        hispanic: study.Ethnicity_Hispanic
      }
    };
  }

  static extractRegion(study) {
    const states = [];
    Object.keys(study).forEach(key => {
      if (key.startsWith('Region_State_') && study[key]) {
        states.push(key.replace('Region_State_', ''));
      }
    });
    return states;
  }

  static extractSchoolType(study) {
    const types = [];
    if (study.School_type_Public) types.push('Public');
    if (study.School_type_Charter) types.push('Charter');
    if (study.School_type_Private) types.push('Private');
    return types;
  }

  static extractUrbanicity(study) {
    const types = [];
    if (study.Urbanicity_Urban) types.push('Urban');
    if (study.Urbanicity_Suburban) types.push('Suburban');
    if (study.Urbanicity_Rural) types.push('Rural');
    return types;
  }

  static extractDeliveryMethods(report) {
    const methods = [];
    if (report.Delivery_Method_Individual) methods.push('Individual');
    if (report.Delivery_Method_Small_Group) methods.push('Small Group');
    if (report.Delivery_Method_Whole_Class) methods.push('Whole Class');
    if (report.Delivery_Method_School) methods.push('School-wide');
    return methods;
  }

  static extractProgramTypes(report) {
    const types = [];
    if (report.Program_Type_Curriculum) types.push('Curriculum');
    if (report.Program_Type_Practice) types.push('Practice');
    if (report.Program_Type_Policy) types.push('Policy');
    if (report.Program_Type_Supplement) types.push('Supplement');
    return types;
  }

  static mapToEvidenceType(finding) {
    // Map WWC study designs to our evidence types
    if (finding.Study_Design === 'Randomized Controlled Trial') {
      return 'experimental';
    } else if (finding.Study_Design === 'Quasi-Experimental Design') {
      return 'quasi_experimental';
    }
    return 'experimental'; // Default
  }

  static mapToMaturity(finding) {
    // Map WWC ratings to maturity
    if (finding.Study_Rating === 'Meets WWC standards without reservations') {
      return 'established';
    } else if (finding.Study_Rating === 'Meets WWC standards with reservations') {
      return 'mature';
    } else if (finding.Study_Rating === 'Does not meet WWC standards') {
      return 'developing';
    }
    return 'emerging';
  }

  static meetsStandards(rating) {
    return rating?.includes('Meets WWC standards') || false;
  }

  static calculateConfidence(finding) {
    let confidence = 0.5; // Base confidence
    
    // Increase based on statistical significance
    if (finding.Is_Statistically_Significant === 'True') {
      confidence += 0.2;
    }
    
    // Increase based on sample size
    if (finding.Outcome_Sample_Size > 100) {
      confidence += 0.1;
    } else if (finding.Outcome_Sample_Size > 50) {
      confidence += 0.05;
    }
    
    // Increase based on WWC rating
    if (finding.Study_Rating?.includes('without reservations')) {
      confidence += 0.2;
    } else if (finding.Study_Rating?.includes('with reservations')) {
      confidence += 0.1;
    }
    
    return Math.min(confidence, 1.0);
  }

  static calculateOverallConfidence(findings) {
    if (findings.length === 0) return 0.5;
    const avgConfidence = findings.reduce((sum, f) => 
      sum + (f.evidence?.outcomes?.[0]?.confidence || 0.5), 0
    ) / findings.length;
    return avgConfidence;
  }
}
