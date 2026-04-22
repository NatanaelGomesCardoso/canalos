export function buildBridgeTaskContract() {
  return {
    resultKinds: ["summary", "artifacts", "failures", "next_steps"],
    steps: ["objective", "constraints", "inputs", "expected_output"],
    template: {
      constraints: [],
      expected_output: [],
      inputs: [],
      objective: ""
    }
  };
}

export function summarizeBridgeResult(input: {
  artifacts: string[];
  failures: string[];
  summary: string;
}) {
  return {
    artifactsCount: input.artifacts.length,
    failuresCount: input.failures.length,
    summary: input.summary
  };
}
