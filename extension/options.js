(function () {
  "use strict";

  const matcher = window.NeverBuyAgainMatcher;
  let allEntries = [];
  let activeFilter = "all";
  let searchQuery = "";

  const listEl = document.getElementById("entriesList");
  const statusBar = document.getElementById("statusBar");

  function setStatus(msg, isError) {
    statusBar.style.color = isError ? "#f87171" : "#34d399";
    statusBar.textContent = msg;
    setTimeout(() => {
      if (statusBar.textContent === msg) statusBar.textContent = "";
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render() {
    const avoidCnt = allEntries.filter((e) => e.verdict === "avoid").length;
    const buyCnt = allEntries.length - avoidCnt;
    document.getElementById("cntAll").textContent = String(allEntries.length);
    document.getElementById("cntAvoid").textContent = String(avoidCnt);
    document.getElementById("cntBuy").textContent = String(buyCnt);

    const q = searchQuery.trim().toLowerCase();
    const filtered = allEntries.filter((e) => {
      if (activeFilter !== "all" && e.verdict !== activeFilter) return false;
      if (!q) return true;
      const hay = [e.keyword, e.note, e.category, e.host, e.pageTitle, ...(e.tags || [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty">还没有匹配的记录。在上方手动添加，或在购物网页点击浏览器右上角插件图标 1 秒记录！</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((e) => {
        const isAvoid = e.verdict === "avoid";
        const tagsHtml = (e.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
        const linkHtml = e.url
          ? `<a href="${escapeHtml(e.url)}" target="_blank" rel="noopener noreferrer">查看原链接 ↗</a>`
          : `<span class="meta">手动记录</span>`;
        return `
          <article class="entry-card ${e.verdict}">
            <div class="entry-head">
              <div class="entry-title">${escapeHtml(e.keyword || e.host || e.pageTitle || "未命名记录")}</div>
              <span class="badge ${e.verdict}">${isAvoid ? "❌ 避雷" : "✅ 回购"}</span>
            </div>
            <div class="meta">${escapeHtml(e.category || "其他")} ${e.price ? "· " + escapeHtml(e.price) : ""} · ${(e.createdAt || "").slice(0, 10)}</div>
            ${e.note ? `<div class="note">${escapeHtml(e.note)}</div>` : ""}
            ${tagsHtml ? `<div class="tags">${tagsHtml}</div>` : ""}
            <div class="entry-foot">
              ${linkHtml}
              <button class="del-btn" data-id="${escapeHtml(e.id)}" type="button">删除</button>
            </div>
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll(".del-btn").forEach((btn) => {
      btn.addEventListener("click", () => deleteEntry(btn.dataset.id));
    });
  }

  function load() {
    chrome.storage.local.get(["nba_entries"], (res) => {
      allEntries = Array.isArray(res.nba_entries) ? res.nba_entries : [];
      render();
    });
  }

  function save(entries, msg) {
    allEntries = entries;
    chrome.storage.local.set({ nba_entries: entries }, () => {
      render();
      if (msg) setStatus(msg, false);
    });
  }

  function deleteEntry(id) {
    save(allEntries.filter((e) => e.id !== id), "已删除该条记录");
  }

  document.getElementById("manualForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const entry = matcher.createEntry({
      verdict: document.getElementById("mVerdict").value,
      keyword: document.getElementById("mKeyword").value,
      category: document.getElementById("mCategory").value,
      note: document.getElementById("mNote").value,
      url: "",
      matchDomain: false
    });
    save([entry, ...allEntries], "已添加到个人避雷/回购本 ✓");
    document.getElementById("mKeyword").value = "";
    document.getElementById("mNote").value = "";
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.dataset.filter;
      render();
    });
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    render();
  });

  document.getElementById("exportBtn").addEventListener("click", () => {
    const payload = {
      app: "NeverBuyAgain",
      version: "1.0.0",
      exportedAt: new Date().toISOString(),
      entries: allEntries
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `neverbuyagain-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("已导出 JSON 备份，可直接发给家人导入共享避雷清单 ✓");
  });

  document.getElementById("importInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const check = matcher.validateImportPayload(parsed);
        if (!check.ok) {
          setStatus(check.error, true);
          return;
        }
        // Merge by id without duplicating existing entries
        const existingIds = new Set(allEntries.map((x) => x.id));
        const merged = [...allEntries];
        let added = 0;
        for (const item of check.entries) {
          if (!existingIds.has(item.id)) {
            merged.push(item);
            added++;
          }
        }
        save(merged, `导入成功：新增 ${added} 条记录 ✓`);
      } catch (_) {
        setStatus("导入失败：请选择有效的 NeverBuyAgain JSON 备份文件", true);
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.nba_entries) {
      allEntries = Array.isArray(changes.nba_entries.newValue) ? changes.nba_entries.newValue : [];
      render();
    }
  });

  load();
})();
