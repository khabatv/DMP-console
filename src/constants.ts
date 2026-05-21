import { IGZExample } from './types';

export const IGZ_PRACTICAL_EXAMPLES: IGZExample[] = [
  {
    id: '1',
    title: 'Salt Stress on Lettuce',
    objective: 'Impact of five NaCl levels on shoot biomass in hydroponics.',
    environment: 'greenhouse',
    design: 'CRBD',
    factors: 'Salinity (0, 10, 20, 30, 40 mM)',
    reps: 8
  },
  {
    id: '2',
    title: 'Nitrogen Efficiency in Tomatoes',
    objective: 'Response of three tomato cultivars to varying nitrogen supply.',
    environment: 'field',
    design: 'Factorial',
    factors: '3 Cultivars x 4 Nitrogen Levels',
    reps: 4
  },
  {
    id: '3',
    title: 'Light Spectrum vs. Secondary Metabolites',
    objective: 'Effect of Blue/Red light ratios on anthocyanin in Basil.',
    environment: 'laboratory',
    design: 'CRD',
    factors: 'Blue:Red Ratio (10:90, 50:50, 90:10)',
    reps: 10
  },
  {
    id: '4',
    title: 'Substrate Composition for Cucumber',
    objective: 'Testing peat-reduced substrates on yield consistency.',
    environment: 'production',
    design: 'CRBD',
    factors: 'Substrate Mix (A, B, C, Control)',
    reps: 12
  },
  {
    id: '5',
    title: 'CO2 Enrichment in Strawberries',
    objective: 'Photosynthetic rate response to ambient vs. elevated CO2.',
    environment: 'greenhouse',
    design: 'CRBD',
    factors: 'CO2 Levels (400 vs 800 ppm)',
    reps: 6
  },
  {
    id: '6',
    title: 'Cold Hardening of Young Cabbage',
    objective: 'Physiological response to short-term low temperatures.',
    environment: 'laboratory',
    design: 'CRD',
    factors: 'Temp (2°C vs 10°C Control)',
    reps: 15
  },
  {
    id: '7',
    title: 'Mycorrhiza Inoculation on Onion',
    objective: 'Phosphorus uptake facilitation in organic field soil.',
    environment: 'field',
    design: 'CRBD',
    factors: 'Inoculant (Glomus intraradices vs Mock)',
    reps: 5
  },
  {
    id: '8',
    title: 'Drought Stress Sensitivity in Potato',
    objective: 'Water deficit impact on tuber starch content.',
    environment: 'greenhouse',
    design: 'CRBD',
    factors: 'Watering (100%, 75%, 50% Field Capacity)',
    reps: 9
  },
  {
    id: '9',
    title: 'Foliar Micronutrients on Pepper',
    objective: 'Correction of Zinc deficiency through leaf spraying.',
    environment: 'production',
    design: 'CRBD',
    factors: 'Zn Concentration (0, 0.5, 1.0 %)',
    reps: 7
  },
  {
    id: '10',
    title: 'Cultivar Screening for Heat Tolerance',
    objective: 'Assessing pollen viability under heat wave simulations.',
    environment: 'greenhouse',
    design: 'Factorial',
    factors: '10 Cultivars x 2 Temp Regimes',
    reps: 3
  }
];
