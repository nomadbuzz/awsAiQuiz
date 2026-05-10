import type { StudyQuestion } from "@/types/question";

function withSearchIndex(q: Omit<StudyQuestion, "searchIndex">): StudyQuestion {
  const parts = [
    q.question,
    q.explanation,
    q.answer,
    q.domain,
    q.subdomain,
    ...q.tags,
    ...Object.values(q.options ?? {}),
  ];
  return { ...q, searchIndex: parts.join("\n").toLowerCase() };
}

/** Minimal fallback when YAML is missing or invalid (development / demos). */
export const MOCK_QUESTIONS: StudyQuestion[] = [
  withSearchIndex({
    id: 9001,
    type: "multiple-choice",
    domain: "2.0 Fundamentals of Generative AI",
    subdomain: "2.3 AWS infrastructure for generative AI",
    difficulty: "Medium",
    tags: ["AmazonBedrock", "GenerativeAI"],
    question:
      "Which AWS service offers managed foundation models for generative AI applications?",
    options: {
      A: "Amazon EC2",
      B: "Amazon Bedrock",
      C: "Amazon S3",
      D: "AWS CloudFormation",
    },
    answer: "B. Amazon Bedrock",
    explanation:
      "Amazon Bedrock is the managed service for choosing and invoking foundation models without operating model infrastructure yourself.",
  }),
  withSearchIndex({
    id: 9002,
    type: "short-answer",
    domain: "1.0 Fundamentals of AI and ML",
    subdomain: "1.1 Basic AI concepts",
    difficulty: "Easy",
    tags: ["MachineLearning", "Concepts"],
    question:
      "What is the term for learning from labeled input-output pairs?",
    answer: "Supervised learning",
    explanation:
      "Supervised learning uses labeled data so the model learns a mapping from inputs to known outputs.",
  }),
  withSearchIndex({
    id: 9003,
    type: "scenario",
    domain: "3.0 Applications of Foundation Models",
    subdomain: "3.2 Prompt engineering",
    difficulty: "Hard",
    tags: ["PromptEngineering", "RAG"],
    question:
      "A team needs answers grounded in private PDFs. They attach retrieved snippets to each prompt before calling the model. What pattern is this?",
    options: {
      A: "Fine-tuning only",
      B: "Retrieval-augmented generation (RAG)",
      C: "Batch inference",
      D: "Model distillation",
    },
    answer: "B. Retrieval-augmented generation (RAG)",
    explanation:
      "RAG combines retrieval of relevant documents with generation so responses stay grounded in your corpus.",
  }),
];
