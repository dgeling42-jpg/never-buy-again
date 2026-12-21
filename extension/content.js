/**
 * NeverBuyAgain — Content script.
 * 1. Extracts shop/brand/title metadata on major shopping sites (Taobao, Tmall, JD, Amazon, Shopify, etc.)
 * 2. Matches against the user's 100% local private blocklist & reorder favorites
 * 3. Renders an isolated Shadow DOM banner so the user never forgets a bad purchase again
 */
(function () {
  "use strict";

  if (window.__NEVER_BUY_AGAIN_LOADED__) return;
  window.__NEVER_BUY_AGAIN_LOADED__ = true;

  const matcher = window.NeverBuyAgainMatcher;
  if (!matcher) return;

  const BANNER_HOST_ID = "never-buy-again-shadow-host";
  let dismissedForUrl = null;
  let lastCheckedSignature = "";

  function pickText(selectors) {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el && el.textContent && el.textContent.trim()) {
          return el.textContent.trim().replace(/\s+/g, " ").slice(0, 80);
        }
      } catch (_) {
        // Ignore invalid selector
      }
    }
    return "";
  }

  function extractPageContext() {
    const host = matcher.normalizeHost(location.href);
    let shopName = "";
    let brandName = "";
    let price = "";
    let headingText = "";

    if (host.includes("taobao.com") || host.includes("tmall.com")) {
      shopName = pickText([
        "[class*='shopName']",
        "[class*='ShopHeader'] a",
        ".slogo-shopname",
        ".shop-name-title",
        ".tb-shop-name a",
        "a[data-spm*='shop']"
      ]);
      headingText = pickText(["[class*='mainTitle']", "h1", ".tb-main-title"]);
      price = pickText(["[class*='priceText']", ".tm-price", ".tb-rmb-num"]);
    } else if (host.includes("jd.com")) {
      shopName = pickText([
        ".J-hove-wrap .name a",
        "#crumb-wrap .J-hove-wrap .name a",
        ".popbox-inner h3 a",
        ".shop-name a"
      ]);
      headingText = pickText([".sku-name", "h1"]);
      price = pickText([".p-price .price", ".price"]);
    } else if (host.includes("amazon.")) {
      brandName = pickText(["#bylineInfo", "a#bylineInfo"])
        .replace(/^Visit the\s+/i, "")
        .replace(/\s+Store$/i, "")
        .replace(/^Brand:\s*/i, "");
      shopName = pickText(["#sellerProfileTriggerId", "#merchant-info a"]);
      headingText = pickText(["#productTitle", "h1"]);
      price = pickText([".a-price .a-offscreen", "#priceblock_ourprice"]);
    } else {
      const ogSite = document.querySelector('meta[property="og:site_name"]');
      shopName = (ogSite && ogSite.content ? ogSite.content.trim() : "") || host;
      headingText = pickText(["h1", "h2"]);
    }

    return {
      url: location.href,
      host,
      title: (document.title || "").trim().slice(0, 120),
      shopName,
      brandName,
      headingText: (headingText || "").slice(0, 140),
      price: (price || "").slice(0, 32)
    };
  }

  function removeBanner() {
    const existing = document.getElementById(BANNER_HOST_ID);
    if (existing) existing.remove();
  }

  function formatDate(iso) {
    if (!iso) return "";
    return iso.slice(0, 10);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderBanner(matches) {
    removeBanner();
    if (!matches || matches.length === 0) return;

    const top = matches[0];
    const entry = top.entry;
    const isAvoid = entry.verdict === "avoid";
    const reasonLabel =
      top.matchReason === "exact_url"
        ? "同一商品"
        : top.matchReason === "keyword"
        ? `命中品牌/店铺词「${entry.keyword}」`
        : `命中拉黑网站 (${entry.host})`;

    const hostEl = document.createElement("div");
    hostEl.id = BANNER_HOST_ID;
    hostEl.style.cssText =
      "position:fixed;top:14px;right:14px;z-index:2147483647;max-width:390px;width:calc(100vw - 28px);";

    const shadow = hostEl.attachShadow({ mode: "open" });
    const accent = isAvoid ? "#ef4444" : "#10b981";
    const bg = isAvoid ? "#1f1115" : "#0e1f1a";
    const border = isAvoid ? "rgba(239,68,68,0.55)" : "rgba(16,185,129,0.55)";
    const titleText = isAvoid
      ? "⚠️ 个人避雷提醒 · 别再买了！"
      : "💚 个人回购清单 · 这家买过不错";
    const extraCount = matches.length > 1 ? `（另有 ${matches.length - 1} 条匹配记录）` : "";
    const tagsHtml = (entry.tags || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join("");

    shadow.innerHTML = `
      <style>
        .card {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
          background: ${bg};
          color: #f8fafc;
          border: 1.5px solid ${border};
          border-left: 5px solid ${accent};
          border-radius: 14px;
          padding: 14px 16px;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
          animation: slideIn 0.22s ease-out;
          line-height: 1.5;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .title { font-size: 14px; font-weight: 800; color: ${accent}; }
        .close {
          background: transparent; border: none; color: #94a3b8; cursor: pointer;
          font-size: 16px; line-height: 1; padding: 2px 6px; border-radius: 6px;
        }
        .close:hover { background: rgba(255,255,255,0.08); color: #fff; }
        .meta { font-size: 12px; color: #94a3b8; margin-top: 4px; }
        .note {
          margin-top: 8px; padding: 8px 10px; border-radius: 8px;
          background: rgba(255,255,255,0.06); font-size: 13px; color: #f1f5f9;
          word-break: break-word;
        }
        .tags { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px; }
        .tag {
          font-size: 11px; padding: 2px 8px; border-radius: 999px;
          background: rgba(255,255,255,0.09); color: #cbd5e1;
        }
        .foot {
          margin-top: 10px; display: flex; justify-content: space-between; align-items: center;
          font-size: 11px; color: #94a3b8;
        }
        .btn-dismiss {
          background: rgba(255,255,255,0.1); border: none; color: #e2e8f0;
          padding: 4px 10px; border-radius: 7px; font-size: 12px; cursor: pointer;
        }
        .btn-dismiss:hover { background: rgba(255,255,255,0.18); }
      </style>
      <div class="card" role="alert">
        <div class="head">
          <div class="title">${titleText}</div>
          <button class="close" id="nbaClose" title="关闭">✕</button>
        </div>
        <div class="meta">${escapeHtml(reasonLabel)} · 记录于 ${escapeHtml(formatDate(entry.createdAt))} ${escapeHtml(extraCount)}</div>
        ${entry.note ? `<div class="note">“${escapeHtml(entry.note)}”</div>` : ""}
        ${tagsHtml ? `<div class="tags">${tagsHtml}</div>` : ""}
        <div class="foot">
          <span>NeverBuyAgain · 仅你本地可见</span>
          <button class="btn-dismiss" id="nbaSnooze">知道了，收起</button>
        </div>
      </div>
    `;

    const dismiss = () => {
      dismissedForUrl = location.href;
      removeBanner();
    };
    shadow.getElementById("nbaClose").addEventListener("click", dismiss);
    shadow.getElementById("nbaSnooze").addEventListener("click", dismiss);

    document.documentElement.appendChild(hostEl);
  }

  function evaluatePage(force) {
    if (!force && dismissedForUrl === location.href) return;
    const ctx = extractPageContext();
    const sig = `${ctx.url}|${ctx.shopName}|${ctx.brandName}|${ctx.title}`;
    if (!force && sig === lastCheckedSignature) return;
    lastCheckedSignature = sig;

    if (!chrome || !chrome.storage || !chrome.storage.local) return;
    chrome.storage.local.get(["nba_entries"], (res) => {
      const entries = Array.isArray(res.nba_entries) ? res.nba_entries : [];
      const matches = matcher.findMatches(entries, ctx);
      if (matches.length > 0) {
        renderBanner(matches);
      } else {
        removeBanner();
      }
    });
  }

  // Respond to popup asking for current page extracted metadata or triggering immediate refresh
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg) return;
    if (msg.type === "NBA_GET_CONTEXT") {
      sendResponse(extractPageContext());
      return true;
    }
    if (msg.type === "NBA_REFRESH") {
      dismissedForUrl = null;
      evaluatePage(true);
      sendResponse({ ok: true });
      return true;
    }
  });

  // React to live updates from popup/options
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.nba_entries) {
      dismissedForUrl = null;
      evaluatePage(true);
    }
  });

  // Initial check + handle SPA navigation on modern e-commerce pages
  evaluatePage(true);
  setTimeout(() => evaluatePage(false), 1800);
  let lastUrl = location.href;
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      dismissedForUrl = null;
      evaluatePage(true);
    }
  }, 1500);
})();
