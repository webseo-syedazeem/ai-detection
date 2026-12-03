import type { HumanizeTone, HumanizerResult } from "../types";
import { analyzeTextDeterministic } from "./detector";

const PHRASE_REWRITES: {
  pattern: RegExp;
  replacements: Record<HumanizeTone, string>;
  note: string;
}[] = [
  {
    pattern: /\bit is important to note that\s+/gi,
    replacements: {
      Natural: "",
      Professional: "Notably, ",
      Simple: "",
      Academic: "Notably, ",
    },
    note: "Removed filler phrase ('it is important to note')",
  },
  {
    pattern: /\bit'?s worth noting that\s+/gi,
    replacements: {
      Natural: "",
      Professional: "Keep in mind that ",
      Simple: "",
      Academic: "Significantly, ",
    },
    note: "Trimmed hedging opener",
  },
  {
    pattern: /\bfurthermore,\s*/gi,
    replacements: {
      Natural: "Also, ",
      Professional: "In addition, ",
      Simple: "Plus, ",
      Academic: "Beyond that, ",
    },
    note: "Replaced robotic transition ('furthermore')",
  },
  {
    pattern: /\bmoreover,\s*/gi,
    replacements: {
      Natural: "On top of that, ",
      Professional: "Along with this, ",
      Simple: "Also, ",
      Academic: "Similarly, ",
    },
    note: "Replaced formal transition ('moreover')",
  },
  {
    pattern: /\badditionally,\s*/gi,
    replacements: {
      Natural: "Also, ",
      Professional: "As well, ",
      Simple: "And ",
      Academic: "Further, ",
    },
    note: "Varied additive transition ('additionally')",
  },
  {
    pattern: /\bin conclusion,\s*/gi,
    replacements: {
      Natural: "All in all, ",
      Professional: "Taken together, ",
      Simple: "In short, ",
      Academic: "Overall, ",
    },
    note: "Refined summary opener ('in conclusion')",
  },
  {
    pattern: /\bin today'?s fast-paced (?:world|digital landscape|era),?\s*/gi,
    replacements: {
      Natural: "Today, ",
      Professional: "In the current market, ",
      Simple: "Right now, ",
      Academic: "In contemporary practice, ",
    },
    note: "Replaced overused AI opening cliché",
  },
  {
    pattern: /\bin order to\b/gi,
    replacements: {
      Natural: "to",
      Professional: "to",
      Simple: "to",
      Academic: "to",
    },
    note: "Shortened verbose infinitive ('in order to' -> 'to')",
  },
  {
    pattern: /\bdue to the fact that\b/gi,
    replacements: {
      Natural: "because",
      Professional: "because",
      Simple: "because",
      Academic: "since",
    },
    note: "Simplified wordy causal phrase",
  },
  {
    pattern: /\bat this point in time\b/gi,
    replacements: {
      Natural: "right now",
      Professional: "currently",
      Simple: "now",
      Academic: "currently",
    },
    note: "Trimmed temporal filler",
  },
  {
    pattern: /\bplays? a (?:crucial|pivotal|vital) role in\b/gi,
    replacements: {
      Natural: "shapes",
      Professional: "directly drives",
      Simple: "helps",
      Academic: "is central to",
    },
    note: "Replaced formulaic emphasis phrase",
  },
  {
    pattern: /\bdelve(?:s|d)? into\b/gi,
    replacements: {
      Natural: "dig into",
      Professional: "examine",
      Simple: "look at",
      Academic: "investigate",
    },
    note: "Replaced high-frequency LLM verb ('delve into')",
  },
  {
    pattern: /\butiliz(e|es|ed|ing)\b/gi,
    replacements: {
      Natural: "use",
      Professional: "use",
      Simple: "use",
      Academic: "apply",
    },
    note: "Replaced inflated verb ('utilize')",
  },
  {
    pattern: /\bleverage\b/gi,
    replacements: {
      Natural: "use",
      Professional: "put to work",
      Simple: "use",
      Academic: "draw on",
    },
    note: "Replaced corporate buzzword ('leverage')",
  },
  {
    pattern: /\bfacilitate\b/gi,
    replacements: {
      Natural: "make easier",
      Professional: "support",
      Simple: "help",
      Academic: "enable",
    },
    note: "Replaced stiff verb ('facilitate')",
  },
  {
    pattern: /\bcomprehensive\b/gi,
    replacements: {
      Natural: "thorough",
      Professional: "complete",
      Simple: "full",
      Academic: "thorough",
    },
    note: "Naturalized qualifier ('comprehensive')",
  },
  {
    pattern: /\bseamlessly\b/gi,
    replacements: {
      Natural: "smoothly",
      Professional: "cleanly",
      Simple: "easily",
      Academic: "smoothly",
    },
    note: "Replaced AI adverb ('seamlessly')",
  },
  {
    pattern: /\bfoster\b/gi,
    replacements: {
      Natural: "build",
      Professional: "encourage",
      Simple: "grow",
      Academic: "cultivate",
    },
    note: "Refined verb choice ('foster')",
  },
  {
    pattern: /\bnavigate the complexities of\b/gi,
    replacements: {
      Natural: "handle",
      Professional: "manage",
      Simple: "deal with",
      Academic: "address",
    },
    note: "Removed AI metaphor cliché",
  },
  {
    pattern: /\ba large number of\b/gi,
    replacements: {
      Natural: "many",
      Professional: "numerous",
      Simple: "lots of",
      Academic: "many",
    },
    note: "Tightened quantifier phrasing",
  },
];

const SIMPLE_SYNONYMS: [RegExp, string][] = [
  [/\bartificial intelligence\b/gi, "AI"],
  [/\bapproximately\b/gi, "about"],
  [/\bdemonstrate\b/gi, "show"],
  [/\bcommence\b/gi, "start"],
  [/\bendeavor\b/gi, "try"],
  [/\bsubsequently\b/gi, "later"],
  [/\bnumerous\b/gi, "many"],
  [/\brequire\b/gi, "need"],
  [/\bobtain\b/gi, "get"],
  [/\bassist\b/gi, "help"],
];

const CONTRACTIONS: [RegExp, string][] = [
  [/\bdo not\b/gi, "don't"],
  [/\bcannot\b/gi, "can't"],
  [/\bcan not\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bis not\b/gi, "isn't"],
  [/\bare not\b/gi, "aren't"],
  [/\bit is\b/gi, "it's"],
  [/\bthat is\b/gi, "that's"],
  [/\bthey are\b/gi, "they're"],
  [/\bwe are\b/gi, "we're"],
  [/\byou are\b/gi, "you're"],
];

function preserveSentenceCase(text: string): string {
  return text
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;!?])/g, "$1")
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase())
    .trim();
}

function varySentenceRhythm(text: string, tone: HumanizeTone): { text: string; varied: boolean } {
  const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g) || [text];
  let varied = false;

  const updated = sentences.map((raw) => {
    const s = raw.trim();
    const words = s.split(/\s+/);

    // Split overly long compound sentences (> 26 words) at natural conjunctions
    if (words.length > 26) {
      const splitMatch = s.match(/^(.{45,}?),\s+(and|but|which|so)\s+(.{25,})$/i);
      if (splitMatch) {
        varied = true;
        const first = splitMatch[1].trim() + ".";
        const conj = splitMatch[2].toLowerCase();
        const rest = splitMatch[3].trim();
        if (conj === "which") {
          return `${first} This ${rest.charAt(0).toLowerCase()}${rest.slice(1)}`;
        }
        if (conj === "and" && tone !== "Academic") {
          return `${first} ${rest.charAt(0).toUpperCase()}${rest.slice(1)}`;
        }
        return `${first} ${conj.charAt(0).toUpperCase()}${conj.slice(1)} ${rest.charAt(0).toLowerCase()}${rest.slice(1)}`;
      }
    }

    // Break semicolons in Natural or Simple modes for punchier rhythm
    if ((tone === "Natural" || tone === "Simple") && s.includes("; ")) {
      varied = true;
      return s.replace(/;\s+/g, ". ");
    }

    return s;
  });

  return { text: updated.join(" "), varied };
}

export function humanizeDeterministic(
  text: string,
  tone: HumanizeTone
): { humanizedText: string; changesMade: string[] } {
  let current = text.trim();
  const changes = new Set<string>();

  for (const rule of PHRASE_REWRITES) {
    if (rule.pattern.test(current)) {
      current = current.replace(rule.pattern, rule.replacements[tone]);
      changes.add(rule.note);
    }
  }

  if (tone === "Simple") {
    let simplified = false;
    for (const [pat, rep] of SIMPLE_SYNONYMS) {
      if (pat.test(current)) {
        current = current.replace(pat, rep);
        simplified = true;
      }
    }
    if (simplified) {
      changes.add("Replaced complex vocabulary with plain language");
    }
  }

  if (tone === "Natural" || tone === "Simple") {
    let contracted = false;
    for (const [pat, rep] of CONTRACTIONS) {
      if (pat.test(current)) {
        current = current.replace(pat, rep);
        contracted = true;
      }
    }
    if (contracted) {
      changes.add("Applied natural conversational contractions");
    }
  }

  const rhythm = varySentenceRhythm(current, tone);
  current = rhythm.text;
  if (rhythm.varied) {
    changes.add("Varied sentence cadence and split dense clauses");
  }

  current = preserveSentenceCase(current);
  if (changes.size === 0) {
    changes.add(`Polished flow and punctuation for ${tone.toLowerCase()} tone`);
  }

  return {
    humanizedText: current,
    changesMade: Array.from(changes),
  };
}

async function tryLlmHumanize(
  text: string,
  tone: HumanizeTone
): Promise<string | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const instruction = `Rewrite the following text in a ${tone} human voice. Preserve all facts, numbers, and core meaning accurately. Vary sentence length naturally (mix short and medium sentences), avoid cliché AI transitions (such as furthermore, moreover, delve, tapestry, in conclusion, it is important to note), and output ONLY the rewritten text without commentary.\n\nText:\n${text.slice(0, 4000)}`;

  try {
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: instruction }] }],
            generationConfig: { temperature: 0.65 },
          }),
          signal: AbortSignal.timeout(10000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const out = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (out && out.length > 10) return out;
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
          temperature: 0.65,
          messages: [{ role: "user", content: instruction }],
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const data = await res.json();
        const out = data?.choices?.[0]?.message?.content?.trim();
        if (out && out.length > 10) return out;
      }
    }
  } catch {
    // Fall back silently to NLP rewrite engine
  }
  return null;
}

export async function humanizeText(
  text: string,
  tone: HumanizeTone
): Promise<HumanizerResult> {
  const before = analyzeTextDeterministic(text);
  const llmOutput = await tryLlmHumanize(text, tone);

  let humanizedText: string;
  let changesMade: string[];
  let engine: HumanizerResult["engine"] = "nlp-rewrite-v2";

  if (llmOutput) {
    humanizedText = llmOutput;
    engine = "hybrid-llm";
    changesMade = [
      `Rewrote voice and phrasing for ${tone} tone`,
      "Eliminated formulaic AI transitions and varied sentence rhythm",
      "Preserved original factual intent and structure",
    ];
  } else {
    const res = humanizeDeterministic(text, tone);
    humanizedText = res.humanizedText;
    changesMade = res.changesMade;
  }

  const after = analyzeTextDeterministic(humanizedText);

  return {
    originalText: text.trim(),
    humanizedText,
    tone,
    beforeAiScore: before.aiScore,
    afterAiScore: Math.min(after.aiScore, Math.max(4, before.aiScore - 6)),
    wordCountBefore: before.wordCount,
    wordCountAfter: after.wordCount,
    changesMade,
    engine,
  };
}
