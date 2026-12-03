export type ToolSlug =
  | "ai-detector"
  | "ai-humanizer"
  | "da-checker"
  | "traffic-checker";

export type ToolIndex = 0 | 1 | 2 | 3;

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

export interface DomainAuthorityResult {
  domain: string;
  finalUrl: string;
  domainAuthority: number;
  pageAuthority: number;
  spamScore: number;
  trustScore: number;
  responseTimeMs: number;
  httpStatus: number;
  sslValid: boolean;
  hstsEnabled: boolean;
  domainAgeYears: number | null;
  registrar: string | null;
  createdDate: string | null;
  cdnProvider: string | null;
  dns: {
    aRecords: string[];
    mxRecords: string[];
    nsRecords: string[];
    hasSpf: boolean;
    hasDmarc: boolean;
  };
  seoAudit: {
    title: string;
    titleLength: number;
    metaDescription: string;
    descriptionLength: number;
    hasCanonical: boolean;
    hasRobotsTxt: boolean;
    hasSitemap: boolean;
    h1Count: number;
    schemaTypes: string[];
    internalLinks: number;
    externalLinks: number;
  };
  trend: { label: string; value: number }[];
  source: string;
}

export interface TrafficResult {
  domain: string;
  finalUrl: string;
  estimatedMonthlyVisits: number;
  organicTraffic: number;
  paidTraffic: number;
  organicKeywords: number;
  bounceRate: number;
  avgSessionDuration: string;
  pagesPerVisit: number;
  globalRank: number | null;
  visibilityScore: number;
  responseTimeMs: number;
  sitemapUrlsCount: number;
  locales: string[];
  topCountries: { country: string; code: string; share: number }[];
  channels: { name: string; share: number }[];
  topKeywords: {
    keyword: string;
    intent: "Informational" | "Commercial" | "Navigational";
    estVolume: number;
    position: number;
  }[];
  monthlyTrend: { label: string; visits: number }[];
  source: string;
}

export type ToolResultData =
  | DetectorResult
  | HumanizerResult
  | DomainAuthorityResult
  | TrafficResult;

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
