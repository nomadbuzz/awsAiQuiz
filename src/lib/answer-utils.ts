/** Parse leading letter from answers like `B. Amazon Bedrock`. */
export function extractMcLetter(answer: string): string | null {
  const m = answer.trim().match(/^([A-Ea-e])[\.\)\s]/);
  return m ? m[1].toUpperCase() : null;
}

export function hasMultipleChoiceOptions(q: {
  type: string;
  options?: Record<string, string>;
}): boolean {
  return Boolean(
    q.options &&
      Object.keys(q.options).length > 0 &&
      (q.type === "multiple-choice" || q.type === "scenario")
  );
}
