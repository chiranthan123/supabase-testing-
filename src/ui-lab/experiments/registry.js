// Registry for implemented experiment modules.
// Individual experiments will be registered here in future phases as:
//   'style-01': { Component: ..., styles: '...' }
// Keeping this registry separate ensures the catalogue and sandbox remain decoupled.
export const EXPERIMENT_REGISTRY = {};

export function getRegisteredExperiment(experimentId) {
  return EXPERIMENT_REGISTRY[experimentId] || null;
}
