/* ==========================================================================
   ハイラル年代記 (HYRULE CHRONICLE) — Interactive Application Logic
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.ZELDA_DATA;
  if (!DATA) return;

  const BRANCH_MAP = Object.fromEntries(DATA.BRANCHES.map((b) => [b.id, b]));

  const state = {
    activeBranch: "all",
    sortMode: "chronological", // "chronological" | "release"
    searchQuery: "",
    showAllSpoilers: false,
    activeLineage: "all",
    activeGlossaryCat: "すべて",
    modalGameId: null
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- Minimalist Geometric SVG Motifs ---------- */
  function getMotifSvg(motif) {
    const common = 'width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    const icons = {
      sword: `<svg ${common}><path d="M12 2v15"/><path d="M9 5l3-3 3 3"/><path d="M7 15h10"/><path d="M10 17v4h4v-4"/><path d="M8 12l-3 2M16 12l3 2"/></svg>`,
      cap: `<svg ${common}><path d="M4 17c2-7 7-11 14-11-2 4-1 7 2 10H4z"/><circle cx="15" cy="11" r="1.3"/></svg>`,
      foursword: `<svg ${common}><path d="M12 3v18M8 7l4-4 4 4M6 15h12"/><circle cx="6" cy="9" r="1.4"/><circle cx="18" cy="9" r="1.4"/></svg>`,
      ocarina: `<svg ${common}><path d="M5 13c0-4 3.5-7 8.5-7 3.8 0 6.5 2.1 6.5 5 0 3.3-3.4 6-8.2 6H6.5L4 19l1-3.5z"/><circle cx="11" cy="11.5" r="1"/><circle cx="14.5" cy="10.5" r="1"/><circle cx="14" cy="14" r="1"/></svg>`,
      triforce: `<svg ${common}><polygon points="12,3 16,10 8,10"/><polygon points="8,11 12,18 4,18"/><polygon points="16,11 20,18 12,18"/></svg>`,
      egg: `<svg ${common}><path d="M12 3c4.2 0 7 5.2 7 10a7 7 0 0 1-14 0c0-4.8 2.8-10 7-10z"/><path d="M7 12c2-1 4 1 6 0s3-1 5 0"/></svg>`,
      seasons: `<svg ${common}><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/></svg>`,
      painting: `<svg ${common}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 16l3.5-4.5L14 15l2.5-3 2.5 4"/><circle cx="9" cy="8.5" r="1.2"/></svg>`,
      totem: `<svg ${common}><circle cx="12" cy="5.5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="18.5" r="2.2"/><path d="M8 9h8M8 15.5h8"/></svg>`,
      trirod: `<svg ${common}><path d="M6 19L16 9"/><polygon points="16,3 19,8 13,8"/><circle cx="19.5" cy="11.5" r="1.4"/><circle cx="10.5" cy="6.5" r="1.2"/></svg>`,
      shield: `<svg ${common}><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z"/><path d="M12 7v10M8.5 11h7"/></svg>`,
      crest: `<svg ${common}><path d="M3 9l4 2 5-5 5 5 4-2-2 6H5L3 9z"/><polygon points="12,13 15,18 9,18"/></svg>`,
      mask: `<svg ${common}><path d="M12 20c-4.5-2-7-6-7-11l7-3 7 3c0 5-2.5 9-7 11z"/><circle cx="9.2" cy="11" r="1.4"/><circle cx="14.8" cy="11" r="1.4"/><path d="M5 7L3 5M19 7l2-2"/></svg>`,
      mirror: `<svg ${common}><ellipse cx="12" cy="12" rx="6.5" ry="8.5"/><path d="M9 7l6 10M15 8l-5 6"/></svg>`,
      trident: `<svg ${common}><path d="M12 3v18"/><path d="M7 5v5a5 5 0 0 0 10 0V5"/><path d="M5.5 6.5L7 5l1.5 1.5M15.5 6.5L17 5l1.5 1.5"/></svg>`,
      wind: `<svg ${common}><path d="M3 9h12a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 13h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 17h8"/></svg>`,
      hourglass: `<svg ${common}><path d="M6 3h12M6 21h12"/><path d="M7 3v3.5c0 2.5 5 4 5 5.5s-5 3-5 5.5V21"/><path d="M17 3v3.5c0 2.5-5 4-5 5.5s5 3 5 5.5V21"/></svg>`,
      train: `<svg ${common}><rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/><path d="M7 20l2-3M17 20l-2-3"/></svg>`,
      secretstone: `<svg ${common}><path d="M12 3c4.2 0 7 3.4 7 7.6 0 4.8-3.6 9.4-7 10.4-3.4-1-7-5.6-7-10.4C5 6.4 7.8 3 12 3z"/><circle cx="12" cy="10.5" r="2.2"/></svg>`,
      sheikah: `<svg ${common}><path d="M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M12 18v3M8 5l1 2M16 5l-1 2"/></svg>`,
      dragon: `<svg ${common}><path d="M4 17c2-5 5-8 8-8 2.5 0 3.5-2 3.5-4.5 2 1.2 4 3.5 4 6.5 0 4.5-3.5 8-9 8H4z"/><circle cx="15" cy="10.5" r="1"/></svg>`,
      warriors: `<svg ${common}><path d="M5 19L19 5M14 5h5v5"/><path d="M19 19L5 5M10 5H5v5"/></svg>`,
      music: `<svg ${common}><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`,
      film: `<svg ${common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4M17 10h4M3 14h4M17 14h4"/></svg>`
    };
    return icons[motif] || icons.triforce;
  }

  /* ---------- Theme Toggle ---------- */
  function initTheme() {
    const btn = document.getElementById("theme-toggle-btn");
    const moon = document.getElementById("theme-icon-moon");
    const sun = document.getElementById("theme-icon-sun");
    const KEY = "zelda_chronicle_theme_v1";

    function applyTheme(theme) {
      if (theme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        if (moon) moon.setAttribute("hidden", "");
        if (sun) sun.removeAttribute("hidden");
      } else {
        document.documentElement.removeAttribute("data-theme");
        if (moon) moon.removeAttribute("hidden");
        if (sun) sun.setAttribute("hidden", "");
      }
    }

    let saved = null;
    try {
      saved = window.localStorage.getItem(KEY);
    } catch (_) {}
    applyTheme(saved === "dark" ? "dark" : "light");

    if (btn) {
      btn.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const next = isDark ? "light" : "dark";
        applyTheme(next);
        try {
          window.localStorage.setItem(KEY, next);
        } catch (_) {}
      });
    }
  }

  /* ---------- Mobile Nav Drawer ---------- */
  function initMobileNav() {
    const btn = document.getElementById("nav-toggle-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;

    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Section 1: Interactive Timeline Map ---------- */
  function renderLineageToolbar() {
    const toolbar = document.getElementById("lineage-toolbar");
    const caption = document.getElementById("lineage-caption");
    if (!toolbar) return;

    toolbar.innerHTML =
      '<span class="lineage-label">同一主人公ハイライト：</span>' +
      DATA.HERO_LINEAGES.map(
        (item) =>
          `<button type="button" class="chip-btn${state.activeLineage === item.id ? " is-active" : ""}" data-lineage="${esc(item.id)}">${esc(item.label)}</button>`
      ).join("");

    const active = DATA.HERO_LINEAGES.find((x) => x.id === state.activeLineage);
    if (caption && active) {
      caption.textContent = active.desc;
    }

    toolbar.querySelectorAll("[data-lineage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeLineage = btn.getAttribute("data-lineage") || "all";
        renderLineageToolbar();
        renderTimelineMap();
      });
    });
  }

  function renderMapNode(game) {
    const lineageActive = state.activeLineage !== "all";
    const matchesLineage = game.heroGroup === state.activeLineage;
    const classes = ["map-node", `branch-${game.branch}`];
    if (game.isSplitPoint) classes.push("is-split");
    if (lineageActive) {
      classes.push(matchesLineage ? "is-highlighted" : "is-dimmed");
    }

    const extraTag = game.isSplitPoint
      ? "歴史の3分岐点"
      : game.isModernUpdate
        ? game.isModernUpdate
        : game.era;

    return `
      <button type="button" class="${classes.join(" ")}" data-open-game="${esc(game.id)}">
        <span class="map-node-top">
          <span class="map-node-num">${esc(game.code)}</span>
          <span class="map-node-year tabular">${esc(game.releaseYear)}年</span>
        </span>
        <span class="map-node-title">${esc(game.shortTitle)}</span>
        <span class="map-node-sub">${esc(extraTag)}</span>
      </button>
    `;
  }

  function renderTimelineMap() {
    const root = document.getElementById("chronicle-map-root");
    if (!root) return;

    const byBranch = (b) => DATA.GAMES.filter((g) => g.branch === b).sort((a, c) => a.order - c.order);
    const origins = byBranch("origins");
    const defeated = byBranch("defeated");
    const child = byBranch("child");
    const adult = byBranch("adult");
    const wilds = byBranch("wilds");

    root.innerHTML = `
      <div class="map-stage-head">
        <span class="map-stage-tag">UNIFIED HISTORY · BEFORE THE SPLIT</span>
        <h3 class="map-stage-title">創世神話 〜 ハイラル統一史（4作品）</h3>
      </div>

      <div class="trunk-track">
        ${origins.map(renderMapNode).join("")}
      </div>

      <div class="split-connector">
        <span class="split-connector-badge">
          ▼ 『時のオカリナ』最終決戦により歴史が3つの時間軸へ分岐
        </span>
        <svg class="split-svg" viewBox="0 0 900 44" preserveAspectRatio="none" aria-hidden="true">
          <path d="M450 0 V18 M150 18 H750 M150 18 V44 M450 18 V44 M750 18 V44" fill="none" stroke="currentColor" stroke-width="2" opacity="0.32" />
        </svg>
      </div>

      <div class="branches-grid">
        <div class="branch-column branch-col-defeated">
          <div class="branch-col-head">
            <span class="branch-col-kicker">ROUTE A · HERO IS DEFEATED</span>
            <h4 class="branch-col-title">勇者が敗北した世界線</h4>
            <p class="branch-col-note">七賢者の封印戦争を経て、2D名作群・知恵かり・初代へと続く王道の歴史（8作品）。</p>
          </div>
          <div class="branch-node-list">
            <div class="branch-interlude">時代背景：七賢者による「封印戦争」</div>
            ${defeated.map(renderMapNode).join("")}
          </div>
        </div>

        <div class="branch-column branch-col-child">
          <div class="branch-col-head">
            <span class="branch-col-kicker">ROUTE B · CHILD ERA</span>
            <h4 class="branch-col-title">子供時代へ帰還した世界線</h4>
            <p class="branch-col-note">7年前へ戻った勇者が陰謀を阻止。異世界タルミナと影の世界の物語（3作品）。</p>
          </div>
          <div class="branch-node-list">
            <div class="branch-interlude">時代背景：ガノンドロフ捕縛・砂漠の処刑場</div>
            ${child.map(renderMapNode).join("")}
          </div>
        </div>

        <div class="branch-column branch-col-adult">
          <div class="branch-col-head">
            <span class="branch-col-kicker">ROUTE C · ADULT ERA</span>
            <h4 class="branch-col-title">勇者が去った大人時代</h4>
            <p class="branch-col-note">勇者不在で大洪水が発生。海底の旧王国に別れを告げ新生ハイラルへ（3作品）。</p>
          </div>
          <div class="branch-node-list">
            <div class="branch-interlude">時代背景：神々による大洪水と旧ハイラル水没</div>
            ${adult.map(renderMapNode).join("")}
          </div>
        </div>
      </div>

      <div class="horizon-divider">
        <span>はるか悠久の時の果て — 3分岐から独立した新時代軸（任天堂公式ポータル配置）</span>
      </div>

      <div class="wilds-track">
        <div class="map-stage-head" style="text-align: left; margin-bottom: 0;">
          <span class="map-stage-tag" style="color: var(--c-wilds);">SEPARATE EPOCH · ERA OF THE WILDS</span>
          <h3 class="map-stage-title">神話の果て・太古の封印戦争 〜 厄災と天変地異の時代（3作品）</h3>
        </div>
        <div class="wilds-grid">
          ${wilds.map(renderMapNode).join("")}
        </div>
      </div>
    `;

    root.querySelectorAll("[data-open-game]").forEach((el) => {
      el.addEventListener("click", () => {
        openDetailModal(el.getAttribute("data-open-game"));
      });
    });
  }

  /* ---------- Section 2: Chronological Story Cards ---------- */
  function renderBranchTabs() {
    const tabsEl = document.getElementById("branch-tabs");
    if (!tabsEl) return;

    const totalCount = DATA.GAMES.length;
    const allTab = `<button type="button" role="tab" aria-selected="${state.activeBranch === "all"}" class="branch-tab${state.activeBranch === "all" ? " is-active" : ""}" data-branch="all">すべて <span class="tabular">(${totalCount})</span></button>`;

    const branchTabs = DATA.BRANCHES.map((b) => {
      const count = DATA.GAMES.filter((g) => g.branch === b.id).length;
      return `
        <button type="button" role="tab" aria-selected="${state.activeBranch === b.id}" class="branch-tab${state.activeBranch === b.id ? " is-active" : ""}" data-branch="${esc(b.id)}">
          <span class="branch-dot" style="background: var(--c-${esc(b.colorKey)});" aria-hidden="true"></span>
          <span>${esc(b.label)} <span class="tabular">(${count})</span></span>
        </button>
      `;
    }).join("");

    tabsEl.innerHTML = allTab + branchTabs;

    tabsEl.querySelectorAll("[data-branch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeBranch = btn.getAttribute("data-branch") || "all";
        renderBranchTabs();
        renderStoryList();
      });
    });
  }

  function getFilteredGames() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = DATA.GAMES.filter((g) => {
      if (state.activeBranch !== "all" && g.branch !== state.activeBranch) return false;
      if (!q) return true;
      const haystack = [
        g.title,
        g.shortTitle,
        g.enTitle,
        g.era,
        g.hero,
        g.antagonist,
        g.tagline,
        g.summary,
        g.spoilerStory,
        g.connection,
        g.note,
        ...(g.keyCharacters || []),
        ...(g.keyArtifacts || []),
        ...(g.platforms || [])
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    if (state.sortMode === "release") {
      list = list.slice().sort((a, b) => a.releaseYear - b.releaseYear || a.order - b.order);
    } else {
      list = list.slice().sort((a, b) => a.order - b.order);
    }
    return list;
  }

  function renderStoryCard(game) {
    const branch = BRANCH_MAP[game.branch];
    const openAttr = state.showAllSpoilers ? " open" : "";

    return `
      <article class="story-card branch-${esc(game.branch)}" id="game-${esc(game.id)}">
        <div class="story-card-head">
          <div class="story-head-left">
            <div class="story-crest">${getMotifSvg(game.motif)}</div>
            <div>
              <div class="story-meta-row">
                <span class="story-order-tag tabular">NO.${esc(game.code)}</span>
                <span class="story-branch-tag">${esc(branch ? branch.shortLabel : "")}</span>
                <span class="story-era-tag">${esc(game.era)}</span>
                ${game.isModernUpdate ? `<span class="story-update-tag">${esc(game.isModernUpdate)}</span>` : ""}
              </div>
              <h3 class="story-title">${esc(game.title)}</h3>
              <span class="story-en-title">${esc(game.enTitle)}</span>
            </div>
          </div>

          <div class="story-year-box">
            <div class="story-year-num tabular">${esc(game.releaseYear)}年</div>
            <span class="story-year-hw">${esc(game.platforms[0] || "")}</span>
          </div>
        </div>

        <p class="story-tagline">${esc(game.tagline)}</p>

        <div class="story-facts">
          <span><strong>主人公：</strong>${esc(game.hero)}</span>
          <span><strong>主な宿敵：</strong>${esc(game.antagonist)}</span>
        </div>

        <p class="story-body">${esc(game.summary)}</p>

        <details class="story-spoiler-box"${openAttr}>
          <summary class="story-spoiler-summary">
            <span>核心ストーリー・結末と前後作への繋がり（ネタバレあり）</span>
            <span aria-hidden="true">▾</span>
          </summary>
          <div class="story-spoiler-content">
            <p>${esc(game.spoilerStory)}</p>
            <div class="story-connection">
              <strong>時系列の繋がり：</strong>${esc(game.connection)}
            </div>
          </div>
        </details>

        <div class="story-card-foot">
          <div class="story-platforms">
            ${game.platforms.map((p) => `<span class="platform-tag">${esc(p)}</span>`).join("")}
          </div>
          <button type="button" class="btn btn-ghost" data-open-modal="${esc(game.id)}">
            詳細記録・登場人物を見る →
          </button>
        </div>
      </article>
    `;
  }

  function renderStoryList() {
    const listEl = document.getElementById("story-list");
    const descEl = document.getElementById("active-branch-desc");
    const countEl = document.getElementById("story-result-count");
    if (!listEl) return;

    const games = getFilteredGames();
    if (descEl) {
      if (state.activeBranch === "all") {
        descEl.textContent =
          state.sortMode === "chronological"
            ? "公式ヒストリー順（創世神話 → 3つの世界線分岐 → 新時代軸 → 外伝・実写映画）で全作品を一覧表示しています。"
            : "発売年順（1986年『初代』→ 2027年『実写映画』）で並べています。時系列順との違いを見比べてみてください。";
      } else {
        const b = BRANCH_MAP[state.activeBranch];
        descEl.textContent = b ? b.summary : "";
      }
    }
    if (countEl) {
      countEl.textContent = `表示件数：${games.length} / ${DATA.GAMES.length} 作品`;
    }

    if (games.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <p style="margin: 0 0 12px;">条件に一致する作品が見つかりませんでした。</p>
          <button type="button" class="btn btn-secondary" id="reset-filter-btn">検索とフィルタをリセット</button>
        </div>
      `;
      const resetBtn = document.getElementById("reset-filter-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.activeBranch = "all";
          state.searchQuery = "";
          const input = document.getElementById("story-search");
          if (input) input.value = "";
          renderBranchTabs();
          renderStoryList();
        });
      }
      return;
    }

    const showGroupDividers = state.activeBranch === "all" && state.sortMode === "chronological" && !state.searchQuery.trim();
    let lastBranch = null;
    const chunks = [];

    games.forEach((game) => {
      if (showGroupDividers && game.branch !== lastBranch) {
        lastBranch = game.branch;
        const b = BRANCH_MAP[game.branch];
        chunks.push(`
          <div class="story-group-divider">
            <span class="story-group-label">${esc(b.shortLabel)}（${esc(b.countLabel)}）</span>
            <span class="story-group-line" aria-hidden="true"></span>
          </div>
        `);
      }
      chunks.push(renderStoryCard(game));
    });

    listEl.innerHTML = chunks.join("");

    listEl.querySelectorAll("[data-open-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openDetailModal(btn.getAttribute("data-open-modal"));
      });
    });
  }

  function initStoryControls() {
    const searchInput = document.getElementById("story-search");
    const sortChrono = document.getElementById("sort-chronological");
    const sortRelease = document.getElementById("sort-release");
    const spoilerToggle = document.getElementById("spoiler-global-toggle");

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.searchQuery = searchInput.value;
        renderStoryList();
      });
    }

    function setSort(mode) {
      state.sortMode = mode;
      if (sortChrono) sortChrono.classList.toggle("is-active", mode === "chronological");
      if (sortRelease) sortRelease.classList.toggle("is-active", mode === "release");
      renderStoryList();
    }

    if (sortChrono) sortChrono.addEventListener("click", () => setSort("chronological"));
    if (sortRelease) sortRelease.addEventListener("click", () => setSort("release"));

    if (spoilerToggle) {
      spoilerToggle.addEventListener("change", () => {
        state.showAllSpoilers = Boolean(spoilerToggle.checked);
        document.querySelectorAll("#story-list details.story-spoiler-box").forEach((d) => {
          d.open = state.showAllSpoilers;
        });
      });
    }
  }

  /* ---------- Section 3: Play Order Guide ---------- */
  function renderPlayOrders() {
    const grid = document.getElementById("playorder-grid");
    if (!grid) return;

    grid.innerHTML = DATA.PLAY_ORDERS.map(
      (item) => `
        <article class="playorder-card">
          <span class="playorder-badge">${esc(item.badge)}</span>
          <h4>${esc(item.title)}</h4>
          <p class="playorder-sub">${esc(item.subtitle)}</p>
          <div class="playorder-steps">
            ${item.steps
              .map((step, i) => `<span class="playorder-step">${esc(step)}</span>${i < item.steps.length - 1 ? '<span class="playorder-arrow" aria-hidden="true">→</span>' : ""}`)
              .join("")}
          </div>
          <p class="playorder-reason">${esc(item.reason)}</p>
        </article>
      `
    ).join("");
  }

  /* ---------- Section 4: Glossary ---------- */
  function renderGlossary() {
    const filterEl = document.getElementById("glossary-filters");
    const gridEl = document.getElementById("glossary-grid");
    if (!filterEl || !gridEl) return;

    const cats = ["すべて", ...Array.from(new Set(DATA.GLOSSARY.map((g) => g.category)))];
    filterEl.innerHTML = cats
      .map(
        (cat) =>
          `<button type="button" class="chip-btn${state.activeGlossaryCat === cat ? " is-active" : ""}" data-gcat="${esc(cat)}">${esc(cat)}</button>`
      )
      .join("");

    filterEl.querySelectorAll("[data-gcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeGlossaryCat = btn.getAttribute("data-gcat") || "すべて";
        renderGlossary();
      });
    });

    const items =
      state.activeGlossaryCat === "すべて"
        ? DATA.GLOSSARY
        : DATA.GLOSSARY.filter((g) => g.category === state.activeGlossaryCat);

    gridEl.innerHTML = items
      .map(
        (item) => `
          <article class="glossary-card">
            <span class="glossary-cat">${esc(item.category)}</span>
            <h3 class="glossary-term">${esc(item.term)}</h3>
            <span class="glossary-en">${esc(item.reading)}</span>
            <p class="glossary-desc">${esc(item.desc)}</p>
          </article>
        `
      )
      .join("");
  }

  /* ---------- Section 5: Interactive Quiz ---------- */
  function initQuiz() {
    const box = document.getElementById("quiz-container");
    if (!box) return;

    const ROUND_SIZE = 8;
    let pool = [];
    let index = 0;
    let score = 0;
    let answered = false;

    function shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function startRound() {
      pool = shuffle(DATA.QUIZ_QUESTIONS).slice(0, ROUND_SIZE);
      index = 0;
      score = 0;
      answered = false;
      renderQuestion();
    }

    function renderQuestion() {
      const item = pool[index];
      const pct = Math.round(((index + (answered ? 1 : 0)) / ROUND_SIZE) * 100);

      box.innerHTML = `
        <div class="quiz-progress-row">
          <span class="tabular">第 ${index + 1} 問 / 全 ${ROUND_SIZE} 問</span>
          <span class="tabular">現在の正解数：${score}</span>
        </div>
        <div class="quiz-bar"><div class="quiz-bar-fill" style="width: ${pct}%"></div></div>
        <h3 class="quiz-question">${esc(item.q)}</h3>
        <div class="quiz-choices">
          ${item.choices
            .map(
              (choice, idx) =>
                `<button type="button" class="quiz-choice" data-choice="${idx}">${esc(choice)}</button>`
            )
            .join("")}
        </div>
        <div id="quiz-feedback-slot"></div>
      `;

      box.querySelectorAll("[data-choice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const picked = Number(btn.getAttribute("data-choice"));
          const isCorrect = picked === item.answer;
          if (isCorrect) score += 1;

          box.querySelectorAll("[data-choice]").forEach((cBtn) => {
            const cIdx = Number(cBtn.getAttribute("data-choice"));
            cBtn.disabled = true;
            if (cIdx === item.answer) cBtn.classList.add("is-correct");
            else if (cIdx === picked && !isCorrect) cBtn.classList.add("is-wrong");
          });

          const slot = document.getElementById("quiz-feedback-slot");
          if (slot) {
            slot.innerHTML = `
              <div class="quiz-feedback">
                <strong>${isCorrect ? "正解！" : "惜しい！"}</strong>
                ${esc(item.explain)}
              </div>
              <div class="quiz-actions">
                <button type="button" class="btn btn-primary" id="quiz-next-btn">
                  ${index + 1 < ROUND_SIZE ? "次の問題へ →" : "結果と称号を見る →"}
                </button>
              </div>
            `;
            const nextBtn = document.getElementById("quiz-next-btn");
            if (nextBtn) {
              nextBtn.addEventListener("click", () => {
                if (index + 1 < ROUND_SIZE) {
                  index += 1;
                  answered = false;
                  renderQuestion();
                } else {
                  renderResult();
                }
              });
            }
          }
        });
      });
    }

    function renderResult() {
      let rank = "見習いハイラル騎士";
      let msg = "まずは上の時系列マップとストーリー解説を読みながら、3分岐の全体像を辿ってみましょう！";
      if (score === ROUND_SIZE) {
        rank = "黄金の女神に選ばれし大賢者";
        msg = "全問正解！創世神話から3分岐、『知恵のかりもの』『封印戦記』まで完璧に把握するハイラル史の極みです。";
      } else if (score >= 6) {
        rank = "時の賢者";
        msg = "素晴らしい知識量です！複数に枝分かれするハイラル史の要点をしっかり見通せています。";
      } else if (score >= 4) {
        rank = "ハイラル王立史家";
        msg = "着実にハイラル史が身についています。気になる世界線の詳細記録を開いてさらに深掘りしてみてください。";
      }

      box.innerHTML = `
        <div class="quiz-result">
          <span class="section-kicker">TRIAL COMPLETE</span>
          <div class="quiz-score-big tabular">${score} / ${ROUND_SIZE}</div>
          <div class="quiz-rank">称号：${esc(rank)}</div>
          <p style="color: var(--ink-soft); max-width: 540px; margin: 10px auto 24px;">${esc(msg)}</p>
          <button type="button" class="btn btn-primary" id="quiz-retry-btn">もう一度挑戦する（問題シャッフル）</button>
        </div>
      `;

      const retry = document.getElementById("quiz-retry-btn");
      if (retry) retry.addEventListener("click", startRound);
    }

    startRound();
  }

  /* ---------- Detail Modal ---------- */
  function openDetailModal(gameId) {
    const modal = document.getElementById("detail-modal");
    const headEl = document.getElementById("modal-head-content");
    const bodyEl = document.getElementById("modal-body-content");
    const navEl = document.getElementById("modal-nav-foot");
    if (!modal || !headEl || !bodyEl || !navEl) return;

    const ordered = DATA.GAMES.slice().sort((a, b) => a.order - b.order);
    const idx = ordered.findIndex((g) => g.id === gameId);
    if (idx === -1) return;

    const game = ordered[idx];
    const branch = BRANCH_MAP[game.branch];
    const prevGame = idx > 0 ? ordered[idx - 1] : null;
    const nextGame = idx < ordered.length - 1 ? ordered[idx + 1] : null;
    state.modalGameId = game.id;

    headEl.innerHTML = `
      <div class="story-meta-row" style="margin-bottom: 6px;">
        <span class="story-order-tag tabular branch-${esc(game.branch)}" style="background: var(--c-${esc(branch.colorKey)});">NO.${esc(game.code)}</span>
        <span class="story-branch-tag" style="background: var(--c-${esc(branch.colorKey)}-soft); color: var(--c-${esc(branch.colorKey)});">${esc(branch.shortLabel)}</span>
        <span class="story-era-tag">${esc(game.era)}</span>
      </div>
      <h3 class="story-title" id="modal-title">${esc(game.title)}</h3>
      <span class="story-en-title">${esc(game.enTitle)}</span>
    `;

    bodyEl.innerHTML = `
      <p class="story-tagline">${esc(game.tagline)}</p>

      <div class="modal-meta-grid">
        <div class="modal-meta-box">
          <strong>発売日</strong>
          <span class="tabular">${esc(game.releaseLabel)}</span>
        </div>
        <div class="modal-meta-box">
          <strong>対応機種・現行プレイ環境</strong>
          <span>${esc(game.platforms.join(" / "))}</span>
        </div>
        <div class="modal-meta-box">
          <strong>主人公・勇者称号</strong>
          <span>${esc(game.hero)}</span>
        </div>
        <div class="modal-meta-box">
          <strong>主な宿敵・脅威</strong>
          <span>${esc(game.antagonist)}</span>
        </div>
      </div>

      <div class="modal-block">
        <span class="modal-section-label">PROLOGUE & SETTING</span>
        <h4>時代背景とあらすじ</h4>
        <p>${esc(game.summary)}</p>
      </div>

      <div class="modal-block">
        <span class="modal-section-label">FULL CHRONICLE (SPOILER)</span>
        <h4>物語の展開と結末</h4>
        <p>${esc(game.spoilerStory)}</p>
      </div>

      <div class="modal-block">
        <span class="modal-section-label">TIMELINE CONTINUITY</span>
        <h4>前後の作品との歴史的な繋がり</h4>
        <p>${esc(game.connection)}</p>
      </div>

      <div class="modal-meta-grid">
        <div class="modal-meta-box">
          <strong>主な登場人物</strong>
          <div class="modal-pill-list" style="margin-top: 6px;">
            ${(game.keyCharacters || []).map((c) => `<span class="modal-pill">${esc(c)}</span>`).join("")}
          </div>
        </div>
        <div class="modal-meta-box">
          <strong>重要な秘宝・キーワード</strong>
          <div class="modal-pill-list" style="margin-top: 6px;">
            ${(game.keyArtifacts || []).map((a) => `<span class="modal-pill">${esc(a)}</span>`).join("")}
          </div>
        </div>
      </div>

      ${game.note ? `<div class="modal-note"><strong>年代記メモ：</strong>${esc(game.note)}</div>` : ""}
    `;

    navEl.innerHTML = `
      <div>
        ${prevGame ? `<button type="button" class="btn btn-ghost" id="modal-prev-btn">← ${esc(prevGame.code)}. ${esc(prevGame.shortTitle)}</button>` : "<span></span>"}
      </div>
      <div>
        ${nextGame ? `<button type="button" class="btn btn-secondary" id="modal-next-btn">${esc(nextGame.code)}. ${esc(nextGame.shortTitle)} →</button>` : ""}
      </div>
    `;

    const prevBtn = document.getElementById("modal-prev-btn");
    const nextBtn = document.getElementById("modal-next-btn");
    if (prevBtn && prevGame) prevBtn.addEventListener("click", () => openDetailModal(prevGame.id));
    if (nextBtn && nextGame) nextBtn.addEventListener("click", () => openDetailModal(nextGame.id));

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    bodyEl.scrollTop = 0;
  }

  function closeDetailModal() {
    const modal = document.getElementById("detail-modal");
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    state.modalGameId = null;
  }

  function initModalEvents() {
    const modal = document.getElementById("detail-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeDetailModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeDetailModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.modalGameId) {
        closeDetailModal();
      }
    });
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileNav();
    renderLineageToolbar();
    renderTimelineMap();
    renderBranchTabs();
    initStoryControls();
    renderStoryList();
    renderPlayOrders();
    renderGlossary();
    initQuiz();
    initModalEvents();

    if (typeof window.initZeldaVisitorCounter === "function") {
      window.initZeldaVisitorCounter();
    }
  });
})();
