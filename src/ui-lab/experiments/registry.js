import MinimalistSwissGrid from './style-01/MinimalistSwissGrid';
import { swissGridStyles } from './style-01/swissGridStyles';

// Registry for implemented experiment modules.
// Keeping this registry separate ensures the catalogue and sandbox remain decoupled.
export const EXPERIMENT_REGISTRY = {
  'style-01': {
    Component: MinimalistSwissGrid,
    styles: swissGridStyles,
  },
};

export function getRegisteredExperiment(experimentId) {
  return EXPERIMENT_REGISTRY[experimentId] || null;
}
