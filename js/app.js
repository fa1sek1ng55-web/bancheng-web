// 伴程 v2.0 · 交互逻辑 + 滚动视差与渐显动画引擎

const STORAGE_KEY = "bancheng_state_v1";
// 如需直连接收表单（如 Formspree / Supabase Edge Function），填入 URL 即可自动 POST 上报
const BETA_FORM_ENDPOINT = "";

function createDefaultState() {
  return {
    selectedRuleIds: ["kids_open", "same_city"],
    likedProfileIds: [],
    savedProfileIds: [],
    verifiedProfileIds: [],
    chatLogs: {},
    userProfile: {
      nickname: "林间客",
      decade: "80 后",
      city: "上海",
      status: "离异无孩"
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultState(),
      ...parsed,
      userProfile: {
        ...createDefaultState().userProfile,
        ...(parsed.userProfile || {})
      }
    };
  } catch {
    return createDefaultState();
  }
}

const state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略存储限制
  }
}

const ui = {
  city: "all",
  decade: "all",
  kids: "all",
  sort: "match",
  onlyFullMatch: false,
  drawerProfileId: null,
  intentTab: "liked",
  verifyProfileId: null,
  verifyStep: 1
};

// DOM 引用
const siteHeaderEl = document.getElementById("siteHeader");
const heroCinemaWrapEl = document.getElementById("heroCinemaWrap");
const rulesGridEl = document.getElementById("rulesGrid");
const selectedCountEl = document.getElementById("selectedCount");
const lockedRulesEl = document.getElementById("lockedRules");
const resultCountEl = document.getElementById("resultCount");
const profilesGridEl = document.getElementById("profilesGrid");
const intentCountEl = document.getElementById("intentCount");

const filterDecadeEl = document.getElementById("filterDecade");
const filterCityEl = document.getElementById("filterCity");
const filterKidsEl = document.getElementById("filterKids");
const filterSortEl = document.getElementById("filterSort");
const filterFullOnlyEl = document.getElementById("filterFullOnly");

const drawerBackdropEl = document.getElementById("drawerBackdrop");
const profileDrawerEl = document.getElementById("profileDrawer");
const drawerHeroImgEl = document.getElementById("drawerHeroImg");
const drawerBodyEl = document.getElementById("drawerBody");
const drawerFooterEl = document.getElementById("drawerFooter");

const intentModalEl = document.getElementById("intentModal");
const intentModalTitleEl = document.getElementById("intentModalTitle");
const intentModalBodyEl = document.getElementById("intentModalBody");

const profileFormModalEl = document.getElementById("profileFormModal");
const feedbackModalEl = document.getElementById("feedbackModal");
const termsModalEl = document.getElementById("termsModal");
const betaModalEl = document.getElementById("betaModal");
const betaModalBodyEl = document.getElementById("betaModalBody");
const toastEl = document.getElementById("toast");

function getOptionById(id) {
  return CORE_OPTIONS.find((item) => item.id === id);
}

function getProfileById(id) {
  return SAMPLE_PROFILES.find((item) => item.id === id);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function updateIntentCount() {
  intentCountEl.textContent = String(state.likedProfileIds.length);
}

// 统一渲染自然人像或苹果风编辑感艺术字卡（零破图、零 404 报错）
function createPortraitMarkup(profile) {
  if (profile.photo) {
    return `
      <img
        src="${profile.photo}"
        alt="${profile.name}，${profile.age} 岁，${profile.city}${profile.job}"
        loading="lazy"
      />
    `;
  }
  const firstChar = escapeHtml(profile.name.slice(0, 1));
  const quoteText = escapeHtml(profile.quote || profile.expectation);
  return `
    <div class="portrait-fallback" style="background:${profile.fallbackBg}">
      <span class="portrait-fallback-char" aria-hidden="true">${firstChar}</span>
      <p class="portrait-fallback-quote">“${quoteText}”</p>
    </div>
  `;
}

// =========================
// Apple 风格滚动渐显与主视觉微缩放
// =========================
function initScrollEffects() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 滚动触发渐显
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 顶部毛玻璃导航加深 + Hero 主视觉滚动平滑缩放
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      siteHeaderEl.classList.toggle("scrolled", y > 16);

      if (!prefersReduced && heroCinemaWrapEl) {
        const progress = Math.min(Math.max(y / 520, 0), 1);
        const scale = 0.96 + progress * 0.055; // 滚动时从 0.96 柔和展开至 1.015
        heroCinemaWrapEl.style.transform = `scale(${scale.toFixed(4)})`;
      }
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// 渲染年代快捷组合
function renderPresets() {
  const container = document.getElementById("decadePresets");
  container.innerHTML = QUICK_PRESETS.map(
    (preset, idx) => `<button type="button" class="preset-dark-btn" data-preset="${idx}">${preset.label}</button>`
  ).join("");

  container.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = QUICK_PRESETS[Number(btn.dataset.preset)];
      if (!preset) return;
      state.selectedRuleIds = [...preset.ids];
      ui.onlyFullMatch = false;
      filterFullOnlyEl.checked = false;
      saveState();
      renderRules();
      renderLockedRulesBar();
      renderProfiles();
      showToast(`已切换组合：${preset.label}`);
      document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// 渲染暗色毛玻璃底线卡片
function renderRules() {
  rulesGridEl.innerHTML = CORE_OPTIONS.map((opt) => {
    const selected = state.selectedRuleIds.includes(opt.id);
    return `
      <button
        type="button"
        class="rule-card ${selected ? "selected" : ""}"
        data-rule-id="${opt.id}"
        aria-pressed="${selected}"
      >
        <span class="rule-card-icon" aria-hidden="true">${ICONS[opt.icon]}</span>
        <span class="rule-card-content">
          <span class="rule-card-title">
            <span>${opt.title}</span>
            <span class="rule-check-indicator" aria-hidden="true">${ICONS.check}</span>
          </span>
          <span class="rule-card-desc">${opt.desc}</span>
        </span>
      </button>
    `;
  }).join("");

  selectedCountEl.textContent = String(state.selectedRuleIds.length);
  rulesGridEl.querySelectorAll("[data-rule-id]").forEach((btn) => {
    btn.addEventListener("click", () => toggleRule(btn.dataset.ruleId));
  });
}

function renderLockedRulesBar() {
  if (state.selectedRuleIds.length === 0) {
    lockedRulesEl.innerHTML = `<span>请先在上方黑色区域选择任意 2 项核心底线</span>`;
    return;
  }
  const label = state.selectedRuleIds.length === 2 ? "当前生效底线：" : "已选 1 项，再选 1 项锁定：";
  const chips = state.selectedRuleIds
    .map((id) => {
      const opt = getOptionById(id);
      if (!opt) return "";
      return `
        <span class="locked-chip">
          <span>${opt.title}</span>
          <button type="button" data-remove-rule="${id}" aria-label="移除 ${opt.title}">${ICONS.x}</button>
        </span>
      `;
    })
    .join("");
  lockedRulesEl.innerHTML = `<span>${label}</span>${chips}`;
  lockedRulesEl.querySelectorAll("[data-remove-rule]").forEach((btn) => {
    btn.addEventListener("click", () => toggleRule(btn.dataset.removeRule));
  });
}

function toggleRule(ruleId) {
  const idx = state.selectedRuleIds.indexOf(ruleId);
  if (idx >= 0) {
    state.selectedRuleIds.splice(idx, 1);
  } else {
    if (state.selectedRuleIds.length >= 2) {
      showToast("最多选择 2 项核心底线，请先点击已选卡片取消一项");
      return;
    }
    state.selectedRuleIds.push(ruleId);
    if (state.selectedRuleIds.length === 2) {
      showToast("已锁定 2 项核心底线，下方推荐已实时重排");
    }
  }
  saveState();
  renderRules();
  renderLockedRulesBar();
  renderProfiles();
}

function getFilteredProfiles() {
  return SAMPLE_PROFILES.map((profile) => {
    const matchedIds = state.selectedRuleIds.filter((id) => profile.traits.includes(id));
    return { ...profile, matchedIds, matchScore: matchedIds.length };
  })
    .filter((p) => (ui.decade === "all" ? true : p.decade === ui.decade))
    .filter((p) => (ui.city === "all" ? true : p.city === ui.city))
    .filter((p) => {
      if (ui.kids === "all") return true;
      return ui.kids === "yes" ? p.hasKids : !p.hasKids;
    })
    .filter((p) => {
      if (ui.onlyFullMatch && state.selectedRuleIds.length === 2) {
        return p.matchScore === 2;
      }
      return true;
    })
    .sort((a, b) => {
      if (ui.sort === "active") return a.activeDaysAgo - b.activeDaysAgo;
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return a.activeDaysAgo - b.activeDaysAgo;
    });
}

function renderProfiles() {
  const list = getFilteredProfiles();
  resultCountEl.textContent = String(list.length);

  if (list.length === 0) {
    profilesGridEl.innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 16px;">当前筛选条件下暂无符合档案，试试放宽年代、城市或「仅看全满足」条件。</p>
        <button type="button" class="btn-secondary-pill" id="btnResetFilters">重置筛选条件</button>
      </div>
    `;
    document.getElementById("btnResetFilters").addEventListener("click", resetFilters);
    return;
  }

  profilesGridEl.innerHTML = list
    .map((profile) => {
      const isLiked = state.likedProfileIds.includes(profile.id);
      const isSaved = state.savedProfileIds.includes(profile.id);
      const isVerified = state.verifiedProfileIds.includes(profile.id);

      let badgeClass = "neutral";
      let badgeText = "待选底线";
      if (state.selectedRuleIds.length === 2) {
        badgeClass = profile.matchScore === 2 ? "full" : "partial";
        badgeText = profile.matchScore === 2 ? "契合 2/2" : `契合 ${profile.matchScore}/2`;
      } else if (state.selectedRuleIds.length === 1) {
        badgeClass = profile.matchScore === 1 ? "full" : "neutral";
        badgeText = profile.matchScore === 1 ? "符合 1/1" : "待进一步了解";
      }

      const tagsHtml =
        state.selectedRuleIds.length > 0
          ? state.selectedRuleIds
              .map((ruleId) => {
                const hit = profile.traits.includes(ruleId);
                const title = getOptionById(ruleId)?.title || ruleId;
                return `<span class="match-tag ${hit ? "hit" : "pending"}">${hit ? ICONS.check : ""}<span>${hit ? title : `待了解：${title}`}</span></span>`;
              })
              .join("")
          : profile.lifestyleTags
              .slice(0, 2)
              .map((t) => `<span class="match-tag pending">${t}</span>`)
              .join("");

      return `
        <article class="profile-card">
          <div class="card-media-wrap" data-open-drawer="${profile.id}" role="button" tabindex="0" aria-label="查看 ${profile.name} 的档案">
            ${createPortraitMarkup(profile)}
            <div class="card-media-scrim" style="z-index:2;" aria-hidden="true"></div>
            ${isVerified ? `<span class="media-verified-tag" style="z-index:3;">${ICONS.shieldCheck}已核验</span>` : ""}
            <span class="media-badge-top ${badgeClass}" style="z-index:3;">${badgeText}</span>
            <span class="media-badge-bottom" style="z-index:3;">
              <span>${profile.city}</span>
              <span>·</span>
              <span>${profile.activeLabel}</span>
            </span>
          </div>

          <div class="card-body">
            <div class="card-title-row">
              <h3 class="card-name" data-open-drawer="${profile.id}">${profile.name} · ${profile.age} 岁</h3>
              <span class="decade-chip">${profile.decade}</span>
            </div>
            <div class="card-status">${profile.job} · ${profile.status}</div>
            <p class="card-bio">${profile.bio}</p>
            <div class="card-tags">${tagsHtml}</div>
          </div>

          <div class="card-footer">
            <button
              type="button"
              class="btn-save-icon ${isSaved ? "saved" : ""}"
              data-toggle-save="${profile.id}"
              aria-label="${isSaved ? "取消收藏" : "收藏档案"}"
            >
              ${ICONS.bookmark}
            </button>
            <button type="button" class="btn-card-detail" data-open-drawer="${profile.id}">查看档案</button>
            <button
              type="button"
              class="btn-card-intent ${isLiked ? "liked" : ""}"
              data-toggle-like="${profile.id}"
            >
              ${isLiked ? (isVerified ? "进入轻聊" : "已表达意向") : "想进一步了解"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  profilesGridEl.querySelectorAll("[data-open-drawer]").forEach((el) => {
    el.addEventListener("click", () => openProfileDrawer(el.dataset.openDrawer));
  });
  profilesGridEl.querySelectorAll("[data-toggle-save]").forEach((btn) => {
    btn.addEventListener("click", () => toggleSave(btn.dataset.toggleSave));
  });
  profilesGridEl.querySelectorAll("[data-toggle-like]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleLike;
      if (state.verifiedProfileIds.includes(id) && state.likedProfileIds.includes(id)) {
        openVerifyFlow(id, 3);
      } else {
        toggleLike(id);
      }
    });
  });
}

function resetFilters() {
  ui.decade = "all";
  ui.city = "all";
  ui.kids = "all";
  ui.sort = "match";
  ui.onlyFullMatch = false;
  filterDecadeEl.value = "all";
  filterCityEl.value = "all";
  filterKidsEl.value = "all";
  filterSortEl.value = "match";
  filterFullOnlyEl.checked = false;
  renderProfiles();
}

function toggleSave(profileId) {
  const profile = getProfileById(profileId);
  if (!profile) return;
  const idx = state.savedProfileIds.indexOf(profileId);
  if (idx >= 0) {
    state.savedProfileIds.splice(idx, 1);
    showToast(`已取消收藏 ${profile.name}`);
  } else {
    state.savedProfileIds.push(profileId);
    showToast(`已收藏 ${profile.name}`);
  }
  saveState();
  renderProfiles();
  if (ui.drawerProfileId === profileId) openProfileDrawer(profileId);
}

function toggleLike(profileId) {
  const profile = getProfileById(profileId);
  if (!profile) return;
  const idx = state.likedProfileIds.indexOf(profileId);
  if (idx >= 0) {
    state.likedProfileIds.splice(idx, 1);
    showToast(`已取消对 ${profile.name} 的意向`);
  } else {
    state.likedProfileIds.push(profileId);
    showToast(`已表达意向，前往右上角「意向中心」可体验核验与轻聊`);
  }
  saveState();
  updateIntentCount();
  renderProfiles();
  if (ui.drawerProfileId === profileId) openProfileDrawer(profileId);
}

// 抽屉详情
function openProfileDrawer(profileId) {
  const profile = getProfileById(profileId);
  if (!profile) return;
  ui.drawerProfileId = profileId;

  const isLiked = state.likedProfileIds.includes(profileId);
  const isSaved = state.savedProfileIds.includes(profileId);
  const isVerified = state.verifiedProfileIds.includes(profileId);

  drawerHeroImgEl.innerHTML = createPortraitMarkup(profile);
  drawerBodyEl.innerHTML = `
    <div class="drawer-name-row">
      <h2 class="drawer-name">${profile.name}</h2>
      <span class="decade-chip">${profile.decade}</span>
      ${isVerified ? `<span class="verified-inline">${ICONS.shieldCheck}已实名核验</span>` : ""}
    </div>
    <div class="drawer-sub">${profile.city} · ${profile.age} 岁 · ${profile.activeLabel}</div>

    <div class="info-table">
      <div class="info-cell"><span>职业</span><strong>${profile.job}</strong></div>
      <div class="info-cell"><span>离异时长</span><strong>${profile.divorceYears}</strong></div>
      <div class="info-cell"><span>子女安排</span><strong>${profile.hasKids ? "有孩" : "无孩"}</strong></div>
      <div class="info-cell"><span>定居规划</span><strong>${profile.livingPlan}</strong></div>
    </div>

    <div class="drawer-block">
      <h4>自我介绍</h4>
      <p>${profile.bio}</p>
    </div>

    <div class="drawer-block">
      <h4>对未来关系的期待</h4>
      <p>${profile.expectation}</p>
    </div>

    <div class="drawer-block">
      <h4>生活状态标签</h4>
      <div class="lifestyle-chips">
        ${profile.lifestyleTags.map((tag) => `<span class="lifestyle-chip">${tag}</span>`).join("")}
      </div>
    </div>

    <div class="drawer-block">
      <h4>对照你的核心底线</h4>
      <div class="card-tags">
        ${state.selectedRuleIds.length > 0
          ? state.selectedRuleIds
              .map((id) => {
                const hit = profile.traits.includes(id);
                const title = getOptionById(id)?.title || id;
                return `<span class="match-tag ${hit ? "hit" : "pending"}">${hit ? ICONS.check : ""}<span>${hit ? `符合：${title}` : `待了解：${title}`}</span></span>`;
              })
              .join("")
          : `<span class="match-tag pending">暂未选择底线</span>`
        }
      </div>
    </div>

    <div class="drawer-privacy-box">
      ${ICONS.lock}
      <span>${isVerified
        ? "你已完成与对方的双向核验，可随时开启安全轻聊。"
        : "初筛阶段无需实名认证；双向有意后，系统再引导完成第三方快捷实名与婚况核验。"
      }</span>
    </div>
  `;

  drawerFooterEl.innerHTML = `
    <button type="button" class="btn-secondary-pill" id="drawerSaveBtn">${isSaved ? "已收藏" : "收藏"}</button>
    <button type="button" class="btn-apple-primary" id="drawerActionBtn">
      ${isVerified && isLiked ? "进入安全轻聊" : isLiked ? "去开启快捷核验" : "想进一步了解"}
    </button>
  `;

  document.getElementById("drawerSaveBtn").addEventListener("click", () => toggleSave(profileId));
  document.getElementById("drawerActionBtn").addEventListener("click", () => {
    if (!isLiked) {
      toggleLike(profileId);
    } else if (isVerified) {
      closeProfileDrawer();
      openVerifyFlow(profileId, 3);
    } else {
      closeProfileDrawer();
      openVerifyFlow(profileId, 1);
    }
  });

  drawerBackdropEl.classList.add("open");
  profileDrawerEl.classList.add("open");
  profileDrawerEl.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeProfileDrawer() {
  ui.drawerProfileId = null;
  drawerBackdropEl.classList.remove("open");
  profileDrawerEl.classList.remove("open");
  profileDrawerEl.setAttribute("aria-hidden", "true");
  syncBodyScroll();
}

// 弹窗控制
function openModal(modal) {
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeModal(modal) {
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  syncBodyScroll();
}

function syncBodyScroll() {
  const anyOpen =
    profileDrawerEl.classList.contains("open") ||
    !intentModalEl.hidden ||
    !profileFormModalEl.hidden ||
    !feedbackModalEl.hidden ||
    !termsModalEl.hidden ||
    !betaModalEl.hidden;
  document.body.classList.toggle("no-scroll", anyOpen);
}

// 意向中心
function openIntentCenter(tab = "liked") {
  ui.verifyProfileId = null;
  ui.intentTab = tab;
  intentModalTitleEl.textContent = "意向中心";
  renderIntentList();
  openModal(intentModalEl);
}

function renderIntentList() {
  const likedCount = state.likedProfileIds.length;
  const savedCount = state.savedProfileIds.length;
  const ids = ui.intentTab === "liked" ? state.likedProfileIds : state.savedProfileIds;
  const profiles = ids.map(getProfileById).filter(Boolean);

  const listHtml =
    profiles.length === 0
      ? `<div class="empty-state" style="padding:36px 18px;box-shadow:none;background:var(--surface-silver);">
          <p style="margin:0;">${ui.intentTab === "liked" ? "还没有表达过意向的朋友，去推荐区点击「想进一步了解」即可。" : "还没有收藏的档案，点击卡片左下角书签即可保存。"}</p>
        </div>`
      : `<div class="intent-list">
          ${profiles
            .map((p) => {
              const verified = state.verifiedProfileIds.includes(p.id);
              const liked = state.likedProfileIds.includes(p.id);
              return `
                <div class="intent-row">
                  <div class="intent-person">
                    ${p.photo
                      ? `<img src="${p.photo}" alt="${p.name}" class="intent-avatar" />`
                      : `<div class="intent-avatar-fallback" style="background:${p.fallbackBg};">${p.name.slice(0, 1)}</div>`
                    }
                    <div>
                      <div class="intent-person-name">
                        <span>${p.name}</span>
                        <span class="decade-chip">${p.decade}</span>
                        ${verified ? `<span class="verified-inline">${ICONS.shieldCheck}已核验</span>` : ""}
                      </div>
                      <div class="intent-person-meta">${p.city} · ${p.age} 岁 · ${p.job}</div>
                    </div>
                  </div>
                  <div class="intent-row-actions">
                    ${ui.intentTab === "liked"
                      ? verified
                        ? `<button type="button" class="btn-trust-sm" data-open-chat="${p.id}">安全轻聊</button>`
                        : `<button type="button" class="btn-trust-sm" data-start-verify="${p.id}">开启快捷核验</button>`
                      : `<button type="button" class="btn-outline-sm" data-view-saved="${p.id}">查看档案</button>
                         ${!liked ? `<button type="button" class="btn-trust-sm" data-like-saved="${p.id}">表达意向</button>` : ""}`
                    }
                    <button type="button" class="btn-outline-sm" data-remove-item="${p.id}">移除</button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>`;

  intentModalBodyEl.innerHTML = `
    <div class="modal-tabs" role="tablist">
      <button type="button" class="tab-btn ${ui.intentTab === "liked" ? "active" : ""}" data-tab="liked">我的意向（${likedCount}）</button>
      <button type="button" class="tab-btn ${ui.intentTab === "saved" ? "active" : ""}" data-tab="saved">已收藏（${savedCount}）</button>
    </div>
    ${listHtml}
  `;

  intentModalBodyEl.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.intentTab = btn.dataset.tab;
      renderIntentList();
    });
  });
  intentModalBodyEl.querySelectorAll("[data-start-verify]").forEach((btn) => {
    btn.addEventListener("click", () => openVerifyFlow(btn.dataset.startVerify, 1));
  });
  intentModalBodyEl.querySelectorAll("[data-open-chat]").forEach((btn) => {
    btn.addEventListener("click", () => openVerifyFlow(btn.dataset.openChat, 3));
  });
  intentModalBodyEl.querySelectorAll("[data-view-saved]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(intentModalEl);
      openProfileDrawer(btn.dataset.viewSaved);
    });
  });
  intentModalBodyEl.querySelectorAll("[data-like-saved]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleLike(btn.dataset.likeSaved);
      renderIntentList();
    });
  });
  intentModalBodyEl.querySelectorAll("[data-remove-item]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.removeItem;
      if (ui.intentTab === "liked") toggleLike(id);
      else toggleSave(id);
      renderIntentList();
    });
  });
}

// 3 步延迟核验与轻聊闭环
function openVerifyFlow(profileId, step = 1) {
  const profile = getProfileById(profileId);
  if (!profile) return;
  ui.verifyProfileId = profileId;
  ui.verifyStep = step;
  intentModalTitleEl.textContent = step === 3 ? `与 ${profile.name} 的安全轻聊` : "双向意向 · 快捷实名核验";
  renderVerifyStep();
  openModal(intentModalEl);
}

function renderVerifyStep() {
  const profile = getProfileById(ui.verifyProfileId);
  if (!profile) return;

  const stepper = `
    <div class="verify-stepper">
      <div class="step-pill ${ui.verifyStep === 1 ? "current" : "done"}">1. 隐私边界确认</div>
      <div class="step-pill ${ui.verifyStep === 2 ? "current" : ui.verifyStep > 2 ? "done" : ""}">2. 快捷核验授权</div>
      <div class="step-pill ${ui.verifyStep === 3 ? "current" : ""}">3. 解锁安全轻聊</div>
    </div>
  `;

  if (ui.verifyStep === 1) {
    intentModalBodyEl.innerHTML = `
      ${stepper}
      <div class="verify-panel">
        <h4>你与 ${profile.name} 已达成双向意向</h4>
        <p>正式沟通前，我们先确认隐私边界。核验仅返回「是否通过」结果，平台不公开也不会泄露原始证件影像。</p>
        <ul class="verify-checklist">
          <li>${ICONS.shieldCheck}<span>仅核验真实身份与当前离异婚况状态</span></li>
          <li>${ICONS.lock}<span>双方互不可见身份证号、手机号与住址</span></li>
          <li>${ICONS.message}<span>随时可暂停对话或拉黑，互不打扰</span></li>
        </ul>
        <label class="consent-row">
          <input type="checkbox" id="verifyConsentCheck" />
          <span>我已知晓上述隐私说明，同意进入快捷核验演示</span>
        </label>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-outline-sm" id="btnBackIntent">返回列表</button>
        <button type="button" class="btn-apple-primary" style="height:36px;font-size:13px;" id="btnGoStep2" disabled>下一步：核验授权</button>
      </div>
    `;
    const check = document.getElementById("verifyConsentCheck");
    const next = document.getElementById("btnGoStep2");
    check.addEventListener("change", () => (next.disabled = !check.checked));
    document.getElementById("btnBackIntent").addEventListener("click", () => openIntentCenter("liked"));
    next.addEventListener("click", () => {
      ui.verifyStep = 2;
      renderVerifyStep();
    });
    return;
  }

  if (ui.verifyStep === 2) {
    intentModalBodyEl.innerHTML = `
      ${stepper}
      <div class="verify-panel">
        <h4>第三方实名与婚况快捷核验（流程演示）</h4>
        <p>正式上线后将接入合规第三方刷脸认证接口。当前在本地点击即可完成模拟核验并点亮「已核验」徽章。</p>
        <div class="form-row-2">
          <div class="form-group" style="margin:0;">
            <label class="form-label">当前账号</label>
            <input type="text" class="form-control" value="${escapeHtml(state.userProfile.nickname)}（${escapeHtml(state.userProfile.decade)}）" readonly />
          </div>
          <div class="form-group" style="margin:0;">
            <label class="form-label">核验项目</label>
            <input type="text" class="form-control" value="实名身份 + 离异婚况" readonly />
          </div>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-outline-sm" id="btnBackStep1">上一步</button>
        <button type="button" class="btn-trust-sm" style="height:36px;padding:0 18px;font-size:13px;" id="btnCompleteVerify">确认完成模拟核验</button>
      </div>
    `;
    document.getElementById("btnBackStep1").addEventListener("click", () => {
      ui.verifyStep = 1;
      renderVerifyStep();
    });
    document.getElementById("btnCompleteVerify").addEventListener("click", () => {
      if (!state.verifiedProfileIds.includes(profile.id)) {
        state.verifiedProfileIds.push(profile.id);
      }
      if (!state.chatLogs[profile.id]) {
        state.chatLogs[profile.id] = [
          { from: "system", text: "双方已完成快捷实名与婚况核验，已开启安全轻聊" },
          { from: "theirs", text: profile.firstReply }
        ];
      }
      saveState();
      renderProfiles();
      ui.verifyStep = 3;
      intentModalTitleEl.textContent = `与 ${profile.name} 的安全轻聊`;
      renderVerifyStep();
      showToast(`已点亮与 ${profile.name} 的已核验徽章`);
    });
    return;
  }

  const messages = state.chatLogs[profile.id] || [
    { from: "system", text: "双方已完成快捷实名与婚况核验，已开启安全轻聊" },
    { from: "theirs", text: profile.firstReply }
  ];

  intentModalBodyEl.innerHTML = `
    ${stepper}
    <div class="chat-box">
      <div class="chat-messages" id="chatMessages">
        ${messages.map((m) => `<div class="chat-bubble ${m.from}">${escapeHtml(m.text)}</div>`).join("")}
      </div>
      <form class="chat-input-bar" id="chatForm">
        <input type="text" id="chatInput" placeholder="发一句真诚自然的问候……" required autocomplete="off" />
        <button type="submit" class="btn-trust-sm" style="height:36px;">发送</button>
      </form>
    </div>
    <div class="form-actions">
      <button type="button" class="btn-outline-sm" id="btnBackListFromChat">返回意向列表</button>
    </div>
  `;

  const chatMessagesEl = document.getElementById("chatMessages");
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  document.getElementById("btnBackListFromChat").addEventListener("click", () => openIntentCenter("liked"));
  document.getElementById("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text) return;
    if (!state.chatLogs[profile.id]) state.chatLogs[profile.id] = [...messages];
    state.chatLogs[profile.id].push({ from: "mine", text });
    saveState();
    input.value = "";
    renderVerifyStep();

    setTimeout(() => {
      if (ui.verifyProfileId !== profile.id || ui.verifyStep !== 3) return;
      const replies = [
        "收到啦，你的表达很真诚。如果方便的话，也可以聊聊各自平时的生活节奏。",
        "听起来我们挺合拍的，不急着赶进度，慢慢了解就好。",
        "能先把最重要的两点底线对齐，确实让沟通轻松很多。"
      ];
      state.chatLogs[profile.id].push({
        from: "theirs",
        text: replies[state.chatLogs[profile.id].length % replies.length]
      });
      saveState();
      renderVerifyStep();
    }, 650);
  });
}

// FAQ 手风琴
function renderFaq() {
  const faqListEl = document.getElementById("faqList");
  faqListEl.innerHTML = FAQ_ITEMS.map(
    (item, idx) => `
      <div class="faq-item ${idx === 0 ? "open" : ""}">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0}">
          <span>${item.question}</span>
          <span class="faq-chevron" aria-hidden="true">
            <svg class="icon" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
          </span>
        </button>
        <div class="faq-panel">
          <div class="faq-panel-inner">
            <p>${item.answer}</p>
          </div>
        </div>
      </div>
    `
  ).join("");

  faqListEl.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const open = item.classList.toggle("open");
      trigger.setAttribute("aria-expanded", String(open));
    });
  });
}

// 首批内测登记弹窗 & 一键复制反馈卡
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 降级到传统方式
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function openBetaModal() {
  const selectedTitles = state.selectedRuleIds
    .map((id) => getOptionById(id)?.title)
    .filter(Boolean);

  const rulesHtml =
    selectedTitles.length > 0
      ? selectedTitles.map((t) => `<span class="match-tag hit">${ICONS.check}<span>${escapeHtml(t)}</span></span>`).join("")
      : `<span class="match-tag pending">暂未选择底线（建议先选 2 项）</span>`;

  betaModalBodyEl.innerHTML = `
    <div class="beta-rules-preview">
      <strong>已带入你当前选中的核心底线</strong>
      ${rulesHtml}
    </div>
    <form id="betaForm">
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label" for="betaDecade">你的年代</label>
          <select id="betaDecade" class="form-control">
            <option value="70 后" ${state.userProfile.decade === "70 后" ? "selected" : ""}>70 后</option>
            <option value="80 后" ${state.userProfile.decade === "80 后" ? "selected" : ""}>80 后</option>
            <option value="90 后" ${state.userProfile.decade === "90 后" ? "selected" : ""}>90 后</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="betaCity">所在城市</label>
          <input type="text" id="betaCity" class="form-control" value="${escapeHtml(state.userProfile.city)}" placeholder="例如：上海 / 杭州 / 成都" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="betaSuggestion">最想补充的底线或建议（选填）</label>
        <textarea id="betaSuggestion" class="form-control" rows="3" placeholder="例如：希望增加是否养宠物、父母养老边界、出差频率等"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label" for="betaContact">称呼与联系方式（选填，方便内测通知）</label>
        <input type="text" id="betaContact" class="form-control" placeholder="微信或邮箱均可，仅用于内测联络" />
      </div>
      <div class="form-actions">
        <button type="button" class="btn-outline-sm" data-beta-cancel>取消</button>
        <button type="submit" class="btn-apple-primary" style="height:36px;font-size:13px;">生成我的内测反馈卡</button>
      </div>
    </form>
  `;

  betaModalBodyEl.querySelector("[data-beta-cancel]").addEventListener("click", () => closeModal(betaModalEl));
  document.getElementById("betaForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const decade = document.getElementById("betaDecade").value;
    const city = document.getElementById("betaCity").value.trim() || "未填写";
    const suggestion = document.getElementById("betaSuggestion").value.trim();
    const contact = document.getElementById("betaContact").value.trim();

    const payload = {
      decade,
      city,
      selectedRules: selectedTitles,
      suggestion,
      contact,
      submittedAt: new Date().toISOString()
    };

    try {
      const prev = JSON.parse(localStorage.getItem("bancheng_beta_submissions") || "[]");
      prev.push(payload);
      localStorage.setItem("bancheng_beta_submissions", JSON.stringify(prev));
    } catch {
      // 忽略存储限制
    }

    let remoteHint = "已保存在当前浏览器。点击下方按钮一键复制，直接发给发起人即可。";
    if (BETA_FORM_ENDPOINT) {
      try {
        const res = await fetch(BETA_FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) remoteHint = "已成功提交至内测登记表，你也可以复制下方摘要留存。";
      } catch {
        remoteHint = "网络提交未完成，已为你生成本地反馈卡，可直接复制发送。";
      }
    }

    const summaryLines = [
      "【伴程 · 首批内测登记】",
      `年代：${decade}`,
      `城市：${city}`,
      `我的两点底线：${selectedTitles.length > 0 ? selectedTitles.join(" + ") : "暂未选择"}`
    ];
    if (suggestion) summaryLines.push(`补充建议：${suggestion}`);
    if (contact) summaryLines.push(`联系方式：${contact}`);
    const summaryText = summaryLines.join("\n");

    betaModalBodyEl.innerHTML = `
      <p style="margin:0 0 8px;font-size:13.5px;color:var(--ink-secondary);">${remoteHint}</p>
      <div class="beta-summary-box" id="betaSummaryBox">${escapeHtml(summaryText)}</div>
      <div class="form-actions">
        <button type="button" class="btn-outline-sm" id="btnBetaBack">重新填写</button>
        <button type="button" class="btn-trust-sm" style="height:36px;padding:0 18px;font-size:13px;" id="btnCopyBeta">一键复制发给发起人</button>
      </div>
    `;

    document.getElementById("btnBetaBack").addEventListener("click", openBetaModal);
    document.getElementById("btnCopyBeta").addEventListener("click", async () => {
      const ok = await copyText(summaryText);
      showToast(ok ? "反馈卡已复制，直接粘贴发送即可" : "请长按或选中文本框手动复制");
    });
    showToast("已生成你的内测反馈卡");
  });

  openModal(betaModalEl);
}

// 事件绑定
function bindEvents() {
  document.getElementById("btnResetRules").addEventListener("click", () => {
    state.selectedRuleIds = [];
    saveState();
    renderRules();
    renderLockedRulesBar();
    renderProfiles();
    showToast("已清空选择，请重新选出 2 项核心底线");
  });

  filterDecadeEl.addEventListener("change", () => {
    ui.decade = filterDecadeEl.value;
    renderProfiles();
  });
  filterCityEl.addEventListener("change", () => {
    ui.city = filterCityEl.value;
    renderProfiles();
  });
  filterKidsEl.addEventListener("change", () => {
    ui.kids = filterKidsEl.value;
    renderProfiles();
  });
  filterSortEl.addEventListener("change", () => {
    ui.sort = filterSortEl.value;
    renderProfiles();
  });
  filterFullOnlyEl.addEventListener("change", () => {
    ui.onlyFullMatch = filterFullOnlyEl.checked;
    renderProfiles();
  });

  document.getElementById("btnOpenIntent").addEventListener("click", () => openIntentCenter("liked"));
  document.getElementById("footerOpenIntent").addEventListener("click", () => openIntentCenter("liked"));

  document.getElementById("btnOpenProfileForm").addEventListener("click", () => {
    document.getElementById("pfNickname").value = state.userProfile.nickname;
    document.getElementById("pfDecade").value = state.userProfile.decade;
    document.getElementById("pfCity").value = state.userProfile.city;
    document.getElementById("pfStatus").value = state.userProfile.status;
    openModal(profileFormModalEl);
  });

  document.getElementById("btnOpenFeedback").addEventListener("click", () => openModal(feedbackModalEl));
  document.getElementById("footerOpenFeedback").addEventListener("click", () => openModal(feedbackModalEl));
  document.getElementById("btnOpenBeta").addEventListener("click", openBetaModal);
  document.getElementById("footerOpenBeta").addEventListener("click", openBetaModal);
  document.getElementById("footerOpenTerms").addEventListener("click", () => openModal(termsModalEl));

  document.getElementById("btnCloseDrawer").addEventListener("click", closeProfileDrawer);
  drawerBackdropEl.addEventListener("click", closeProfileDrawer);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.closeModal);
      if (target) closeModal(target);
    });
  });

  [intentModalEl, profileFormModalEl, feedbackModalEl, termsModalEl, betaModalEl].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (profileDrawerEl.classList.contains("open")) closeProfileDrawer();
    [intentModalEl, profileFormModalEl, feedbackModalEl, termsModalEl, betaModalEl].forEach((modal) => {
      if (!modal.hidden) closeModal(modal);
    });
  });

  document.getElementById("profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.userProfile = {
      nickname: document.getElementById("pfNickname").value.trim() || "林间客",
      decade: document.getElementById("pfDecade").value,
      city: document.getElementById("pfCity").value,
      status: document.getElementById("pfStatus").value
    };
    saveState();
    closeModal(profileFormModalEl);
    showToast("我的档案已保存在当前浏览器");
  });

  document.getElementById("feedbackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("feedbackText").value = "";
    closeModal(feedbackModalEl);
    showToast("感谢建议，已记录用于后续选项迭代");
  });
}

// 启动
renderPresets();
renderRules();
renderLockedRulesBar();
renderProfiles();
renderFaq();
updateIntentCount();
bindEvents();
initScrollEffects();
