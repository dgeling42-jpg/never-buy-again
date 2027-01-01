(function () {
  "use strict";

  const matcher = window.NeverBuyAgainMatcher;
  const AVOID_TAGS = ["质量差/起球", "尺码不准", "色差严重", "退换麻烦", "太咸/难吃", "性价比低"];
  const BUY_TAGS = ["质量超好", "版型舒服", "尺码标准", "性价比高", "物流快", "无限回购"];

  let currentVerdict = "avoid";
  let selectedTags = new Set();
  let pageContext = { url: "", host: "", title: "", shopName: "", brandName: "", headingText: "", price: "" };
  let activeTabId = null;

  const verdictBtns = document.querySelectorAll(".v-btn");
  const keywordInput = document.getElementById("keywordInput");
  const categorySelect = document.getElementById("categorySelect");
  const priceInput = document.getElementById("priceInput");
  const noteInput = document.getElementById("noteInput");
  const quickTagsEl = document.getElementById("quickTags");
  const matchDomainCheck = document.getElementById("matchDomainCheck");
  const matchDomainLabel = document.getElementById("matchDomainLabel");
  const saveBtn = document.getElementById("saveBtn");
  const statsText = document.getElementById("statsText");
  const toastEl = document.getElementById("toast");
  const existingBanner = document.getElementById("existingBanner");
  const proBar = document.getElementById("proBar");
  const proStatusText = document.getElementById("proStatusText");
  const openProBtn = document.getElementById("openProBtn");
  let isProUser = false;

  function renderChips() {
    const list = currentVerdict === "avoid" ? AVOID_TAGS : BUY_TAGS;
    quickTagsEl.innerHTML = "";
    list.forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (selectedTags.has(tag) ? " selected" : "");
      btn.textContent = tag;
      btn.addEventListener("click", () => {
        if (selectedTags.has(tag)) selectedTags.delete(tag);
        else selectedTags.add(tag);
        renderChips();
      });
      quickTagsEl.appendChild(btn);
    });
  }

  function setVerdict(v) {
    currentVerdict = v;
    selectedTags.clear();
    verdictBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.verdict === v);
    });
    saveBtn.className = "save-btn " + v;
    saveBtn.textContent = v === "avoid" ? "加入个人避雷本" : "加入个人回购清单";
    noteInput.placeholder =
      v === "avoid"
        ? "例如：洗两次就起球、肩带易松，别被促销骗了"
        : "例如：穿起来很舒服，记得买 L 码，大促直接冲";
    renderChips();
  }

  verdictBtns.forEach((btn) => {
    btn.addEventListener("click", () => setVerdict(btn.dataset.verdict));
  });

  document.getElementById("openOptions").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });
  if (openProBtn) {
    openProBtn.addEventListener("click", () => {
      chrome.runtime.openOptionsPage();
    });
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    setTimeout(() => {
      if (toastEl.textContent === msg) toastEl.textContent = "";
    }, 2400);
  }

  function refreshStatsAndMatch() {
    chrome.storage.local.get(["nba_entries", "nba_pro"], (res) => {
      const entries = Array.isArray(res.nba_entries) ? res.nba_entries : [];
      const pro = res.nba_pro && res.nba_pro.valid ? res.nba_pro : null;
      isProUser = Boolean(pro);
      const avoidCount = entries.filter((e) => e.verdict === "avoid").length;
      const buyCount = entries.length - avoidCount;
      statsText.textContent = isProUser
        ? `避雷 ${avoidCount} · 回购 ${buyCount} · PRO 无限`
        : `避雷 ${avoidCount} · 回购 ${buyCount} (${entries.length}/${matcher.FREE_LIMIT})`;

      if (proBar && proStatusText && openProBtn) {
        proBar.className = "pro-bar" + (isProUser ? " is-pro" : "");
        proStatusText.textContent = isProUser
          ? `★ PRO 已激活 (${pro.plan || "Pro"})`
          : `免费版上限 ${matcher.FREE_LIMIT} 条 · 本地隐私`;
        openProBtn.textContent = isProUser ? "管理许可" : "激活 / 升级 Pro";
      }

      const matches = matcher.findMatches(entries, pageContext);
      if (matches.length > 0) {
        const top = matches[0].entry;
        existingBanner.className = "existing " + top.verdict;
        existingBanner.textContent =
          (top.verdict === "avoid" ? "⚠️ 当前页面已在避雷本中：" : "💚 当前页面已在回购清单中：") +
          (top.keyword || top.host) +
          (top.note ? ` — “${top.note}”` : "");
      } else {
        existingBanner.className = "existing hidden";
      }
    });
  }

  function hydrateFromActiveTab() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab) return;
      activeTabId = tab.id;
      const fallbackHost = matcher.normalizeHost(tab.url || "");
      pageContext = {
        url: tab.url || "",
        host: fallbackHost,
        title: tab.title || "",
        shopName: "",
        brandName: "",
        headingText: "",
        price: ""
      };

      const applyContext = (ctx) => {
        pageContext = ctx;
        const suggestedKw = ctx.shopName || ctx.brandName || (!matcher.isMarketplaceHost(ctx.host) ? ctx.host : "");
        if (suggestedKw && !keywordInput.value) keywordInput.value = suggestedKw;
        if (ctx.price && !priceInput.value) priceInput.value = ctx.price;

        const isMp = matcher.isMarketplaceHost(ctx.host);
        matchDomainCheck.checked = !isMp && Boolean(ctx.host);
        matchDomainLabel.textContent = ctx.host
          ? isMp
            ? `同时匹配整个 ${ctx.host}（大型平台不建议勾选）`
            : `同时匹配整个独立站域名 (${ctx.host})`
          : "同时匹配整个网站域名";
        refreshStatsAndMatch();
      };

      try {
        chrome.tabs.sendMessage(tab.id, { type: "NBA_GET_CONTEXT" }, (resp) => {
          if (chrome.runtime.lastError || !resp) {
            applyContext(pageContext);
          } else {
            applyContext(resp);
          }
        });
      } catch (_) {
        applyContext(pageContext);
      }
    });
  }

  document.getElementById("entryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const keyword = keywordInput.value.trim();
    const note = noteInput.value.trim();

    if (!keyword && !pageContext.url) {
      showToast("请至少填写店铺/品牌关键词");
      keywordInput.focus();
      return;
    }

    const entry = matcher.createEntry({
      verdict: currentVerdict,
      keyword,
      category: categorySelect.value,
      price: priceInput.value.trim(),
      note,
      tags: Array.from(selectedTags),
      url: pageContext.url,
      pageTitle: pageContext.title,
      matchDomain: matchDomainCheck.checked
    });

    chrome.storage.local.get(["nba_entries", "nba_pro"], (res) => {
      const entries = Array.isArray(res.nba_entries) ? res.nba_entries : [];
      const proActive = Boolean(res.nba_pro && res.nba_pro.valid);
      if (!proActive && entries.length >= matcher.FREE_LIMIT) {
        showToast(`免费版已达 ${matcher.FREE_LIMIT} 条上限，点下方升级 Pro`);
        return;
      }
      entries.unshift(entry);
      chrome.storage.local.set({ nba_entries: entries }, () => {
        showToast("已保存 ✓");
        noteInput.value = "";
        selectedTags.clear();
        renderChips();
        refreshStatsAndMatch();
        if (activeTabId) {
          try {
            chrome.tabs.sendMessage(activeTabId, { type: "NBA_REFRESH" });
          } catch (_) {
            // Ignore non-injectable chrome:// pages
          }
        }
      });
    });
  });

  setVerdict("avoid");
  hydrateFromActiveTab();
})();
