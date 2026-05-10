export type QuestionType =
  | "multiple-choice"
  | "short-answer"
  | "scenario";

/** Official bank size for AIF-C01 prep content (UI copy / validation hints). */
export const QUESTION_BANK_TARGET_SIZE = 300;

export interface StudyQuestion {
  id: number;
  type: QuestionType;
  domain: string;
  subdomain: string;
  difficulty: string;
  tags: string[];
  question: string;
  options?: Record<string, string>;
  answer: string;
  explanation: string;
  /** Precomputed lowercase haystack for fast keyword search on large banks. */
  searchIndex?: string;
}

export interface QuestionFilters {
  search: string;
  domains: string[];
  difficulties: string[];
  tags: string[];
  types: QuestionType[];
}
