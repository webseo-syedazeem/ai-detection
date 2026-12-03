import type { ToolIndex, ToolSlug } from "./types";

export interface ToolMeta {
  index: ToolIndex;
  name: string;
  title: string;
  description: string;
  cta: string;
  slug: ToolSlug;
  badge: string;
  guideSummary: string;
}

export const TOOLS: ToolMeta[] = [
  {
    index: 0,
    name: "AI Detector",
    title: "Free AI Content Detector",
    description: "Review writing patterns with an easy-to-read analysis.",
    cta: "Analyze text",
    slug: "ai-detector",
    badge: "LIVE ENGINE",
    guideSummary:
      "Review writing patterns, inspect sentence-level predictability, perplexity and burstiness, and export a detailed report.",
  },
  {
    index: 1,
    name: "AI Humanizer",
    title: "AI to Human Text Converter",
    description: "Refine the tone, clarity and flow of your writing.",
    cta: "Humanize text",
    slug: "ai-humanizer",
    badge: "LIVE ENGINE",
    guideSummary:
      "Choose a tone, compare the original and revised text side by side, inspect AI score improvement and export your draft.",
  },
  {
    index: 2,
    name: "DA Checker",
    title: "Free Domain Authority Checker",
    description: "Explore the authority metrics behind a domain.",
    cta: "Check authority",
    slug: "da-checker",
    badge: "LIVE AUDIT",
    guideSummary:
      "Inspect real-time Domain Authority, Page Authority, SSL/HSTS security, DNS records, domain age and on-page SEO health.",
  },
  {
    index: 3,
    name: "Traffic Checker",
    title: "Free Website Traffic Checker",
    description: "Explore estimated visits and search visibility.",
    cta: "Check traffic",
    slug: "traffic-checker",
    badge: "LIVE AUDIT",
    guideSummary:
      "Explore estimated monthly visits, organic channel share, extracted keywords, sitemap scale and visibility trends.",
  },
];

export const SAMPLE_TEXT =
  "Artificial intelligence has changed the way teams work. Furthermore, it is important to note that these systems can help people improve their productivity. In conclusion, thoughtful use of technology can support better decisions.";

export interface ArticleData {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  sections: { heading: string; body: string }[];
}

export const ARTICLES: ArticleData[] = [
  {
    slug: "why-ai-detector-scores-need-context",
    category: "AI detection",
    title: "Why AI detector scores need context",
    excerpt:
      "AI detectors analyze patterns, not authorship. Formal language and repetitive phrasing can create false positives. Review draft history, citations and context rather than relying on a single score.",
    readTime: "4 min read",
    sections: [
      {
        heading: "How linguistic detection models work",
        body: "Modern AI content detectors measure statistical predictability (perplexity) and sentence-to-sentence variation (burstiness). Machine-generated drafts tend to select high-probability word sequences and repeat uniform sentence lengths between 15 and 24 words.",
      },
      {
        heading: "Why context and sentence flags matter",
        body: "Formulaic academic writing, translated prose, or heavily edited press releases can resemble AI cadence even when written by humans. Reading sentence-level flags alongside overall burstiness helps separate isolated transitions from genuine machine patterns.",
      },
      {
        heading: "Best practices for editors and educators",
        body: "Always pair detector reports with revision history, source verification, and subject-matter judgment. Use TextRank's detailed sentence highlights to pinpoint specific areas that feel overly mechanical.",
      },
    ],
  },
  {
    slug: "how-to-make-ai-assisted-writing-clearer",
    category: "Content editing",
    title: "How to make AI-assisted writing clearer",
    excerpt:
      "Review the meaning first, then remove filler, shorten unnecessarily complex sentences and check every factual claim. Keep your own voice.",
    readTime: "5 min read",
    sections: [
      {
        heading: "Strip out empty transitions",
        body: "Phrases such as 'it is important to note that', 'furthermore', and 'in today's fast-paced digital landscape' signal template writing and slow readers down. Cutting filler immediately raises clarity.",
      },
      {
        heading: "Mix short and medium sentences",
        body: "Human writers vary pace naturally. Follow an informative 22-word explanation with a crisp 6-word takeaway. That variation improves readability and strengthens your brand voice.",
      },
      {
        heading: "Verify accuracy and specificity",
        body: "Swap vague claims like 'significantly boosts outcomes' with specific examples, concrete verbs, and verified facts relevant to your audience.",
      },
    ],
  },
  {
    slug: "what-domain-authority-actually-means",
    category: "SEO essentials",
    title: "What domain authority actually means",
    excerpt:
      "Domain Authority is a comparative metric that estimates relative ranking potential. Compare relevant competitors, check technical health and investigate link quality.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Comparative authority vs direct ranking factors",
        body: "Authority scores operate on a 0–100 logarithmic scale comparing domains against one another. Moving from 20 to 30 is far easier than moving from 70 to 80.",
      },
      {
        heading: "Technical foundations support authority",
        body: "Strong SSL/HSTS configuration, clean DNS/SPF/DMARC trust records, fast response times, canonical URLs, XML sitemaps, and structured Schema.org data ensure crawlers index and trust your pages reliably.",
      },
      {
        heading: "Benchmark within your niche",
        body: "Instead of chasing an arbitrary global score, benchmark your domain against the top three organic competitors ranking for your target keywords.",
      },
    ],
  },
];

export const ROLES = [
  {
    title: "Students",
    description: "Review drafts and maintain academic integrity.",
  },
  {
    title: "Content creators",
    description: "Refine tone and improve clarity.",
  },
  {
    title: "SEO specialists",
    description: "Explore authority and search visibility.",
  },
  {
    title: "Business teams",
    description: "Create consistent, useful content.",
  },
];

export const FAQS = [
  {
    q: "Can an AI detector prove that text is AI-generated?",
    a: "No detector offers absolute proof, because detection is probabilistic. TextRank evaluates perplexity, burstiness, and sentence-level linguistic markers so you can review context and flagged phrasing accurately.",
  },
  {
    q: "Can I use the tools without an account?",
    a: "Yes, all four live tools work immediately from the workspace without signing in. Creating a free account saves your report history across devices in your workspace.",
  },
  {
    q: "What is Domain Authority?",
    a: "Domain Authority estimates a website's relative ranking potential on a 0–100 scale. TextRank combines live DNS, SSL/HSTS, domain age (RDAP), technical SEO audits, and external authority signals.",
  },
  {
    q: "How are website traffic estimates calculated?",
    a: "TextRank inspects live site signals including sitemap scale, keyword structure, domain authority, response performance, and public web visibility metrics to model estimated monthly visits and channel breakdown.",
  },
  {
    q: "How is my text and report data handled?",
    a: "Your submitted analyses and saved reports are stored securely for your workspace history and can be exported or deleted from your dashboard at any time.",
  },
];
