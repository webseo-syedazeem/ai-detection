import type { DetectorResult, DetectorSentence } from "../types";

const AI_MARKER_PATTERNS: { pattern: RegExp; label: string; weight: number }[] = [
  { pattern: /\bit is important to note\b/i, label: "Formulaic disclaimer phrase", weight: 22 },
  { pattern: /\bit'?s worth noting\b/i, label: "Hedging transition phrase", weight: 18 },
  { pattern: /\bfurthermore\b/i, label: "Formal additive connector ('furthermore')", weight: 15 },
  { pattern: /\bmoreover\b/i, label: "Formal additive connector ('moreover')", weight: 15 },
  { pattern: /\badditionally\b/i, label: "Formal transition ('additionally')", weight: 12 },
  { pattern: /\bin conclusion\b/i, label: "Templated summary opener", weight: 20 },
  { pattern: /\bin summary\b/i, label: "Templated summary opener", weight: 16 },
  { pattern: /\bdelve(?:s|d)? into\b/i, label: "High-frequency LLM verb ('delve into')", weight: 24 },
  { pattern: /\btapestry\b/i, label: "High-frequency LLM metaphor ('tapestry')", weight: 24 },
  { pattern: /\btestament to\b/i, label: "Formulaic evaluative idiom ('testament to')", weight: 18 },
  { pattern: /\bevolving landscape\b|\bdigital landscape\b/i, label: "AI cliché ('landscape')", weight: 22 },
  { pattern: /\bfast-paced world\b|\btoday'?s fast-paced\b/i, label: "AI opener cliché", weight: 24 },
  { pattern: /\bplays? a (?:crucial|pivotal|vital|significant) role\b/i, label: "Formulaic emphasis frame", weight: 20 },
  { pattern: /\bnot only\b.{2,60}\bbut also\b/i, label: "Symmetrical contrast pattern", weight: 14 },
  { pattern: /\bcomprehensive (?:guide|overview|approach|understanding)\b/i, label: "Generic AI qualifier", weight: 16 },
  { pattern: /\bleverag(?:e|ing|ed)\b/i, label: "Corporate/AI verb ('leverage')", weight: 12 },
  { pattern: /\butiliz(?:e|ing|ed)\b/i, label: "Inflated verb ('utilize')", weight: 14 },
  { pattern: /\bfacilitat(?:e|ing|ed)\b/i, label: "Inflated verb ('facilitate')", weight: 14 },
  { pattern: /\bseamlessly\b/i, label: "High-frequency AI adverb ('seamlessly')", weight: 16 },
  { pattern: /\bmultifaceted\b/i, label: "High-frequency AI adjective ('multifaceted')", weight: 20 },
  { pattern: /\bparamount\b/i, label: "Elevated AI adjective ('paramount')", weight: 18 },
  { pattern: /\bunderscores? the importance\b/i, label: "Formulaic emphasis phrase", weight: 20 },
  { pattern: /\bnavigate the complexities\b/i, label: "AI cliché ('navigate complexities')", weight: 24 },
  { pattern: /\bfoster(?:ing|ed|s)?\b/i, label: "AI favored verb ('foster')", weight: 11 },
  { pattern: /\bempower(?:ing|ed|s)?\b/i, label: "AI favored verb ('empower')", weight: 12 },
  { pattern: /\bconsequently\b|\btherefore\b/i, label: "Formal causal connector", weight: 9 },
  { pattern: /\bin order to\b/i, label: "Verbose infinitive ('in order to')", weight: 8 },
];

function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const raw = cleaned.match(/[^.!?]+(?:[.!?]+|$)/g) || [cleaned];
  return raw.map((s) => s.trim()).filter((s) => s.length > 0);
}

function tokenizeWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9']+/g) || []).filter(Boolean);
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

function computeShannonEntropy(tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const freq = new Map<string, number>();
  for (const t of tokens) {
    freq.set(t, (freq.get(t) || 0) + 1);
  }
  let entropy = 0;
  const total = tokens.length;
  for (const count of freq.values()) {
    const p = count / total;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function analyzeTextDeterministic(text: string): DetectorResult {
  const trimmed = text.trim();
  const words = tokenizeWords(trimmed);
  const sentences = splitSentences(trimmed);
  const wordCount = words.length;
  const charCount = trimmed.length;
  const readingTimeSec = Math.max(1, Math.round((wordCount / 225) * 60));

  // Vocabulary richness & entropy (perplexity proxy)
  const uniqueWords = new Set(words);
  const ttr = wordCount > 0 ? uniqueWords.size / wordCount : 0;
  const rootTtr = wordCount > 0 ? uniqueWords.size / Math.sqrt(wordCount) : 0;
  const entropy = computeShannonEntropy(words);
  const normalizedEntropy = clamp((entropy / Math.max(1, Math.log2(Math.max(2, wordCount)))) * 100, 15, 98);

  // Bigram repetition check
  const bigrams = new Map<string, number>();
  for (let i = 0; i < words.length - 1; i++) {
    const bg = `${words[i]} ${words[i + 1]}`;
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
  }
  const repeatedBigrams = Array.from(bigrams.values()).filter((c) => c > 1).length;
  const bigramRepetitionRate = words.length > 2 ? repeatedBigrams / (words.length - 1) : 0;

  // Burstiness (variance of sentence lengths)
  const sentenceLengths = sentences.map((s) => tokenizeWords(s).length);
  const meanLen =
    sentenceLengths.length > 0
      ? sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length
      : 0;
  const variance =
    sentenceLengths.length > 1
      ? sentenceLengths.reduce((acc, len) => acc + Math.pow(len - meanLen, 2), 0) /
        sentenceLengths.length
      : 0;
  const stdDev = Math.sqrt(variance);
  const cv = meanLen > 0 ? stdDev / meanLen : 0;

  // Check consecutive sentence uniformity
  let adjacentDeltas = 0;
  for (let i = 1; i < sentenceLengths.length; i++) {
    adjacentDeltas += Math.abs(sentenceLengths[i] - sentenceLengths[i - 1]);
  }
  const meanDelta =
    sentenceLengths.length > 1 ? adjacentDeltas / (sentenceLengths.length - 1) : 5;

  // Higher burstiness = more human-like variation (0–100)
  const burstiness = clamp(Math.round(cv * 75 + Math.min(25, meanDelta * 2.2)), 8, 96);

  // Contraction & human punctuation markers
  const contractions = (
    trimmed.match(/\b(?:don't|can't|won't|isn't|aren't|it's|that's|we're|you're|they're|i'm|i've|didn't|doesn't|couldn't|wouldn't|shouldn't)\b/gi) ||
    []
  ).length;
  const contractionRate = wordCount > 0 ? contractions / (wordCount / 100) : 0;
  const humanPunctuation = (trimmed.match(/[?!()]/g) || []).length;

  // Readability grade (Flesch-Kincaid)
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const fkGrade =
    sentences.length > 0 && wordCount > 0
      ? clamp(
          Number(
            (
              0.39 * (wordCount / sentences.length) +
              11.8 * (syllables / wordCount) -
              15.59
            ).toFixed(1)
          ),
          1,
          18
        )
      : 8;

  // Score each sentence individually
  const globalFlaggedPhrases = new Set<string>();
  const analyzedSentences: DetectorSentence[] = sentences.map((sentence, idx) => {
    const sWords = tokenizeWords(sentence);
    const sLen = sWords.length;
    let score = 26;
    const reasons: string[] = [];

    for (const marker of AI_MARKER_PATTERNS) {
      const m = sentence.match(marker.pattern);
      if (m) {
        score += marker.weight;
        reasons.push(marker.label);
        globalFlaggedPhrases.add(m[0].trim());
      }
    }

    // Uniform mid-long sentence length around LLM sweet spot (15–26 words)
    if (sLen >= 15 && sLen <= 27 && stdDev < 5.5 && sentences.length >= 3) {
      score += 14;
      reasons.push("Uniform syntactic length");
    }

    // Low sentence-level lexical variety
    const sUnique = new Set(sWords).size;
    if (sLen >= 12 && sUnique / sLen < 0.72) {
      score += 10;
      reasons.push("Repetitive phrasing");
    }

    // Repetitive formal opener pattern across adjacent sentences
    if (
      idx > 0 &&
      /^(furthermore|moreover|additionally|however|consequently|therefore|in conclusion|overall)\b/i.test(
        sentence
      )
    ) {
      score += 12;
      if (!reasons.some((r) => r.includes("connector") || r.includes("transition"))) {
        reasons.push("Predictable transition opener");
      }
    }

    // Human signals reduce score
    if (/\b(?:don't|can't|won't|it's|i'm|we're|you'll|that's)\b/i.test(sentence)) {
      score -= 12;
    }
    if (sLen <= 7 || /[?!]/.test(sentence)) {
      score -= 10;
    }

    const aiScore = clamp(Math.round(score), 4, 98);
    const label: DetectorSentence["label"] =
      aiScore >= 62 ? "AI-likely" : aiScore >= 38 ? "Mixed" : "Human";

    if (reasons.length === 0) {
      reasons.push(
        label === "Human"
          ? "Natural rhythmic variation"
          : "Balanced neutral cadence"
      );
    }

    return { text: sentence, aiScore, label, reasons };
  });

  // Aggregate document score
  const avgSentenceScore =
    analyzedSentences.length > 0
      ? analyzedSentences.reduce((sum, s) => sum + s.aiScore, 0) /
        analyzedSentences.length
      : 30;

  let docScore = avgSentenceScore;

  // Low burstiness across multi-sentence doc boosts AI likelihood
  if (sentences.length >= 3 && burstiness < 35) {
    docScore += (35 - burstiness) * 0.6;
  } else if (burstiness > 65) {
    docScore -= (burstiness - 65) * 0.45;
  }

  // Vocabulary richness & predictability adjustment
  if (rootTtr < 5.2 && wordCount >= 40) {
    docScore += 10;
  } else if (ttr > 0.72 && wordCount >= 40) {
    docScore -= 8;
  }

  if (bigramRepetitionRate > 0.08) {
    docScore += 8;
  }

  // Human contractions & punctuation adjustments
  docScore -= Math.min(16, contractionRate * 4.2);
  docScore -= Math.min(10, humanPunctuation * 2.5);

  const aiScore = clamp(Math.round(docScore), 3, 98);
  const humanScore = 100 - aiScore;
  const perplexity = clamp(
    Math.round(normalizedEntropy * 0.7 + Math.min(30, rootTtr * 4) - globalFlaggedPhrases.size * 3.5),
    12,
    99
  );

  const summary =
    aiScore >= 70
      ? "Strong AI-like uniformity and template phrasing detected across multiple sentences."
      : aiScore >= 42
        ? "Mixed stylistic signals — some formulaic phrasing alongside natural variation."
        : "Predominantly natural human writing cadence with varied sentence rhythm.";

  return {
    aiScore,
    humanScore,
    perplexity,
    burstiness,
    readabilityGrade: fkGrade,
    wordCount,
    charCount,
    readingTimeSec,
    flaggedPhrases: Array.from(globalFlaggedPhrases),
    sentences: analyzedSentences,
    engine: "stylometry-v2",
    summary,
  };
}

async function tryLlmClassification(
  text: string
): Promise<{ aiScore: number; summary: string } | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  const prompt = `Analyze the following text for likelihood of AI generation based on burstiness, phrasing predictability, and syntactic cadence. Respond ONLY with valid JSON: {"aiScore": <integer 0-100>, "summary": "<concise 1-sentence insight>"}.\n\nText:\n${text.slice(0, 4000)}`;

  try {
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
          }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.aiScore === "number") {
            return {
              aiScore: clamp(Math.round(parsed.aiScore), 0, 100),
              summary: String(parsed.summary || ""),
            };
          }
        }
      }
    } else if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.aiScore === "number") {
            return {
              aiScore: clamp(Math.round(parsed.aiScore), 0, 100),
              summary: String(parsed.summary || ""),
            };
          }
        }
      }
    }
  } catch {
    // Fall back silently to stylometric analysis
  }
  return null;
}

export async function detectAiContent(text: string): Promise<DetectorResult> {
  const base = analyzeTextDeterministic(text);
  const llm = await tryLlmClassification(text);
  if (!llm) return base;

  const blended = clamp(Math.round(base.aiScore * 0.4 + llm.aiScore * 0.6), 1, 99);
  return {
    ...base,
    aiScore: blended,
    humanScore: 100 - blended,
    engine: "hybrid-llm",
    summary: llm.summary || base.summary,
  };
}
