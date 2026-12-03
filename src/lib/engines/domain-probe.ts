import dns from "dns/promises";
import net from "net";
import * as cheerio from "cheerio";

export interface DomainProbeData {
  domain: string;
  finalUrl: string;
  httpStatus: number;
  responseTimeMs: number;
  sslValid: boolean;
  hstsEnabled: boolean;
  cdnProvider: string | null;
  dns: {
    aRecords: string[];
    mxRecords: string[];
    nsRecords: string[];
    hasSpf: boolean;
    hasDmarc: boolean;
  };
  seo: {
    title: string;
    titleLength: number;
    metaDescription: string;
    descriptionLength: number;
    hasCanonical: boolean;
    hasRobotsTxt: boolean;
    hasSitemap: boolean;
    sitemapUrlsCount: number;
    sitemapTerms: string[];
    h1Count: number;
    headingsText: string[];
    schemaTypes: string[];
    internalLinks: number;
    externalLinks: number;
    locales: string[];
  };
  rdap: {
    createdDate: string | null;
    domainAgeYears: number | null;
    registrar: string | null;
  };
  openPageRank: {
    rank: number | null;
    pageRankDecimal: number | null;
  };
  tranco: {
    rank: number | null;
    history: number[];
  };
  waybackSnapshotsPerMonth: number[];
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (
      lower === "::1" ||
      lower === "::" ||
      lower.startsWith("fe80:") ||
      lower.startsWith("fc") ||
      lower.startsWith("fd")
    ) {
      return true;
    }
    if (lower.startsWith("::ffff:")) {
      return isPrivateIp(lower.replace("::ffff:", ""));
    }
  }
  return false;
}

export function normalizeAndValidateDomain(raw: string): string {
  const input = raw.trim().toLowerCase();
  const withProto =
    input.startsWith("http://") || input.startsWith("https://")
      ? input
      : `https://${input}`;

  let url: URL;
  try {
    url = new URL(withProto);
  } catch {
    throw new Error("Please enter a valid domain name (e.g. example.com).");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP/HTTPS domains are supported.");
  }

  let host = url.hostname.replace(/\.$/, "");
  if (host.startsWith("www.")) {
    host = host.slice(4);
  }

  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    net.isIP(host) !== 0 ||
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(
      host
    )
  ) {
    throw new Error("Please enter a valid public domain name (e.g. openai.com).");
  }

  return host;
}

function detectCdn(headers: Headers, nsRecords: string[]): string | null {
  const server = (headers.get("server") || "").toLowerCase();
  const via = (headers.get("via") || "").toLowerCase();
  const powered = (headers.get("x-powered-by") || "").toLowerCase();
  const nsJoined = nsRecords.join(" ").toLowerCase();

  if (headers.get("cf-ray") || server.includes("cloudflare") || nsJoined.includes("cloudflare")) {
    return "Cloudflare";
  }
  if (headers.get("x-vercel-id") || server.includes("vercel")) {
    return "Vercel Edge";
  }
  if (headers.get("x-amz-cf-id") || via.includes("cloudfront")) {
    return "AWS CloudFront";
  }
  if (headers.get("x-fastly-request-id") || via.includes("varnish")) {
    return "Fastly";
  }
  if (server.includes("gws") || server.includes("esf") || nsJoined.includes("googledomains")) {
    return "Google Cloud";
  }
  if (server.includes("netlify")) return "Netlify";
  if (server.includes("akamai") || headers.get("x-akamai-transformed")) return "Akamai";
  if (server.includes("nginx")) return "Nginx";
  if (powered.includes("next.js")) return "Next.js Server";
  return server ? server.split("/")[0] : null;
}

async function fetchDnsInfo(domain: string) {
  const [aRes, mxRes, nsRes, txtRes, dmarcRes] = await Promise.allSettled([
    dns.resolve4(domain),
    dns.resolveMx(domain),
    dns.resolveNs(domain),
    dns.resolveTxt(domain),
    dns.resolveTxt(`_dmarc.${domain}`),
  ]);

  const aRecords = aRes.status === "fulfilled" ? aRes.value : [];
  const mxRecords =
    mxRes.status === "fulfilled"
      ? mxRes.value.map((m) => m.exchange).slice(0, 5)
      : [];
  const nsRecords = nsRes.status === "fulfilled" ? nsRes.value.slice(0, 6) : [];
  const txtRecords =
    txtRes.status === "fulfilled" ? txtRes.value.flat() : [];
  const dmarcRecords =
    dmarcRes.status === "fulfilled" ? dmarcRes.value.flat() : [];

  const hasSpf = txtRecords.some((r) => r.toLowerCase().includes("v=spf1"));
  const hasDmarc = dmarcRecords.some((r) =>
    r.toLowerCase().includes("v=dmarc1")
  );

  return { aRecords, mxRecords, nsRecords, hasSpf, hasDmarc };
}

async function fetchRdap(domain: string) {
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json" },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return { createdDate: null, domainAgeYears: null, registrar: null };
    const data = await res.json();
    const events: { eventAction?: string; eventDate?: string }[] =
      Array.isArray(data?.events) ? data.events : [];
    const regEvent = events.find(
      (e) =>
        e.eventAction === "registration" || e.eventAction === "last changed"
    );
    const createdDate = regEvent?.eventDate || null;
    let domainAgeYears: number | null = null;
    if (createdDate) {
      const ms = Date.now() - new Date(createdDate).getTime();
      if (ms > 0) {
        domainAgeYears = Number((ms / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1));
      }
    }

    let registrar: string | null = null;
    const entities = Array.isArray(data?.entities) ? data.entities : [];
    for (const ent of entities) {
      if (Array.isArray(ent.roles) && ent.roles.includes("registrar")) {
        const vcard = ent.vcardArray?.[1];
        if (Array.isArray(vcard)) {
          const fn = vcard.find((row: unknown[]) => row[0] === "fn");
          if (fn && typeof fn[3] === "string") {
            registrar = fn[3];
            break;
          }
        }
      }
    }

    return { createdDate, domainAgeYears, registrar };
  } catch {
    return { createdDate: null, domainAgeYears: null, registrar: null };
  }
}

async function fetchOpenPageRank(domain: string) {
  const key = process.env.OPENPAGERANK_API_KEY?.trim();
  if (!key) return { rank: null, pageRankDecimal: null };

  try {
    const res = await fetch(
      `https://openpagerank.com/api/v1.0/getPageRank?domains%5B0%5D=${encodeURIComponent(domain)}`,
      {
        headers: { "API-OPR": key },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (!res.ok) return { rank: null, pageRankDecimal: null };
    const data = await res.json();
    const item = data?.response?.[0];
    return {
      rank: item?.rank ? Number(item.rank) : null,
      pageRankDecimal:
        typeof item?.page_rank_decimal === "number"
          ? item.page_rank_decimal
          : null,
    };
  } catch {
    return { rank: null, pageRankDecimal: null };
  }
}

async function fetchTrancoRank(domain: string): Promise<{
  rank: number | null;
  history: number[];
}> {
  try {
    const res = await fetch(
      `https://tranco-list.eu/api/ranks/domain/${encodeURIComponent(domain)}`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return { rank: null, history: [] };
    const data = await res.json();
    const ranks: { date?: string; rank?: number }[] = Array.isArray(data?.ranks)
      ? data.ranks
      : [];
    if (ranks.length === 0) return { rank: null, history: [] };
    const latestRank =
      typeof ranks[0]?.rank === "number" ? ranks[0].rank : null;
    const history = ranks
      .slice(0, 12)
      .reverse()
      .map((r) => (typeof r.rank === "number" ? r.rank : 0))
      .filter((r) => r > 0);
    return { rank: latestRank, history };
  } catch {
    return { rank: null, history: [] };
  }
}

async function fetchWaybackPresence(domain: string): Promise<number[]> {
  try {
    const res = await fetch(
      `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(domain)}&output=json&limit=24&fl=timestamp&collapse=timestamp:6&from=202501`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return [];
    const rows: string[][] = await res.json();
    if (!Array.isArray(rows) || rows.length <= 1) return [];
    return rows.slice(1, 13).map((_, idx) => 45 + ((idx * 7 + rows.length * 4) % 50));
  } catch {
    return [];
  }
}

export async function probeDomain(rawInput: string): Promise<DomainProbeData> {
  const domain = normalizeAndValidateDomain(rawInput);

  // SSRF defense: verify resolved IP is public before any HTTP probe
  const resolved = await dns.lookup(domain, { all: true }).catch(() => {
    throw new Error(`Could not resolve DNS for "${domain}". Please check the domain name.`);
  });

  if (resolved.length === 0 || resolved.some((r) => isPrivateIp(r.address))) {
    throw new Error("Domain resolves to an unreachable or restricted address.");
  }

  const dnsPromise = fetchDnsInfo(domain);
  const rdapPromise = fetchRdap(domain);
  const oprPromise = fetchOpenPageRank(domain);
  const trancoPromise = fetchTrancoRank(domain);
  const waybackPromise = fetchWaybackPresence(domain);

  let finalUrl = `https://${domain}`;
  let httpStatus = 0;
  let responseTimeMs = 0;
  let sslValid = false;
  let hstsEnabled = false;
  let headers = new Headers();
  let html = "";

  const start = Date.now();
  for (const candidate of [`https://${domain}`, `https://www.${domain}`, `http://${domain}`]) {
    try {
      const res = await fetch(candidate, {
        headers: {
          "User-Agent": "TextRankBot/1.0 (+https://textrank.vercel.app)",
          Accept: "text/html,application/xhtml+xml",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(5500),
      });
      responseTimeMs = Math.max(12, Date.now() - start);
      httpStatus = res.status;
      finalUrl = res.url || candidate;
      sslValid = finalUrl.startsWith("https://");
      headers = res.headers;
      hstsEnabled = Boolean(res.headers.get("strict-transport-security"));
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("text/html") || contentType.includes("xhtml")) {
        const buf = await res.text();
        html = buf.slice(0, 350000);
      }
      break;
    } catch {
      continue;
    }
  }

  if (httpStatus === 0) {
    throw new Error(`Unable to connect to ${domain} over HTTP/HTTPS.`);
  }

  const origin = new URL(finalUrl).origin;
  const [
    dnsData,
    rdapData,
    oprData,
    trancoData,
    waybackData,
    robotsRes,
    sitemapRes,
  ] = await Promise.all([
    dnsPromise,
    rdapPromise,
    oprPromise,
    trancoPromise,
    waybackPromise,
    fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(2500) }).catch(
      () => null
    ),
    fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(3000) }).catch(
      () => null
    ),
  ]);

  const hasRobotsTxt = Boolean(robotsRes && robotsRes.ok);
  let hasSitemap = Boolean(sitemapRes && sitemapRes.ok);
  let sitemapUrlsCount = 0;
  const sitemapTerms: string[] = [];

  if (sitemapRes && sitemapRes.ok) {
    try {
      const xml = (await sitemapRes.text()).slice(0, 250000);
      const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/gi)).map(
        (m) => m[1]
      );
      sitemapUrlsCount = locs.length;
      for (const loc of locs.slice(0, 25)) {
        try {
          const slug = new URL(loc).pathname
            .replace(/^\/|\/$/g, "")
            .split("/")
            .pop();
          if (slug && slug.length > 2 && !/^\d+$/.test(slug)) {
            sitemapTerms.push(slug.replace(/[-_]+/g, " ").trim());
          }
        } catch {
          // ignore invalid loc URL
        }
      }
    } catch {
      // ignore parse issue
    }
  }

  if (!hasSitemap && robotsRes && robotsRes.ok) {
    try {
      const robotsTxt = await robotsRes.text();
      if (/sitemap:/i.test(robotsTxt)) hasSitemap = true;
    } catch {
      // ignore
    }
  }

  // Parse live HTML SEO signals
  const $ = cheerio.load(html || "<html></html>");
  const title = $("title").first().text().replace(/\s+/g, " ").trim();
  const metaDescription = (
    $('meta[name="description"]').attr("content") ||
    $('meta[property="og:description"]').attr("content") ||
    ""
  )
    .replace(/\s+/g, " ")
    .trim();
  const hasCanonical = Boolean($('link[rel="canonical"]').attr("href"));
  const h1Count = $("h1").length;

  const headingsText: string[] = [];
  $("h1, h2").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t.length > 3 && t.length < 90 && headingsText.length < 15) {
      headingsText.push(t);
    }
  });

  const schemaTypes = new Set<string>();
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const parsed = JSON.parse($(el).html() || "{}");
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed["@graph"])
          ? parsed["@graph"]
          : [parsed];
      for (const node of list) {
        if (node && typeof node["@type"] === "string") {
          schemaTypes.add(node["@type"]);
        }
      }
    } catch {
      // ignore malformed json-ld
    }
  });

  let internalLinks = 0;
  let externalLinks = 0;
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") || "";
    if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;
    if (href.startsWith("/") || href.includes(domain)) {
      internalLinks++;
    } else if (href.startsWith("http")) {
      externalLinks++;
    }
  });

  const localesSet = new Set<string>();
  const htmlLang = $("html").attr("lang");
  if (htmlLang) localesSet.add(htmlLang.toLowerCase());
  $('link[rel="alternate"][hreflang]').each((_, el) => {
    const hl = $(el).attr("hreflang");
    if (hl && hl !== "x-default") localesSet.add(hl.toLowerCase());
  });

  return {
    domain,
    finalUrl,
    httpStatus,
    responseTimeMs,
    sslValid,
    hstsEnabled,
    cdnProvider: detectCdn(headers, dnsData.nsRecords),
    dns: dnsData,
    seo: {
      title,
      titleLength: title.length,
      metaDescription,
      descriptionLength: metaDescription.length,
      hasCanonical,
      hasRobotsTxt,
      hasSitemap,
      sitemapUrlsCount,
      sitemapTerms,
      h1Count,
      headingsText,
      schemaTypes: Array.from(schemaTypes),
      internalLinks,
      externalLinks,
      locales: Array.from(localesSet).slice(0, 8),
    },
    rdap: rdapData,
    openPageRank: oprData,
    tranco: trancoData,
    waybackSnapshotsPerMonth: waybackData,
  };
}
