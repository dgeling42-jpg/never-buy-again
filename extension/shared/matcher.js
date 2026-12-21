/**
 * NeverBuyAgain — Pure matching, normalization, and validation engine.
 * Works in browser extension content/popup/options scripts AND Node.js unit tests.
 */
(function (root) {
  "use strict";

  const MARKETPLACE_DOMAINS = [
    "taobao.com",
    "tmall.com",
    "jd.com",
    "pinduoduo.com",
    "yangkeduo.com",
    "amazon.com",
    "amazon.co.uk",
    "amazon.co.jp",
    "amazon.de",
    "amazon.ca",
    "amazon.cn",
    "ebay.com",
    "etsy.com",
    "walmart.com",
    "target.com",
    "aliexpress.com",
    "temu.com",
    "shopee.com",
    "shopee.sg",
    "shopee.tw",
    "lazada.com",
    "meituan.com",
    "ele.me",
    "booking.com",
    "airbnb.com",
    "ctrip.com",
    "xiaohongshu.com",
    "douyin.com",
    "bilibili.com",
    "zhipin.com"
  ];

  const TRACKING_PARAMS = new Set([
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "spm", "scm", "ref", "ref_", "tag", "fbclid", "gclid", "mc_cid", "mc_eid",
    "pvid", "abbucket", "ns", "rn", "clickid", "share_from", "from"
  ]);

  const FREE_LIMIT = 30;

  function normalizeHost(urlStr) {
    try {
      const u = new URL(urlStr);
      return u.hostname.toLowerCase().replace(/^www\./, "");
    } catch (_) {
      return "";
    }
  }

  function isMarketplaceHost(host) {
    const clean = (host || "").toLowerCase().replace(/^www\./, "");
    if (!clean) return false;
    return MARKETPLACE_DOMAINS.some((d) => clean === d || clean.endsWith("." + d));
  }

  function normalizeUrl(urlStr) {
    try {
      const u = new URL(urlStr);
      const kept = new URLSearchParams();
      for (const [k, v] of u.searchParams.entries()) {
        if (!TRACKING_PARAMS.has(k.toLowerCase())) {
          kept.append(k, v);
        }
      }
      const host = u.hostname.toLowerCase().replace(/^www\./, "");
      // Keep canonical product identifier for Amazon/Taobao/JD when present
      let pathname = u.pathname.replace(/\/+$/, "") || "/";
      const asinMatch = pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
      if (host.includes("amazon.") && asinMatch) {
        return `https://${host}/dp/${asinMatch[1].toUpperCase()}`;
      }
      if ((host.includes("taobao.com") || host.includes("tmall.com")) && u.searchParams.get("id")) {
        return `https://${host}${pathname}?id=${u.searchParams.get("id")}`;
      }
      const qs = kept.toString();
      return `https://${host}${pathname}${qs ? "?" + qs : ""}`;
    } catch (_) {
      return (urlStr || "").trim();
    }
  }

  function cleanKeyword(text) {
    return (text || "").trim().replace(/\s+/g, " ");
  }

  function createEntry(input) {
    const now = new Date().toISOString();
    const url = input.url || "";
    const host = normalizeHost(url);
    const marketplace = isMarketplaceHost(host);
    const matchDomain =
      typeof input.matchDomain === "boolean" ? input.matchDomain : (!marketplace && Boolean(host));

    return {
      id: input.id || ("nba_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7)),
      verdict: input.verdict === "buy_again" ? "buy_again" : "avoid",
      keyword: cleanKeyword(input.keyword || ""),
      category: cleanKeyword(input.category || "服饰内衣"),
      note: cleanKeyword(input.note || ""),
      tags: Array.isArray(input.tags) ? input.tags.filter(Boolean).slice(0, 6) : [],
      url: normalizeUrl(url),
      host: host,
      pageTitle: cleanKeyword(input.pageTitle || ""),
      price: cleanKeyword(input.price || ""),
      matchDomain: matchDomain,
      createdAt: input.createdAt || now,
      updatedAt: now
    };
  }

  /**
   * Match a list of user entries against the current page context.
   * @param {Array} entries - Saved user entries
   * @param {Object} pageCtx - { url, title, shopName, brandName, headingText }
   * @returns {Array} Matching entries sorted by severity (avoid first) and match specificity
   */
  function findMatches(entries, pageCtx) {
    if (!Array.isArray(entries) || entries.length === 0 || !pageCtx) return [];

    const normUrl = normalizeUrl(pageCtx.url || "");
    const host = normalizeHost(pageCtx.url || "");
    const searchableHaystack = [
      pageCtx.shopName || "",
      pageCtx.brandName || "",
      pageCtx.title || "",
      pageCtx.headingText || ""
    ]
      .join(" | ")
      .toLowerCase();

    const matches = [];
    for (const entry of entries) {
      if (!entry) continue;
      let matchReason = null;
      let priority = 0;

      // 1. Exact normalized product URL match
      if (entry.url && normUrl && entry.url === normUrl) {
        matchReason = "exact_url";
        priority = 3;
      }

      // 2. Shop / Brand keyword match (min 2 chars to avoid noisy 1-char matches)
      if (!matchReason && entry.keyword && entry.keyword.length >= 2) {
        const kwLower = entry.keyword.toLowerCase();
        if (searchableHaystack.includes(kwLower)) {
          matchReason = "keyword";
          priority = 2;
        }
      }

      // 3. Whole-domain match (only when explicitly enabled on non-marketplace sites)
      if (!matchReason && entry.matchDomain && entry.host && host) {
        if (host === entry.host || host.endsWith("." + entry.host)) {
          matchReason = "domain";
          priority = 1;
        }
      }

      if (matchReason) {
        matches.push({ entry, matchReason, priority });
      }
    }

    matches.sort((a, b) => {
      // Avoid warnings always take precedence over Buy Again reminders
      if (a.entry.verdict !== b.entry.verdict) {
        return a.entry.verdict === "avoid" ? -1 : 1;
      }
      if (b.priority !== a.priority) return b.priority - a.priority;
      return (b.entry.updatedAt || "").localeCompare(a.entry.updatedAt || "");
    });

    return matches;
  }

  function validateImportPayload(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.entries)) {
      return { ok: false, error: "Invalid backup format: missing entries array." };
    }
    const cleaned = [];
    for (const item of raw.entries) {
      if (!item || typeof item !== "object") continue;
      if (!item.keyword && !item.url && !item.host) continue;
      cleaned.push(createEntry(item));
    }
    return { ok: true, entries: cleaned };
  }

  const api = {
    MARKETPLACE_DOMAINS,
    FREE_LIMIT,
    normalizeHost,
    isMarketplaceHost,
    normalizeUrl,
    cleanKeyword,
    createEntry,
    findMatches,
    validateImportPayload
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.NeverBuyAgainMatcher = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
