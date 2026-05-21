export interface ExperimentData {
  // Phase 1: Basal Design & Units
  objective: string;
  hypothesis: string;
  independentVariables: string;
  dependentVariables: string;
  responseType: 'continuous' | 'count' | 'proportion' | 'ordinal';
  
  // Units (Critical for Pseudo-replication check)
  experimentalUnit: string; // e.g., "Pot", "Tray", "Plot"
  samplingUnit: string;      // e.g., "Single Leaf", "Whole Plant"
  repeatedMeasures: boolean;
  timePoints: number;

  // Power Analysis
  targetPower: number;
  significanceLevel: number;
  expectedEffectSize: number;
  
  // Phase 2: Strategy & Environment
  environment: 'laboratory' | 'greenhouse' | 'field' | 'production';
  gradientType: 'none' | 'linear' | 'two-way' | 'hierarchical'; // two-way -> Latin Square, hierarchical -> Nested/Split-Plot
  factorCount: number;
  difficultToRandomizeFactor: boolean; // leads to Split-Plot
  
  // Resources (Feasibility Check)
  availablePlants: number;
  availableSpace: number;
  maxTreatments: number;

  // Design Choice
  designType: 'CRD' | 'RCBD' | 'Latin Square' | 'Factorial' | 'Split-Plot' | 'Nested' | 'Mixed-Model';
  replications: number;
  blocks: number;

  // Split-Plot Particulars
  mainPlotFactor?: string;
  subPlotFactor?: string;

  // Nested Particulars
  nestingHierarchy?: string[]; // e.g., ["Trays", "Blocks"]
  
  // Controls
  hasControlGroup: boolean;

  // Phase 4: Analysis
  outliersMethod: 'boxplot' | '3xMAD';
  postHocMethod: 'Tukey' | 'Dunnett' | 'Bonferroni';
  useMixedModel: boolean;
  interactionAnalysis: boolean;
}

export const INITIAL_DATA: ExperimentData = {
  objective: '',
  hypothesis: '',
  independentVariables: '',
  dependentVariables: '',
  responseType: 'continuous',
  experimentalUnit: 'Pot',
  samplingUnit: 'Plant',
  repeatedMeasures: false,
  timePoints: 1,
  targetPower: 0.80,
  significanceLevel: 0.05,
  expectedEffectSize: 0.5,
  environment: 'laboratory',
  gradientType: 'none',
  factorCount: 1,
  difficultToRandomizeFactor: false,
  availablePlants: 100,
  availableSpace: 20,
  maxTreatments: 10,
  designType: 'CRD',
  replications: 7,
  blocks: 1,
  mainPlotFactor: '',
  subPlotFactor: '',
  nestingHierarchy: ['Trays', 'Blocks'],
  hasControlGroup: true,
  outliersMethod: '3xMAD',
  postHocMethod: 'Tukey',
  useMixedModel: false,
  interactionAnalysis: false,
};

export interface IGZExample {
  id: string;
  title: string;
  objective: string;
  environment: 'laboratory' | 'greenhouse' | 'field' | 'production';
  design: 'CRD' | 'CRBD' | 'Factorial';
  factors: string;
  reps: number;
}
