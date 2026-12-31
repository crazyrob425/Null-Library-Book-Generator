export type PipelineUiPhase = 'setup' | 'running' | 'gate' | 'done' | 'aborted';

/**
 * Closing the pipeline console unmounts the runner. In-progress work and a
 * finished manuscript that was never loaded into the workspace would be lost,
 * so those closes must be confirmed first.
 */
export function pipelineCloseNeedsConfirm(
  phase: PipelineUiPhase,
  hasUnloadedResult: boolean,
): string | null {
  if (phase === 'running' || phase === 'gate') {
    return 'Cancel this pipeline run? Progress so far will be discarded.';
  }
  if (phase === 'done' && hasUnloadedResult) {
    return 'Close without loading the finished book? The generated manuscript will be discarded.';
  }
  return null;
}
