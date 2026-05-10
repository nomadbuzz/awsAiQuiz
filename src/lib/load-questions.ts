import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { cache } from "react";
import type { StudyQuestion, QuestionType } from "@/types/question";
import { MOCK_QUESTIONS } from "@/lib/mock-questions";

/** Canonical bank path (300-question YAML). */
export const PRIMARY_QUESTIONS_YAML = path.join(
  process.cwd(),
  "public",
  "data",
  "aws-ai-practitioner-300.yaml"
);

const LEGACY_PROJECT_YAML = "/Users/buzz/Projects/AWS quiz/aws_aif_c01_study_questions.yaml";
const LEGACY_CWD_YAML = path.join(process.cwd(), "aws_aif_c01_study_questions.yaml");

function isQuestionType(v: string): v is QuestionType {
  return v === "multiple-choice" || v === "short-answer" || v === "scenario";
}

function buildSearchIndex(parts: string[]): string {
  return parts.join("\n").toLowerCase();
}

function normalizeItem(raw: Record<string, unknown>, index: number): StudyQuestion | null {
  const id = typeof raw.id === "number" ? raw.id : index + 1;
  const typeStr = String(raw.type ?? "multiple-choice");
  const type: QuestionType = isQuestionType(typeStr) ? typeStr : "multiple-choice";
  const domain = String(raw.domain ?? "");
  const subdomain = String(raw.subdomain ?? "");
  const difficulty = String(raw.difficulty ?? "Medium");
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t))
    : [];
  const question = String(raw.question ?? "");
  const answer = String(raw.answer ?? "");
  const explanation = String(raw.explanation ?? "");

  let options: Record<string, string> | undefined;
  if (raw.options && typeof raw.options === "object" && !Array.isArray(raw.options)) {
    options = {};
    for (const [k, v] of Object.entries(raw.options as Record<string, unknown>)) {
      options[k] = String(v);
    }
  }

  if (!question || !answer) return null;

  const searchIndex = buildSearchIndex([
    question,
    explanation,
    answer,
    domain,
    subdomain,
    ...tags,
    ...(options ? Object.values(options) : []),
  ]);

  return {
    id,
    type,
    domain,
    subdomain,
    difficulty,
    tags,
    question,
    options,
    answer,
    explanation,
    searchIndex,
  };
}

function normalizeYaml(data: unknown): StudyQuestion[] {
  if (!Array.isArray(data)) return [];
  const out: StudyQuestion[] = [];
  data.forEach((item, i) => {
    if (item && typeof item === "object") {
      const q = normalizeItem(item as Record<string, unknown>, i);
      if (q) out.push(q);
    }
  });
  return out.sort((a, b) => a.id - b.id);
}

function candidatePaths(): string[] {
  const fromEnv = process.env.AWS_QUIZ_YAML_PATH?.trim();
  const unique: string[] = [];
  if (fromEnv) unique.push(fromEnv);
  unique.push(PRIMARY_QUESTIONS_YAML);
  unique.push(LEGACY_PROJECT_YAML);
  unique.push(LEGACY_CWD_YAML);
  return unique;
}

function loadQuestionsFromDisk(): StudyQuestion[] {
  for (const filePath of candidatePaths()) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const content = fs.readFileSync(filePath, "utf8");
      const parsed = yaml.load(content) as unknown;
      const questions = normalizeYaml(parsed);
      if (questions.length > 0) return questions;
    } catch {
      /* try next path */
    }
  }
  return MOCK_QUESTIONS;
}

let memoryCache: StudyQuestion[] | null = null;

/**
 * Loads the YAML bank once per server process, deduped per request via `cache()`.
 * Replace `public/data/aws-ai-practitioner-300.yaml` with your full 300-question file.
 */
const loadQuestionsCached = cache(async (): Promise<StudyQuestion[]> => {
  if (memoryCache) return memoryCache;
  memoryCache = loadQuestionsFromDisk();
  return memoryCache;
});

export async function loadQuestions(): Promise<StudyQuestion[]> {
  return loadQuestionsCached();
}

export async function getQuestionsCached(): Promise<StudyQuestion[]> {
  return loadQuestionsCached();
}

export function extractFilterOptions(questions: StudyQuestion[]) {
  const domains = [...new Set(questions.map((q) => q.domain).filter(Boolean))].sort();
  const difficulties = [
    ...new Set(questions.map((q) => q.difficulty).filter(Boolean)),
  ].sort();
  const tags = [
    ...new Set(questions.flatMap((q) => q.tags ?? [])),
  ].sort((a, b) => a.localeCompare(b));
  const types = [...new Set(questions.map((q) => q.type))] as QuestionType[];
  return { domains, difficulties, tags, types };
}
