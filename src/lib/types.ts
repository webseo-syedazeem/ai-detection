export type ToolSlug = "ai-detector" | "ai-humanizer";

export type ToolIndex = 0 | 1;

export type HumanizeTone = "Natural" | "Professional" | "Simple" | "Academic";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  plan: "free" | "pro";
  createdAt: string;
  updatedAt: string;
}

export interface DetectorSentence {
  text: string;
  aiScore: number;
  label: "AI-likely" | "Mixed" | "Human";
  reasons: string[];
}

export interface DetectorResult {
  aiScore: number;
  humanScore: number;
  perplexity: number;
  burstiness: number;
  readabilityGrade: number;
  wordCount: number;
  charCount: number;
  readingTimeSec: number;
  flaggedPhrases: string[];
  sentences: DetectorSentence[];
  engine: "hybrid-llm" | "stylometry-v2";
  summary: string;
}

export interface HumanizerResult {
  originalText: string;
  humanizedText: string;
  tone: HumanizeTone;
  beforeAiScore: number;
  afterAiScore: number;
  wordCountBefore: number;
  wordCountAfter: number;
  changesMade: string[];
  engine: "hybrid-llm" | "nlp-rewrite-v2";
}

export type ToolResultData = DetectorResult | HumanizerResult;

export interface ReportRecord {
  id: string;
  userId: string | null;
  sessionId: string | null;
  toolIndex: ToolIndex;
  toolSlug: ToolSlug;
  label: string;
  input: string;
  outputText: string;
  mode?: string;
  resultData: ToolResultData;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  planInterest: string;
  createdAt: string;
}
