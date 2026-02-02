/**
 * CSV Parser Utility
 * Parses CSV files (like WWC data) into structured evidence objects
 */

export class CSVParser {
  /**
   * Parse CSV string into array of objects
   */
  static parse(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    // Parse header
    const headers = this.parseCSVLine(lines[0]);
    
    // Parse data rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      if (values.length === headers.length) {
        const row = {};
        headers.forEach((header, index) => {
          row[header.trim()] = values[index]?.trim() || '';
        });
        data.push(row);
      }
    }

    return data;
  }

  /**
   * Parse a single CSV line, handling quoted fields
   */
  static parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  }

  /**
   * Convert WWC CSV data to evidence format
   */
  static convertWWCToEvidence(wwcData) {
    return wwcData.map(row => {
      // Map WWC fields to our evidence schema
      const evidence = {
        title: row['Study Title'] || row['Title'] || 'Untitled Study',
        type: this.determineEvidenceType(row),
        maturity: this.determineMaturity(row),
        description: row['Abstract'] || row['Description'] || '',
        source: row['Source'] || row['Citation'] || '',
        citation: row['Citation'] || row['Source'] || '',
        
        // Study characteristics
        studyCharacteristics: {
          design: row['Design'] || row['Study Design'] || '',
          sampleSize: parseInt(row['Sample Size'] || row['N'] || '0'),
          duration: row['Duration'] || row['Study Duration'] || '',
          quality: row['WWC Rating'] || row['Quality Rating'] || ''
        },

        // Outcomes
        outcomes: this.extractOutcomes(row),

        // Context
        context: {
          gradeLevel: row['Grade Level'] || row['Grades'] || '',
          studentPopulation: row['Student Population'] || row['Population'] || '',
          setting: row['Setting'] || row['Context'] || ''
        },

        // Intervention
        intervention: {
          name: row['Intervention'] || row['Program Name'] || 'Unknown Intervention',
          type: row['Intervention Type'] || ''
        },

        // Dates
        date: row['Publication Date'] || row['Date'] || new Date().toISOString().split('T')[0],

        // Confidence based on WWC rating
        confidence: this.calculateConfidence(row)
      };

      return evidence;
    });
  }

  /**
   * Determine evidence type from WWC data
   */
  static determineEvidenceType(row) {
    const design = (row['Design'] || row['Study Design'] || '').toLowerCase();
    if (design.includes('randomized') || design.includes('rct')) {
      return 'experimental';
    } else if (design.includes('quasi') || design.includes('matched')) {
      return 'quasi_experimental';
    }
    return 'experimental'; // Default
  }

  /**
   * Determine maturity based on WWC rating
   */
  static determineMaturity(row) {
    const rating = (row['WWC Rating'] || row['Quality Rating'] || '').toLowerCase();
    if (rating.includes('meets') || rating.includes('high')) {
      return 'mature';
    } else if (rating.includes('meets with reservations')) {
      return 'developing';
    } else if (rating.includes('does not meet')) {
      return 'emerging';
    }
    return 'developing'; // Default
  }

  /**
   * Extract outcomes from WWC data
   */
  static extractOutcomes(row) {
    const outcomes = [];
    
    // Look for effect size fields
    const effectSize = parseFloat(row['Effect Size'] || row['ES'] || row['Cohen\'s d'] || '0');
    if (effectSize && !isNaN(effectSize)) {
      outcomes.push({
        type: 'learning_impact',
        value: effectSize,
        metric: 'effect_size',
        confidence: this.calculateConfidence(row)
      });
    }

    // Look for other outcome measures
    if (row['Outcome']) {
      outcomes.push({
        type: row['Outcome Type'] || 'general',
        value: row['Outcome Value'] || '',
        metric: row['Outcome Metric'] || ''
      });
    }

    return outcomes.length > 0 ? outcomes : undefined;
  }

  /**
   * Calculate confidence from WWC rating
   */
  static calculateConfidence(row) {
    const rating = (row['WWC Rating'] || row['Quality Rating'] || '').toLowerCase();
    if (rating.includes('meets') && !rating.includes('reservations')) {
      return 0.9; // High confidence
    } else if (rating.includes('meets with reservations')) {
      return 0.7; // Medium-high
    } else if (rating.includes('does not meet')) {
      return 0.5; // Medium-low
    }
    return 0.6; // Default
  }

  /**
   * Handle file upload and parsing
   */
  static async parseFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const csvText = e.target.result;
          const data = this.parse(csvText);
          const evidence = this.convertWWCToEvidence(data);
          resolve(evidence);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsText(file);
    });
  }
}
