// =========================================================
// 内容填写区
// 两页共用同一个脚本，当前页面由 <body data-period=""> 判断。
// 两个时期的作品卡统一沿用作业.html的封面在上、信息在下版式，并以专辑封面（或 backdropImage 指定的裁切图）作为卡片封面区背景。
// title、date、typeText、concept、story、tags、tracks 都可以继续填写。
// tracks 支持 "曲名" 或 { title: "曲名", duration: "3:14" }；张悬时期四张专辑已录入完整曲目与时长。
// tracks 为空时，评分页会自动使用“曲目 01、曲目 02、曲目 03”占位。
// 新增卡片：复制一整组大括号并修改 id；id 必须唯一。
// 两个时期均只收录专辑，不含 EP；页面与统计中也不再设置 EP 栏。
// color 取自对应封面的主色，并为深色背景上的可读性适度提亮：
// zx-01 暖陶棕、zx-02 雾灰绿、zx-03 烟粉、zx-04 香槟灰、ap-01 朱砂橙。
// =========================================================

// 作品数据已抽至 archive-data.js，两页共用同一份资料。
const zhangxuanWorks = window.archiveData.zhangxuanWorks;
const anpuWorks = window.archiveData.anpuWorks;


const period = document.body.dataset.period || "zhangxuan";
const works = period === "anpu" ? anpuWorks : zhangxuanWorks;
const periodLabel = period === "anpu" ? "安溥時期" : "張懸時期";
// 兩個時期共用繁簡開關：預設繁體，可由讀者切換並記住偏好。
let isTraditionalCopy = (() => {
  try { return localStorage.getItem("period-archive-traditional") !== "0"; }
  catch { return true; }
})();
const L = (simplified, traditional) => isTraditionalCopy ? traditional : simplified;
const STORAGE_KEY = `period-archive-favorites-${period}`;
const REVIEW_STORAGE_KEY = `period-archive-reviews-${period}`;
const REVIEW_AUTHOR_KEY = `period-archive-review-author-${period}`;
const CROWN = "♛";

const $ = selector => document.querySelector(selector);
const workGrid = $("#workGrid");
const timelineView = $("#timelineView");
const timeline = $("#timeline");
const ratingsView = $("#ratingsView");
const ratingsList = $("#ratingsList");
const ratingsAverage = $("#ratingsAverage");
const ratingsRated = $("#ratingsRated");
const ratingsTop = $("#ratingsTop");
const searchInput = $("#searchInput");
const filterForm = $("#filterForm");
const filters = $("#filters");
const filterButtons = [...document.querySelectorAll(".filter")];
const resultCount = $("#resultCount");
const favCount = $("#favCount");
const clearFavorites = $("#clearFavorites");
const viewButtons = [...document.querySelectorAll(".view-button")];

const statWorks = $("#statWorks");
const statAlbums = $("#statAlbums");
const statRange = $("#statRange");

const storyDialog = $("#storyDialog");
const closeDialog = $("#closeDialog");
const dialogChapter = $("#dialogChapter");
const dialogTitle = $("#dialogTitle");
const dialogMeta = $("#dialogMeta");
const dialogConcept = $("#dialogConcept");
const dialogReview = $("#dialogReview");
const dialogStory = $("#dialogStory");
const dialogTags = $("#dialogTags");
const dialogTracks = $("#dialogTracks");
const dialogTrackCount = $("#dialogTrackCount");
const dialogPoster = $("#dialogPoster");

const posterDialog = $("#posterDialog");
const closePosterDialog = $("#closePosterDialog");
const posterDialogEyebrow = $("#posterDialogEyebrow");
const posterDialogTitle = $("#posterDialogTitle");
const posterStatus = $("#posterStatus");
const posterPreview = $("#posterPreview");
const downloadPoster = $("#downloadPoster");
const posterWorkSelect = $("#posterWorkSelect");
const homePosterButton = $("#homePosterButton");
const posterStudioHint = $("#posterStudioHint");

const reviewDialog = $("#reviewDialog");
const reviewShell = reviewDialog.querySelector(".review-shell");
const closeReviewDialog = $("#closeReviewDialog");
const reviewBrandEn = $("#reviewBrandEn");
const reviewTopbarMeta = $("#reviewTopbarMeta");
const reviewKicker = $("#reviewKicker");
const reviewTitle = $("#reviewTitle");
const reviewArtist = $("#reviewArtist");
const reviewMeta = $("#reviewMeta");
const reviewByline = $("#reviewByline");
const reviewCoverBox = $("#reviewCoverBox");
const reviewCover = $("#reviewCover");
const reviewScoreDisplay = $("#reviewScoreDisplay");
const reviewAlbumScore = $("#reviewAlbumScore");
const reviewAuthorInput = $("#reviewAuthorInput");
const reviewSaveStatus = $("#reviewSaveStatus");
const reviewSharePosterBtn = $("#reviewSharePosterBtn");
const reviewCopyBtn = $("#reviewCopyBtn");
const reviewSaveBtn = $("#reviewSaveBtn");
const reviewProgress = $("#reviewProgress");
const reviewBestNewToggle = $("#reviewBestNewToggle");
const reviewTrackList = $("#reviewTrackList");
const reviewCommentInput = $("#reviewCommentInput");
const reviewCharCount = $("#reviewCharCount");
const reviewSummaryLine = $("#reviewSummaryLine");
const reviewResetBtn = $("#reviewResetBtn");

const requestedView = new URLSearchParams(window.location.search).get("view");
let currentView = ["grid", "timeline", "ratings"].includes(requestedView) ? requestedView : "grid";
let currentFilter = "all";
let activeWorkId = null;
let reviewWorkId = null;
let reviewPulseTimer = 0;
let reviewMessageTimer = 0;
let pendingReviewAction = null;
let currentPosterBlob = null;
let currentPosterUrl = "";
let currentPosterFileName = "";
let reviewAuthor = loadReviewAuthor();
let favorites = loadFavorites();
let reviews = loadReviews();

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function hexToRgbTriplet(value) {
  let hex = String(value || "").trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = hex.replace(/./g, char => char + char);
  if (!/^[0-9a-f]{6}$/i.test(hex)) return "138,122,106";
  const number = parseInt(hex, 16);
  return `${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}`;
}
function workColorVars(work, prefix = "color", fallback = "#8a7a6a") {
  const color = String((work && work.color) || fallback).trim();
  const colorVar = prefix === "color" ? "--color" : `--${prefix}-color`;
  return `${colorVar}:${escapeHtml(color)};--${prefix}-rgb:${hexToRgbTriplet(color)}`;
}
function hasCjk(value) { return /[\u3400-\u9fff]/.test(String(value || "")); }
function findWork(id) { return works.find(work => work.id === id); }

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter(id => works.some(work => work.id === id)) : []);
  } catch { return new Set(); }
}
function saveFavorites() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites])); }
  catch (error) { console.warn("收藏儲存失敗", error); }
  document.dispatchEvent(new CustomEvent("archive:data-change", { detail: { type: "favorites" } }));
}
function loadReviews() {
  try {
    const saved = JSON.parse(localStorage.getItem(REVIEW_STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}
function saveReviews() {
  try { localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews)); }
  catch (error) { console.warn("評分儲存失敗", error); }
  document.dispatchEvent(new CustomEvent("archive:data-change", { detail: { type: "reviews" } }));
}
function loadReviewAuthor() {
  try { return localStorage.getItem(REVIEW_AUTHOR_KEY) || ""; }
  catch { return ""; }
}
function saveReviewAuthor(value) {
  try { localStorage.setItem(REVIEW_AUTHOR_KEY, value); }
  catch (error) { console.warn("署名儲存失敗", error); }
}

function getTrackItems(work) {
  const list = Array.isArray(work && work.trackList) && work.trackList.length
    ? work.trackList
    : Array.isArray(work && work.tracks) ? work.tracks : [];
  return list.filter(Boolean).map((track, index) => {
    if (track && typeof track === "object") {
      return { title: String(track.title || track.name || `曲目 ${String(index + 1).padStart(2, "0")}`), duration: String(track.duration || "") };
    }
    return { title: String(track), duration: "" };
  });
}
function getRatingTracks(work) {
  const list = getTrackItems(work).map(track => track.title);
  return list.length ? list : ["曲目 01", "曲目 02", "曲目 03"];
}
function normalizeReview(work, stored) {
  const tracks = getRatingTracks(work).map((_, index) => {
    const value = stored && Array.isArray(stored.tracks) ? Number(stored.tracks[index]) : 0;
    return Number.isFinite(value) && value > 0 ? Math.min(10, Math.round(value * 10) / 10) : 0;
  });
  return {
    tracks,
    comment: stored && typeof stored.comment === "string" ? stored.comment : "",
    bestNew: Boolean(stored && stored.bestNew),
    updatedAt: Number(stored && stored.updatedAt) || 0
  };
}
function ensureReview(work) {
  const review = normalizeReview(work, reviews[work.id]);
  reviews[work.id] = review;
  return review;
}
function peekReview(work) {
  return reviews[work.id] ? normalizeReview(work, reviews[work.id]) : null;
}
function getReviewScore(review) {
  if (!review || !Array.isArray(review.tracks)) return null;
  const rated = review.tracks.filter(value => value > 0);
  return rated.length ? Math.round((rated.reduce((sum, value) => sum + value, 0) / rated.length) * 10) / 10 : null;
}
function getRatedTrackCount(review) {
  return review && Array.isArray(review.tracks) ? review.tracks.filter(value => value > 0).length : 0;
}
function formatScoreValue(score) {
  if (score === null || typeof score === "undefined") return "0.0";
  return score === 10 ? "10" : score.toFixed(1);
}
function formatReviewTime(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const pad = value => String(value).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function updateStats() {
  const years = works.map(work => parseInt(work.date, 10)).filter(Number.isFinite);
  if (statWorks) statWorks.textContent = String(works.length).padStart(2, "0");
  if (statAlbums) statAlbums.textContent = String(works.filter(work => work.type === "album").length).padStart(2, "0");
  if (statRange) {
    if (!years.length) statRange.textContent = "—";
    else {
      const min = Math.min(...years), max = Math.max(...years);
      statRange.textContent = min === max ? String(min) : `${min}-${max}`;
    }
  }
}

function getFilteredWorks() {
  const keyword = searchInput.value.trim().toLowerCase();
  return works.filter(work => {
    if (currentFilter === "favorites" && !favorites.has(work.id)) return false;
    if (!keyword) return true;
    const trackKeywords = getTrackItems(work).map(track => track.title).join(" ");
    return [work.title, work.date, work.typeText, work.concept, trackKeywords, ...(work.tags || [])].join(" ").toLowerCase().includes(keyword);
  });
}

function renderMusicLink(work) {
  const url = String(work && work.neteaseUrl || "").trim();
  if (!url) return "";
  const label = L("网易云音乐", "網易雲音樂");
  const aria = L(`在网易云音乐打开《${work.title || "专辑"}》`, `在網易雲音樂打開《${work.title || "專輯"}》`);
  return `<a class="music-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(aria)}">${label} <span aria-hidden="true">↗</span></a>`;
}

function renderWorkCard(work) {
  const review = peekReview(work);
  const score = getReviewScore(review);
  const bestNew = Boolean(review && review.bestNew && score !== null);
  const collected = favorites.has(work.id);
  const chapter = escapeHtml(work.chapter || "01");
  const coverSrc = String(work.backdropImage || work.image || "").trim();
  const hasImage = Boolean(coverSrc);
  const coverAlt = work.title
    ? `${work.title} ${L("专辑封面", "專輯封面")}`
    : (period === "anpu" ? "安溥時期專輯封面" : L("专辑封面", "專輯封面"));
  const coverTitle = work.title ? `<strong>${escapeHtml(work.title)}</strong>` : "";
  const coverClass = [hasImage ? "has-image" : "", !hasImage && !work.title ? "is-empty" : ""].filter(Boolean).join(" ");
  const date = work.date ? `<time datetime="${escapeHtml(work.date)}">${escapeHtml(work.date)}</time>` : `<span class="skeleton meta-line" aria-label="${L("日期待填写", "日期待填寫")}"></span>`;
  const type = work.typeText ? `<span class="type">${escapeHtml(work.typeText)}</span>` : `<span class="skeleton type-line" aria-label="${L("类别待填写", "類別待填寫")}"></span>`;
  const title = work.title ? `<h3 class="card-title">${escapeHtml(work.title)}</h3>` : `<h3 class="skeleton title-line" aria-label="${L("标题待填写", "標題待填寫")}"></h3>`;
  const concept = work.concept ? `<p class="concept">${escapeHtml(work.concept)}</p>` : `<p class="skeleton text-line" aria-label="${L("简介待填写", "簡介待填寫")}"></p>`;
  const tags = Array.isArray(work.tags) && work.tags.length ? work.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join("") : `<span class="skeleton tag-sk"></span><span class="skeleton tag-sk"></span><span class="skeleton tag-sk"></span>`;
  const scoreBadge = score !== null ? `<span class="card-score ${bestNew ? "is-best-new" : ""}" aria-label="${L("我的评分", "我的評分")} ${formatScoreValue(score)} 分">${bestNew ? CROWN + " " : ""}${formatScoreValue(score)}</span>` : "";
  return `
    <article class="card${period === "anpu" ? " anpu-classic" : ""}" style="${workColorVars(work, "color")}">
      <div class="cover ${coverClass}">
        ${hasImage ? `<img class="cover-photo" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(coverAlt)}" decoding="async">` : ""}
        <small>CHAPTER ${chapter}</small>
        ${coverTitle}
        ${scoreBadge}
      </div>
      <div class="body">
        <div class="meta">${date}${type}</div>
        ${title}${concept}
        <div class="tags">${tags}</div>
        <div class="actions">
          <button class="story-btn" type="button" data-action="story" data-id="${escapeHtml(work.id)}">背景故事</button>
          <button class="rate-button ${score !== null ? "has-score" : ""}" type="button" data-action="rate" data-id="${escapeHtml(work.id)}">${score !== null ? L("评分 ", "評分 ") + formatScoreValue(score) : "打分"}</button>
          <button class="fav ${collected ? "active" : ""}" type="button" data-action="favorite" data-id="${escapeHtml(work.id)}">${collected ? "♥ 已收藏" : "♡ 收藏"}</button>
          ${renderMusicLink(work)}
        </div>
      </div>
    </article>`;
}

function renderCards(list) {
  if (!list.length) { workGrid.innerHTML = `<div class="empty">${L("当前条件下没有作品", "目前條件下沒有作品")}</div>`; return; }
  workGrid.innerHTML = list.map(renderWorkCard).join("");
}

function renderTimeline(list) {
  if (!list.length) { timeline.innerHTML = `<li class="timeline-empty">${L("当前条件下没有作品", "目前條件下沒有作品")}</li>`; return; }
  timeline.innerHTML = list.map(work => {
    const review = peekReview(work), score = getReviewScore(review), collected = favorites.has(work.id);
    const image = work.image ? `<img src="${escapeHtml(work.image)}" alt="${escapeHtml(work.title || "")}" loading="lazy">` : "";
    const title = work.title ? `<h3>${escapeHtml(work.title)}</h3>` : `<h3 class="skeleton title-line" aria-label="${L("标题待填写", "標題待填寫")}"></h3>`;
    const concept = work.concept ? `<p>${escapeHtml(work.concept)}</p>` : `<p class="skeleton text-line" aria-label="${L("简介待填写", "簡介待填寫")}"></p>`;
    return `
      <li class="timeline-item" style="${workColorVars(work, "item")}">
        <div class="timeline-thumb">${image}</div>
        <div class="timeline-item-body">
          <div class="timeline-item-meta"><time>${escapeHtml(work.date || "—")}</time><span>${escapeHtml(work.typeText || "—")}</span></div>
          ${title}${concept}
          <div class="timeline-actions">
            <button type="button" data-action="story" data-id="${escapeHtml(work.id)}">背景故事</button>
            <button type="button" data-action="rate" data-id="${escapeHtml(work.id)}">${score !== null ? L("评分 ", "評分 ") + formatScoreValue(score) : "打分"}</button>
            <button class="${collected ? "active" : ""}" type="button" data-action="favorite" data-id="${escapeHtml(work.id)}">${collected ? "♥ 已收藏" : "♡ 收藏"}</button>
            ${renderMusicLink(work)}
          </div>
        </div>
      </li>`;
  }).join("");
}

function getRatingsSummary(list) {
  let total = 0, rated = 0, topScore = null, topWork = null;
  list.forEach(work => {
    const score = getReviewScore(peekReview(work));
    if (score === null) return;
    total += score; rated++;
    if (topScore === null || score > topScore) { topScore = score; topWork = work; }
  });
  return { rated, total: list.length, average: rated ? total / rated : null, topScore, topWork };
}

function renderRatings(list) {
  const summary = getRatingsSummary(list);
  ratingsAverage.textContent = summary.average === null ? "—" : summary.average.toFixed(2);
  ratingsRated.textContent = `${summary.rated} / ${list.length}`;
  ratingsTop.textContent = summary.topScore === null ? "—" : formatScoreValue(summary.topScore);
  ratingsTop.title = summary.topWork && summary.topWork.title ? `《${summary.topWork.title}》` : "";
  if (!list.length) { ratingsList.innerHTML = `<div class="ratings-empty"><strong>${L("当前条件下没有作品", "目前條件下沒有作品")}</strong><p>${L("调整搜索或筛选后再来看看。", "調整搜尋或篩選後再來看看。")}</p></div>`; return; }
  const entries = list.map((work, order) => {
    const review = peekReview(work);
    return { work, review, score: getReviewScore(review), order };
  }).sort((a, b) => {
    if (a.score === null && b.score === null) return a.order - b.order;
    if (a.score === null) return 1;
    if (b.score === null) return -1;
    return b.score - a.score || a.order - b.order;
  });
  ratingsList.innerHTML = entries.map((entry, index) => {
    const { work, review, score } = entry;
    const rated = score !== null, bestNew = Boolean(rated && review.bestNew);
    const cover = work.image ? `<img src="${escapeHtml(work.image)}" alt="" loading="lazy">` : "";
    const title = work.title ? `<h4>${escapeHtml(work.title)}</h4>` : `<h4 class="skeleton title-line" aria-label="${L("标题待填写", "標題待填寫")}"></h4>`;
    const comment = rated ? (review.comment.trim() ? review.comment.trim().replace(/\s+/g, " ") : L("还没有写短评，点击补充。", "還沒有寫短評，點擊補充。")) : L("还没有评分，点击开始打分。", "還沒有評分，點擊開始打分。");
    const scoreMarkup = rated ? `${bestNew ? CROWN + " " : ""}<span>${formatScoreValue(score)}</span>` : `<span>${L("未评", "未評")}</span>`;
    return `
      <article class="rating-row ${bestNew ? "is-best-new" : ""}" style="${workColorVars(work, "item")}" data-rating-id="${escapeHtml(work.id)}" tabindex="0" role="button" aria-label="${rated ? "查看" : L("给", "給")}作品${work.title ? "《" + escapeHtml(work.title) + "》" : ""}${rated ? L("评分", "評分") : "打分"}">
        <span class="rating-rank">${String(index + 1).padStart(2, "0")}</span>
        <div class="rating-cover" style="${workColorVars(work, "item")}">${cover}</div>
        <div class="rating-copy">
          <p class="rating-meta">${escapeHtml(work.date || "—")} · ${escapeHtml(work.typeText || "—")}</p>
          ${title}<p class="rating-comment">${escapeHtml(comment)}</p>
        </div>
        <div class="rating-bar-wrap"><div class="rating-bar"><i style="width:${rated ? score * 10 : 0}%"></i></div><small>${bestNew ? "BEST NEW MUSIC" : rated ? L("你的评分", "你的評分") : L("尚未评分", "尚未評分")}</small></div>
        <span class="rating-score-chip ${bestNew ? "is-best-new" : ""} ${rated ? "" : "is-empty"}">${scoreMarkup}</span>
        <button class="rating-open-btn" type="button">${rated ? "查看" : "打分"}</button>
      </article>`;
  }).join("");
}

function renderAll() {
  const list = getFilteredWorks();
  resultCount.textContent = isTraditionalCopy
    ? `顯示 ${list.length} / ${works.length} 項檔案`
    : `显示 ${list.length} / ${works.length} 项档案`;
  favCount.textContent = String(favorites.size);
  clearFavorites.hidden = favorites.size === 0;
  workGrid.hidden = currentView !== "grid";
  timelineView.hidden = currentView !== "timeline";
  ratingsView.hidden = currentView !== "ratings";
  viewButtons.forEach(button => {
    const active = button.dataset.view === currentView;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (currentView === "grid") renderCards(list);
  else if (currentView === "timeline") renderTimeline(list);
  else renderRatings(list);
  updateStats();
  updatePosterStudio();
  document.dispatchEvent(new CustomEvent("archive:render"));
}

function setView(view, shouldScroll) {
  currentView = ["grid", "timeline", "ratings"].includes(view) ? view : "grid";
  renderAll();
  if (shouldScroll) document.querySelector("#works").scrollIntoView({ behavior: "smooth", block: "start" });
}

function openStory(workId) {
  const work = findWork(workId);
  if (!work) return;
  activeWorkId = work.id;
  const dialogCover = String(work.backdropImage || work.image || "").trim();
  if (dialogCover) {
    storyDialog.style.setProperty("--dialog-cover", `url("${dialogCover.replace(/"/g, '\\"')}")`);
    storyDialog.style.setProperty("--dialog-cover-position", work.coverPosition || "50% 0%");
  } else {
    storyDialog.style.removeProperty("--dialog-cover");
    storyDialog.style.removeProperty("--dialog-cover-position");
  }
  dialogChapter.textContent = work.chapter ? `CHAPTER ${work.chapter}` : "";
  dialogTitle.textContent = work.title || "";
  dialogMeta.textContent = [work.date, work.typeText].filter(Boolean).join(" · ");
  dialogConcept.textContent = work.concept || "";
  dialogStory.textContent = work.story || "";
  const tags = Array.isArray(work.tags) ? work.tags : [];
  const tracks = getTrackItems(work);
  dialogTags.innerHTML = tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join("");
  if (dialogTrackCount) dialogTrackCount.textContent = tracks.length ? `· ${tracks.length} 首` : "";
  dialogTracks.innerHTML = tracks.map((track, index) => `
    <li>
      <span class="dialog-track-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="dialog-track-title">${escapeHtml(track.title)}</span>
      ${track.duration ? `<span class="dialog-track-duration">${escapeHtml(track.duration)}</span>` : ""}
    </li>`).join("");
  updateDialogPosterButton(work);
  if (!storyDialog.open) storyDialog.showModal();
}

function setReviewStatus(message, saved) {
  reviewSaveStatus.textContent = message;
  reviewSaveStatus.classList.toggle("is-saved", Boolean(saved));
}
function updateReviewByline() {
  const name = reviewAuthor.trim();
  reviewByline.textContent = `By ${name || "未署名"}`;
  reviewByline.title = name ? `${L("当前署名：", "當前署名：")}${name}` : L("可在上方填写署名", "可在上方填寫署名");
}
function updateReviewCommentUI() {
  const length = reviewCommentInput.value.length;
  reviewCharCount.textContent = `${length} / 500`;
  reviewCharCount.classList.toggle("is-warning", length > 500);
}
function pulseReviewScore() {
  reviewScoreDisplay.classList.remove("is-pulse");
  void reviewScoreDisplay.offsetWidth;
  reviewScoreDisplay.classList.add("is-pulse");
  window.clearTimeout(reviewPulseTimer);
  reviewPulseTimer = window.setTimeout(() => reviewScoreDisplay.classList.remove("is-pulse"), 420);
}

function renderReviewTrackList() {
  const work = findWork(reviewWorkId);
  if (!work) return;
  const review = ensureReview(work);
  const trackItems = getTrackItems(work);
  const trackList = getRatingTracks(work);
  reviewTrackList.innerHTML = trackList.map((name, index) => {
    const value = review.tracks[index] || 0;
    const high = value >= 8;
    const safeName = escapeHtml(name);
    const trackMeta = [periodLabel, trackItems[index] && trackItems[index].duration].filter(Boolean).join(" · ");
    return `
      <div class="review-track ${value > 0 ? "has-score" : ""} ${high ? "is-high" : ""}" data-track-index="${index}">
        <span class="review-track-number">${String(index + 1).padStart(2, "0")}</span>
        <div class="review-track-info"><p class="review-track-name">${safeName}</p><p class="review-track-artist">${escapeHtml(trackMeta)}</p></div>
        <div class="review-slider-wrap"><input class="review-range" type="range" min="0" max="10" step="0.1" value="${value.toFixed(1)}" style="--fill:${value * 10}%" aria-label="${safeName} ${L("的曲目评分", "的曲目評分")}"></div>
        <input class="review-score-input" type="number" min="0" max="10" step="0.1" inputmode="decimal" value="${value.toFixed(1)}" aria-label="${safeName} ${L("的曲目评分，0 到 10", "的曲目評分，0 到 10")}">
      </div>`;
  }).join("");
}

function updateReviewUI(animate) {
  const work = findWork(reviewWorkId);
  if (!work) return;
  const review = ensureReview(work);
  const trackList = getRatingTracks(work);
  const score = getReviewScore(review);
  const rated = getRatedTrackCount(review);
  reviewAlbumScore.textContent = formatScoreValue(score);
  reviewScoreDisplay.classList.toggle("is-best-new", Boolean(review.bestNew && score !== null));
  reviewBestNewToggle.setAttribute("aria-pressed", String(Boolean(review.bestNew && score !== null)));
  reviewProgress.textContent = `${L("已评", "已評")} ${rated} / ${trackList.length} 首`;
  reviewSaveBtn.disabled = rated === 0;
  reviewSaveBtn.title = rated === 0 ? L("先给至少一首曲目打分", "先給至少一首曲目打分") : L("保存评分", "儲存評分");
  if (rated === 0) {
    reviewSummaryLine.textContent = L("还没有评分，先从一首曲目开始吧。", "還沒有評分，先從一首曲目開始吧。");
  } else {
    let highest = 0, bestTrack = "";
    review.tracks.forEach((value, index) => {
      if (value > highest) { highest = value; bestTrack = trackList[index] || ""; }
    });
    reviewSummaryLine.innerHTML = `${L("作品平均分", "作品平均分")} <strong>${formatScoreValue(score)}</strong> / 10 · ${L("已评", "已評")} ${rated} 首 · ${L("单曲最高", "單曲最高")} <strong>${highest.toFixed(1)}</strong>（${escapeHtml(bestTrack)}）`;
  }
  reviewTopbarMeta.textContent = score === null ? "LOCAL REVIEW" : `ALBUM SCORE ${formatScoreValue(score)}`;
  reviewTrackList.querySelectorAll(".review-track").forEach(row => {
    const index = Number(row.dataset.trackIndex);
    const value = review.tracks[index] || 0;
    row.classList.toggle("has-score", value > 0);
    row.classList.toggle("is-high", value >= 8);
    const range = row.querySelector(".review-range");
    if (range) {
      range.style.setProperty("--fill", `${value * 10}%`);
      if (document.activeElement !== range) range.value = value.toFixed(1);
    }
    const input = row.querySelector(".review-score-input");
    if (input && document.activeElement !== input) input.value = value.toFixed(1);
  });
  if (animate) pulseReviewScore();
}

function openReview(workId) {
  const work = findWork(workId);
  if (!work) return;
  if (storyDialog.open) storyDialog.close();
  reviewWorkId = work.id;
  const review = ensureReview(work);
  const color = work.color || "#8a7a6a";
  reviewDialog.style.setProperty("--review-color", color);
  reviewDialog.style.setProperty("--review-rgb", hexToRgbTriplet(color));
  reviewCoverBox.style.setProperty("--review-color", color);
  // 打分頁背景使用當前專輯封面的模糊版（優先使用內嵌封面資料，避免 file:// 載入限制）
  const coverSource = String(work.image || "").trim();
  const reviewCoverUrl = (coverSource && window.posterCoverData && window.posterCoverData[coverSource]) || coverSource;
  if (reviewCoverUrl) reviewDialog.style.setProperty("--review-cover", `url("${reviewCoverUrl.replace(/"/g, '\\"')}")`);
  else reviewDialog.style.removeProperty("--review-cover");
  reviewKicker.textContent = work.chapter ? `ALBUM · ITEM ${work.chapter}` : "ALBUM";
  reviewTitle.textContent = work.title || "";
  reviewTitle.classList.toggle("is-cjk", hasCjk(work.title));
  reviewArtist.textContent = periodLabel;
  reviewMeta.textContent = [work.date, work.typeText].filter(Boolean).join(" · ") || "—";
  if (work.image) {
    reviewCover.src = work.image;
    reviewCover.alt = work.title ? `《${work.title}》封面` : "";
    reviewCover.hidden = false;
    reviewCoverBox.classList.remove("is-placeholder");
  } else {
    reviewCover.hidden = true;
    reviewCover.removeAttribute("src");
    reviewCover.alt = "";
    reviewCoverBox.classList.add("is-placeholder");
  }
  reviewAuthorInput.value = reviewAuthor;
  reviewCommentInput.value = review.comment || "";
  reviewSharePosterBtn.textContent = L("生成评分海报", "生成評分海報");
  reviewCopyBtn.textContent = L("复制分享文案", "複製分享文案");
  reviewSaveBtn.textContent = L("保存评分", "儲存評分");
  reviewSaveBtn.classList.remove("is-saved");
  renderReviewTrackList();
  updateReviewByline();
  updateReviewCommentUI();
  updateReviewUI(false);
  const savedAtNote = isTraditionalCopy
    ? `上次儲存於 ${formatReviewTime(review.updatedAt)} · 評分會自動儲存在目前瀏覽器。`
    : `上次保存于 ${formatReviewTime(review.updatedAt)} · 评分会自动保存在当前浏览器。`;
  setReviewStatus(review.updatedAt ? savedAtNote : L("评分会自动保存在当前浏览器。", "評分會自動儲存在目前瀏覽器。"), false);
  if (!reviewDialog.open) reviewDialog.showModal();
  reviewShell.scrollTop = 0;
}

function setTrackScore(index, rawValue) {
  const work = findWork(reviewWorkId);
  if (!work) return;
  const review = ensureReview(work);
  if (typeof review.tracks[index] === "undefined") return;
  const numeric = Number(rawValue);
  const value = Number.isFinite(numeric) ? Math.min(10, Math.max(0, Math.round(numeric * 10) / 10)) : 0;
  review.tracks[index] = value;
  review.updatedAt = Date.now();
  saveReviews();
  updateReviewUI(true);
  setReviewStatus(L("评分已自动保存在当前浏览器。", "評分已自動儲存在目前瀏覽器。"), false);
}

function saveCurrentReview(showMessage) {
  const work = findWork(reviewWorkId);
  if (!work) return;
  const review = ensureReview(work);
  if (getRatedTrackCount(review) === 0) {
    setReviewStatus(L("先给至少一首曲目打分，再保存评分。", "先給至少一首曲目打分，再儲存評分。"), false);
    return;
  }
  review.updatedAt = Date.now();
  saveReviews();
  if (showMessage) {
    setReviewStatus(L("评分已保存到当前浏览器。", "評分已儲存至目前瀏覽器。"), true);
    reviewSaveBtn.textContent = L("已保存 ✓", "已儲存 ✓");
    reviewSaveBtn.classList.add("is-saved");
    window.clearTimeout(reviewMessageTimer);
    reviewMessageTimer = window.setTimeout(() => {
      if (reviewDialog.open) {
        reviewSaveBtn.textContent = L("保存评分", "儲存評分");
        reviewSaveBtn.classList.remove("is-saved");
      }
    }, 1600);
  }
  renderAll();
}

function resetCurrentReview() {
  const work = findWork(reviewWorkId);
  if (!work) return;
  if (!window.confirm(L("确定清空这份评分和短评吗？", "確定清空這份評分和短評嗎？"))) return;
  reviews[work.id] = normalizeReview(work, null);
  saveReviews();
  reviewCommentInput.value = "";
  reviewSaveBtn.textContent = L("保存评分", "儲存評分");
  reviewSaveBtn.classList.remove("is-saved");
  renderReviewTrackList();
  updateReviewCommentUI();
  updateReviewUI(true);
  setReviewStatus(L("已清空这份作品的评分。", "已清空這份作品的評分。"), false);
  renderAll();
}

function buildReviewShareText() {
  const work = findWork(reviewWorkId);
  if (!work) return "";
  const review = ensureReview(work);
  const score = getReviewScore(review);
  if (score === null) return "";
  const title = work.title || "未命名作品";
  const lines = [`${L("我给", "我給")}${periodLabel}的《${title}》打了 ${formatScoreValue(score)} / 10${review.bestNew ? " ♛ BEST NEW MUSIC" : ""}`];
  if (review.comment.trim()) lines.push(`${L("短评：", "短評：")}${review.comment.trim().replace(/\s+/g, " ").slice(0, 180)}`);
  return lines.join("\n");
}

function copyPlainText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return new Promise((resolve, reject) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    reviewDialog.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    area.remove();
    ok ? resolve() : reject(new Error("copy failed"));
  });
}

function copyReviewShareText() {
  if (!reviewWorkId) return;
  const text = buildReviewShareText();
  if (!text) { setReviewStatus(L("先给至少一首曲目打分，再复制分享文案。", "先給至少一首曲目打分，再複製分享文案。"), false); return; }
  copyPlainText(text).then(() => {
    setReviewStatus(L("分享文案已复制到剪贴板。", "分享文案已複製到剪貼簿。"), false);
    reviewCopyBtn.textContent = L("已复制 ✓", "已複製 ✓");
    window.setTimeout(() => { if (reviewDialog.open) reviewCopyBtn.textContent = L("复制分享文案", "複製分享文案"); }, 1600);
  }).catch(() => setReviewStatus(L("复制失败，请检查浏览器的剪贴板权限。", "複製失敗，請檢查瀏覽器的剪貼簿權限。"), false));
}

// ========== 海报生成：收藏海报 / 评分海报（沿用作业.html的画布版式） ==========
function posterPeriodPrefix() {
  return period === "anpu" ? "安溥時期" : "張懸時期";
}
function posterBrandEn() {
  return period === "anpu" ? "ANPU" : "ZHANG XUAN";
}
function posterArchiveTitle() {
  return L("张悬与安溥 · 双时期档案", "張懸與安溥 · 雙時期檔案");
}
function getPosterWorkTitle(work) {
  return (work && work.title) || (period === "anpu" ? "安溥時期專輯" : L("未命名专辑", "未命名專輯"));
}

function updatePosterStudio() {
  if (!posterWorkSelect || !homePosterButton || !posterStudioHint) return;
  const available = [...favorites].map(findWork).filter(Boolean);
  const current = posterWorkSelect.value;
  if (!available.length) {
    posterWorkSelect.innerHTML = `<option value="">${L("暂无收藏作品", "暫無收藏作品")}</option>`;
    posterWorkSelect.disabled = true;
    homePosterButton.disabled = true;
    homePosterButton.textContent = L("请先收藏专辑", "請先收藏專輯");
    posterStudioHint.textContent = L("还没有收藏作品，请先在作品卡片中收藏。", "還沒有收藏作品，請先在作品卡片中收藏。");
    return;
  }
  posterWorkSelect.innerHTML = available.map(work => `<option value="${escapeHtml(work.id)}">《${escapeHtml(getPosterWorkTitle(work))}》 · ${escapeHtml(work.date || "—")}</option>`).join("");
  if (available.some(work => work.id === current)) posterWorkSelect.value = current;
  posterWorkSelect.disabled = false;
  homePosterButton.disabled = false;
  homePosterButton.textContent = L("生成海报", "生成海報");
  posterStudioHint.textContent = L(`已收藏 ${available.length} 张专辑，请选择一张生成海报。`, `已收藏 ${available.length} 張專輯，請選擇一張生成海報。`);
}

function loadPosterImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(L("封面加载失败", "封面載入失敗")));
    image.src = window.posterCoverData && window.posterCoverData[src] ? window.posterCoverData[src] : src;
  });
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function wrapCanvasLines(context, value, maxWidth) {
  const closingPunctuation = /[，。！？；：、）》」』”’】…,.!?;:]/;
  const keepTogether = ["張懸", "安溥", "Zhang Xuan", "Anpu", "Groupies"];
  const source = String(value == null ? "" : value).replace(/\r/g, "");
  const paragraphs = source.split(/\n+/).map(paragraph => paragraph.replace(/\s+/g, " ").trim()).filter(Boolean);
  const lines = [];

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const tokens = [];
    let offset = 0;
    while (offset < paragraph.length) {
      const rest = paragraph.slice(offset);
      let phrase = "";
      for (const candidate of keepTogether) {
        if (rest.indexOf(candidate) === 0) { phrase = candidate; break; }
      }
      const asciiWord = phrase ? null : rest.match(/^[A-Za-z0-9]+(?:[&.'’-][A-Za-z0-9]+)*/);
      const character = Array.from(rest)[0];
      const token = phrase || (asciiWord ? asciiWord[0] : character);
      tokens.push(token);
      offset += token.length;
    }

    let line = "";
    tokens.forEach(word => {
      const test = line + word;
      if (line && context.measureText(test).width > maxWidth) {
        if (closingPunctuation.test(word)) {
          line = test;
        } else {
          lines.push({ text: line, paragraphEnd: false });
          line = word;
        }
      } else {
        line = test;
      }
    });
    if (line) lines.push({ text: line, paragraphEnd: false });
    if (lines.length && paragraphIndex < paragraphs.length - 1) lines[lines.length - 1].paragraphEnd = true;
  });
  return lines;
}

function layoutCanvasLines(lines, startY, lineHeight, paragraphGap) {
  const entries = [];
  let cursorY = startY;
  lines.forEach((line, index) => {
    entries.push({ text: line.text, y: cursorY });
    cursorY += lineHeight;
    if (line.paragraphEnd && index < lines.length - 1) cursorY += paragraphGap;
  });
  return entries;
}

function fitCanvasText(context, value, maxWidth, startSize, minSize, fontFamily, weight) {
  let size = startSize;
  while (size > minSize) {
    context.font = `${weight} ${size}px ${fontFamily}`;
    if (context.measureText(value).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function createFavoritePosterBlob(work, coverImage) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const width = 1080;
    const conceptFont = '400 27px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    const displayTitle = getPosterWorkTitle(work);
    const displayMeta = [work.date, work.typeText].filter(Boolean).join(" · ") || L("专辑档案", "專輯檔案");
    const displayConcept = work.concept || L("这张专辑的简介尚未填写。", "這張專輯的簡介尚未填寫。");
    let height = 1440;

    canvas.width = width;
    canvas.height = height;
    context.font = conceptFont;
    const conceptLines = wrapCanvasLines(context, displayConcept, 880);
    const conceptEntries = layoutCanvasLines(conceptLines, 1110, 39, 7);
    const lastConceptBaseline = conceptEntries.length ? conceptEntries[conceptEntries.length - 1].y : 1110;
    const metaY = Math.max(1260, lastConceptBaseline + 86);
    const ruleY = metaY + 40;
    const footerY = ruleY + 50;
    height = Math.max(1440, Math.ceil((footerY + 90) / 20) * 20);
    canvas.height = height;

    const background = context.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, period === "anpu" ? "#1b1a21" : "#181311");
    background.addColorStop(1, period === "anpu" ? "#121218" : "#0d0b0a");
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);

    if (period === "anpu") {
      // 安溥時期收藏卡片：參照張懸打分卡片，用專輯封面模糊版鋪底再壓暗色遮罩
      context.save();
      const coverScale = Math.max(width / coverImage.width, height / coverImage.height) * 1.06;
      const drawW = coverImage.width * coverScale;
      const drawH = coverImage.height * coverScale;
      if ("filter" in context) context.filter = "blur(18px) brightness(0.72) saturate(0.52)";
      context.globalAlpha = 0.78;
      context.drawImage(coverImage, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
      context.restore();
      const veil = context.createLinearGradient(0, 0, 0, height);
      veil.addColorStop(0, "rgba(20, 19, 25, 0.70)");
      veil.addColorStop(1, "rgba(20, 19, 25, 0.86)");
      context.fillStyle = veil;
      context.fillRect(0, 0, width, height);
    }

    context.save();
    context.globalAlpha = 0.16;
    context.fillStyle = work.color || "#d9b18a";
    context.beginPath();
    context.arc(930, 120, 250, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.strokeStyle = "rgba(244, 237, 229, 0.15)";
    context.lineWidth = 2;
    drawRoundedRect(context, 34, 34, width - 68, height - 68, 42);
    context.stroke();

    context.fillStyle = work.color || "#d9b18a";
    context.font = "700 22px ui-monospace, monospace";
    context.textBaseline = "alphabetic";
    context.fillText(`${posterBrandEn()} · FAVORITE ALBUM`, 92, 105);

    context.save();
    drawRoundedRect(context, 160, 150, 760, 760, 32);
    context.clip();
    context.drawImage(coverImage, 160, 150, 760, 760);
    context.restore();

    context.fillStyle = "#f4ede5";
    const titleFamily = '"Noto Serif SC", "Songti SC", "SimSun", serif';
    const titleSize = fitCanvasText(context, displayTitle, 880, 72, 46, titleFamily, "500");
    context.font = `500 ${titleSize}px ${titleFamily}`;
    context.fillText(displayTitle, 92, 1005);

    context.fillStyle = "#b9aea4";
    context.font = '400 25px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    context.fillText(displayMeta, 94, 1052);

    context.fillStyle = "#d2c6bc";
    context.font = conceptFont;
    conceptEntries.forEach(line => context.fillText(line.text, 94, line.y));

    context.fillStyle = work.color || "#d9b18a";
    context.font = "700 23px ui-monospace, monospace";
    context.fillText(L(`已收藏 ${favorites.size} 张专辑`, `已收藏 ${favorites.size} 張專輯`), 94, metaY);

    context.strokeStyle = "rgba(244, 237, 229, 0.16)";
    context.beginPath();
    context.moveTo(94, ruleY);
    context.lineTo(width - 94, ruleY);
    context.stroke();

    context.fillStyle = "#f4ede5";
    context.font = '500 24px "Noto Serif SC", "Songti SC", "SimSun", serif';
    context.fillText(posterArchiveTitle(), 94, footerY);
    context.fillStyle = "#9f9187";
    context.font = '400 18px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    context.textAlign = "right";
    context.fillText("Groupies", width - 94, footerY);
    context.textAlign = "left";

    try {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error(L("海报生成失败", "海報生成失敗"))), "image/png");
    } catch (error) {
      reject(error);
    }
  });
}

function showGeneratedPoster(blob, title, fileName, eyebrow) {
  if (currentPosterUrl) URL.revokeObjectURL(currentPosterUrl);
  currentPosterBlob = blob;
  currentPosterFileName = fileName;
  currentPosterUrl = URL.createObjectURL(blob);
  posterDialogEyebrow.textContent = eyebrow;
  posterDialogTitle.textContent = title;
  posterPreview.src = currentPosterUrl;
  posterPreview.alt = title;
  posterStatus.textContent = L("海报已生成，可以下载保存。", "海報已生成，可以下載儲存。");
  downloadPoster.disabled = false;
}

function generateFavoritePoster(work) {
  if (!work || !favorites.has(work.id)) return;
  posterDialog.style.setProperty("--scroll-accent", work.color || "var(--accent)");
  posterDialogEyebrow.textContent = period === "anpu" ? "Anpu" : "Zhang Xuan";
  posterDialogTitle.textContent = L("收藏海报", "收藏海報");
  posterStatus.textContent = L("正在生成海报…", "正在生成海報…");
  posterPreview.removeAttribute("src");
  downloadPoster.disabled = true;
  currentPosterBlob = null;
  if (!posterDialog.open) posterDialog.showModal();

  loadPosterImage(work.image).then(image => createFavoritePosterBlob(work, image)).then(blob => {
    showGeneratedPoster(blob, L("收藏海报", "收藏海報"), `${posterPeriodPrefix()}-${work.id}-${L("收藏海报", "收藏海報")}.png`, period === "anpu" ? "Anpu" : "Zhang Xuan");
  }).catch(error => {
    console.error(error);
    posterStatus.textContent = L("海报生成失败，请检查封面路径或浏览器限制。", "海報生成失敗，請檢查封面路徑或瀏覽器限制。");
  });
}

function downloadCurrentPoster() {
  if (!currentPosterBlob || !currentPosterUrl) return;
  const link = document.createElement("a");
  link.href = currentPosterUrl;
  link.download = currentPosterFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function updateDialogPosterButton(work) {
  if (!dialogPoster) return;
  const collected = Boolean(work && favorites.has(work.id));
  dialogPoster.disabled = !collected;
  dialogPoster.textContent = collected ? L("生成收藏海报", "生成收藏海報") : L("收藏后可生成海报", "收藏後可生成海報");
}

function drawPosterCrown(context, centerX, centerY, size, color) {
  const half = size / 2;
  context.save();
  context.translate(centerX, centerY);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(-half, half * 0.34);
  context.lineTo(-half * 1.12, -half * 0.46);
  context.lineTo(-half * 0.48, -half * 0.04);
  context.lineTo(0, -half * 0.9);
  context.lineTo(half * 0.48, -half * 0.04);
  context.lineTo(half * 1.12, -half * 0.46);
  context.lineTo(half, half * 0.34);
  context.closePath();
  context.fill();
  context.fillRect(-half, half * 0.5, size, size * 0.16);
  context.restore();
}

function createReviewPosterBlob(work, coverImage, review) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const width = 1080;
    let height = 1350;
    const score = getReviewScore(review);
    const displayTitle = getPosterWorkTitle(work);
    const trackList = getRatingTracks(work);
    const reviewText = (review.comment || "").replace(/\r/g, "").trim();
    const quoteFont = '400 31px "Noto Serif SC", "Songti SC", "SimSun", serif';
    const writer = reviewAuthor && reviewAuthor.trim() ? reviewAuthor.trim() : L("未署名", "未署名");
    const titleCjk = hasCjk(displayTitle);
    const titleFont = titleCjk ? '"Noto Serif SC", "Songti SC", "SimSun", serif' : '"Bodoni Moda", "Bodoni MT", Georgia, serif';
    const titleWeight = titleCjk ? "600" : "italic 400";
    const brand = posterBrandEn();
    const darkTheme = true;
    const anpuTheme = period === "anpu";
    const ink = anpuTheme ? "#e4dcd8" : "#f4ede5";
    const inkSoft = anpuTheme ? "#c2b9c1" : "#c2b6ab";
    const inkFaint = anpuTheme ? "#938c98" : "#91837a";
    const ruleColor = anpuTheme ? "rgba(228, 220, 216, 0.18)" : "rgba(244, 237, 229, 0.18)";
    const accentRed = anpuTheme ? "#d6a0a0" : "#ef5a4c";
    const artistName = period === "anpu" ? "安溥" : "張懸";
    const artistEn = period === "anpu" ? "Anpu" : "Zhang Xuan";
    const metaLine = [work.date, work.typeText].filter(Boolean).join("  ·  ") || L("专辑档案", "專輯檔案");
    const rated = getRatedTrackCount(review);
    let quoteLines = [];
    let quoteEntries = [];
    let quoteLastBaseline = 956;
    let statsY = 1128;
    let ruleY = 1190;
    let footerY = 1240;
    let bestIndex = -1;
    let bestScore = 0;
    let bestTrack = "";
    const ringX = 786;
    const ringY = 600;
    const ringRadius = 88;

    canvas.width = width;
    canvas.height = height;

    if (reviewText) {
      context.font = quoteFont;
      quoteLines = wrapCanvasLines(context, "“" + reviewText + "”", 950);
      quoteEntries = layoutCanvasLines(quoteLines, 956, 46, 10);
      if (quoteEntries.length) quoteLastBaseline = quoteEntries[quoteEntries.length - 1].y;
    }
    statsY = Math.max(1128, quoteLastBaseline + 76);
    ruleY = statsY + 62;
    footerY = ruleY + 50;
    height = Math.max(1350, Math.ceil((footerY + 110) / 20) * 20);
    canvas.height = height;

    // 兩時期打分卡片統一：深色底 + 專輯封面模糊版，不使用亮色紙面；
    // 安溥改用暖灰紫遮罩並降低飽和，以承接柔霧水彩配色、避免《9522》大紅過於刺眼。
    const baseBg = context.createLinearGradient(0, 0, 0, height);
    baseBg.addColorStop(0, anpuTheme ? "#1b1a21" : "#1a1513");
    baseBg.addColorStop(1, anpuTheme ? "#121218" : "#0d0b0a");
    context.fillStyle = baseBg;
    context.fillRect(0, 0, width, height);

    context.save();
    const coverScale = Math.max(width / coverImage.width, height / coverImage.height) * 1.06;
    const drawW = coverImage.width * coverScale;
    const drawH = coverImage.height * coverScale;
    if ("filter" in context) context.filter = anpuTheme
      ? "blur(16px) brightness(0.72) saturate(0.52)"
      : "blur(16px) brightness(0.82) saturate(0.95)";
    context.globalAlpha = anpuTheme ? 0.78 : 0.85;
    context.drawImage(coverImage, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
    context.restore();

    const veil = context.createLinearGradient(0, 0, 0, height);
    veil.addColorStop(0, anpuTheme ? "rgba(20, 19, 25, 0.70)" : "rgba(14, 11, 10, 0.62)");
    veil.addColorStop(1, anpuTheme ? "rgba(20, 19, 25, 0.86)" : "rgba(14, 11, 10, 0.82)");
    context.fillStyle = veil;
    context.fillRect(0, 0, width, height);

    context.save();
    context.globalAlpha = darkTheme ? 0.14 : 0.08;
    context.fillStyle = work.color || "#d9b18a";
    context.beginPath();
    context.arc(1034, 36, 268, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.fillStyle = anpuTheme ? "rgba(22, 21, 28, 0.88)" : "rgba(16, 13, 12, 0.86)";
    context.fillRect(0, 0, width, 98);
    context.fillStyle = accentRed;
    context.fillRect(0, 98, width, 6);
    context.textBaseline = "alphabetic";
    context.textAlign = "left";
    context.fillStyle = "#f4ede5";
    context.font = '700 22px "Helvetica Neue", Arial, sans-serif';
    context.fillText(`${brand}  ·  ALBUM REVIEW`, 64, 60);
    context.fillStyle = anpuTheme ? "#d2bea6" : "#d9b18a";
    context.textAlign = "right";
    context.fillText("MY PITCHFORK", width - 64, 60);
    context.textAlign = "left";

    context.save();
    context.shadowColor = anpuTheme ? "rgba(8, 7, 12, 0.5)" : "rgba(23, 20, 18, 0.26)";
    context.shadowBlur = 36;
    context.shadowOffsetY = 18;
    context.fillStyle = anpuTheme ? "#1b1a21" : "#1b1715";
    context.fillRect(64, 154, 440, 440);
    context.restore();
    context.drawImage(coverImage, 64, 154, 440, 440);
    if (darkTheme) {
      context.strokeStyle = "rgba(244, 237, 229, 0.22)";
      context.lineWidth = 2;
      context.strokeRect(64, 154, 440, 440);
    }

    context.fillStyle = accentRed;
    context.font = '800 20px "Helvetica Neue", Arial, sans-serif';
    context.fillText("ALBUM  ·  CHAPTER " + (work.chapter || "01"), 550, 195);

    context.fillStyle = ink;
    const titleSize = fitCanvasText(context, displayTitle, 466, 74, 38, titleFont, titleWeight);
    context.font = `${titleWeight} ${titleSize}px ${titleFont}`;
    context.fillText(displayTitle, 548, 286);

    context.font = '600 30px "Noto Serif SC", "Songti SC", "SimSun", serif';
    context.fillStyle = ink;
    context.fillText(artistName, 550, 342);
    const artistWidth = context.measureText(artistName).width;
    context.font = 'italic 400 26px "Bodoni Moda", Georgia, serif';
    context.fillStyle = inkSoft;
    context.fillText(artistEn, 550 + artistWidth + 12, 342);

    context.font = '400 20px "Helvetica Neue", "PingFang SC", "Microsoft YaHei", Arial, sans-serif';
    context.fillStyle = inkSoft;
    context.fillText(metaLine, 550, 384);

    if (review.bestNew) drawPosterCrown(context, ringX, 448, 96, accentRed);

    context.save();
    context.beginPath();
    context.arc(ringX, ringY, ringRadius, 0, Math.PI * 2);
    context.lineWidth = 9;
    context.strokeStyle = review.bestNew ? accentRed : ink;
    context.stroke();
    context.fillStyle = review.bestNew ? accentRed : ink;
    context.font = '800 62px "Helvetica Neue", Arial, sans-serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(formatScoreValue(score), ringX, ringY + 4);
    context.restore();
    context.textAlign = "left";
    context.textBaseline = "alphabetic";

    if (review.bestNew) {
      context.fillStyle = accentRed;
      context.font = '800 18px "Helvetica Neue", Arial, sans-serif';
      context.textAlign = "center";
      context.fillText("BEST NEW MUSIC", ringX, 724);
      context.textAlign = "left";
    }

    context.strokeStyle = ruleColor;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(64, 826);
    context.lineTo(width - 64, 826);
    context.stroke();

    context.fillStyle = inkSoft;
    context.font = 'italic 400 28px "Bodoni Moda", "Noto Serif SC", Georgia, serif';
    context.fillText("By " + writer, 64, 888);

    if (reviewText) {
      context.fillStyle = ink;
      context.font = quoteFont;
      quoteEntries.forEach(line => context.fillText(line.text, 64, line.y));
    } else {
      context.fillStyle = inkSoft;
      context.font = '400 28px "Noto Serif SC", "Songti SC", "SimSun", serif';
      context.fillText(rated ? L("这张专辑还没有写短评。", "這張專輯還沒有寫短評。") : L("还没有为这张专辑打分。", "還沒有為這張專輯打分。"), 64, 956);
    }

    for (let i = 0; i < review.tracks.length; i++) {
      if (review.tracks[i] > bestScore) {
        bestScore = review.tracks[i];
        bestIndex = i;
      }
    }
    if (bestIndex >= 0) bestTrack = trackList[bestIndex] || "";

    const statsText = rated
      ? L(
          `已评 ${rated} / ${review.tracks.length} 首  ·  专辑平均分 ${formatScoreValue(score)} / 10${bestIndex >= 0 ? `  ·  最高单曲 ${bestTrack} ${bestScore.toFixed(1)}` : ""}`,
          `已評 ${rated} / ${review.tracks.length} 首  ·  專輯平均分 ${formatScoreValue(score)} / 10${bestIndex >= 0 ? `  ·  最高單曲 ${bestTrack} ${bestScore.toFixed(1)}` : ""}`
        )
      : L("打开网页，为每一首曲目打分，自动生成专辑评分。", "打開網頁，為每一首曲目打分，自動生成專輯評分。");
    context.fillStyle = inkSoft;
    const statsFamily = '"Helvetica Neue", "PingFang SC", "Microsoft YaHei", Arial, sans-serif';
    const statsSize = fitCanvasText(context, statsText, 952, 22, 15, statsFamily, "400");
    context.font = `400 ${statsSize}px ${statsFamily}`;
    context.fillText(statsText, 64, statsY);

    context.strokeStyle = ruleColor;
    context.beginPath();
    context.moveTo(64, ruleY);
    context.lineTo(width - 64, ruleY);
    context.stroke();

    context.fillStyle = inkFaint;
    context.font = '400 18px "Helvetica Neue", "PingFang SC", "Microsoft YaHei", Arial, sans-serif';
    context.fillText(L("个人评分 · 仅供交流", "個人評分 · 僅供交流"), 64, footerY);
    context.textAlign = "right";
    context.fillText(`${posterArchiveTitle()} · ${brand}`, width - 64, footerY);
    context.textAlign = "left";

    try {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error(L("评分海报生成失败", "評分海報生成失敗"))), "image/png");
    } catch (error) {
      reject(error);
    }
  });
}

function generateReviewPoster(work, review) {
  if (!work || !review) return;
  posterDialog.style.setProperty("--scroll-accent", work.color || "var(--accent)");
  posterDialogEyebrow.textContent = period === "anpu" ? "Anpu" : "Zhang Xuan";
  posterDialogTitle.textContent = L("评分海报", "評分海報");
  posterStatus.textContent = L("正在生成评分海报…", "正在生成評分海報…");
  posterPreview.removeAttribute("src");
  downloadPoster.disabled = true;
  currentPosterBlob = null;
  if (!posterDialog.open) posterDialog.showModal();

  loadPosterImage(work.image).then(image => createReviewPosterBlob(work, image, review)).then(blob => {
    showGeneratedPoster(blob, L("评分海报", "評分海報"), `${posterPeriodPrefix()}-${work.id}-${L("评分海报", "評分海報")}.png`, period === "anpu" ? "Anpu" : "Zhang Xuan");
  }).catch(error => {
    console.error(error);
    posterStatus.textContent = L("评分海报生成失败，请检查封面路径或浏览器限制。", "評分海報生成失敗，請檢查封面路徑或瀏覽器限制。");
  });
}

// ========== 事件绑定 ==========
filterForm.addEventListener("submit", event => event.preventDefault());
searchInput.addEventListener("input", renderAll);

filters.addEventListener("click", event => {
  const button = event.target.closest(".filter");
  if (!button) return;
  currentFilter = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  renderAll();
});

clearFavorites.addEventListener("click", () => {
  if (!favorites.size) return;
  if (!window.confirm(L("确定清空当前时期的收藏吗？", "確定清空目前時期的收藏嗎？"))) return;
  favorites.clear();
  saveFavorites();
  if (currentFilter === "favorites") currentFilter = "all";
  filterButtons.forEach(item => {
    const active = item.dataset.filter === currentFilter;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  renderAll();
});

viewButtons.forEach(button => button.addEventListener("click", () => setView(button.dataset.view, false)));
document.querySelectorAll("[data-nav-view]").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    setView(link.dataset.navView, true);
  });
});

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "story") openStory(id);
  if (action === "rate") openReview(id);
  if (action === "favorite") {
    favorites.has(id) ? favorites.delete(id) : favorites.add(id);
    saveFavorites();
    renderAll();
  }
});

ratingsList.addEventListener("click", event => {
  const row = event.target.closest(".rating-row");
  if (row) openReview(row.dataset.ratingId);
});
ratingsList.addEventListener("keydown", event => {
  if ((event.key === "Enter" || event.key === " ") && event.target.classList.contains("rating-row")) {
    event.preventDefault();
    openReview(event.target.dataset.ratingId);
  }
});

closeDialog.addEventListener("click", () => storyDialog.close());
storyDialog.addEventListener("click", event => { if (event.target === storyDialog) storyDialog.close(); });
storyDialog.addEventListener("close", () => { activeWorkId = null; });
dialogReview.addEventListener("click", () => {
  const id = activeWorkId;
  storyDialog.close();
  if (id) openReview(id);
});

reviewTrackList.addEventListener("input", event => {
  const target = event.target;
  const row = target.closest(".review-track");
  if (!row) return;
  const index = Number(row.dataset.trackIndex);
  if (target.classList.contains("review-range")) {
    setTrackScore(index, target.value);
  } else if (target.classList.contains("review-score-input")) {
    const value = Number(target.value);
    if (target.value !== "" && Number.isFinite(value) && value >= 0 && value <= 10) setTrackScore(index, value);
  }
});
reviewTrackList.addEventListener("change", event => {
  const target = event.target;
  if (!target.classList.contains("review-score-input")) return;
  const row = target.closest(".review-track");
  if (!row) return;
  let value = Number(target.value);
  if (!Number.isFinite(value)) value = 0;
  value = Math.min(10, Math.max(0, Math.round(value * 10) / 10));
  target.value = value.toFixed(1);
  setTrackScore(Number(row.dataset.trackIndex), value);
});
reviewTrackList.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.classList.contains("review-score-input")) {
    event.preventDefault();
    event.target.blur();
  }
});

reviewCommentInput.addEventListener("input", () => {
  if (!reviewWorkId) return;
  const review = ensureReview(findWork(reviewWorkId));
  review.comment = reviewCommentInput.value;
  review.updatedAt = Date.now();
  saveReviews();
  updateReviewCommentUI();
  setReviewStatus(L("短评已自动保存在当前浏览器。", "短評已自動儲存在目前瀏覽器。"), false);
});
reviewAuthorInput.addEventListener("input", () => {
  reviewAuthor = reviewAuthorInput.value;
  saveReviewAuthor(reviewAuthor);
  updateReviewByline();
  setReviewStatus(L("署名已保存在当前浏览器。", "署名已儲存在目前瀏覽器。"), false);
});
reviewBestNewToggle.addEventListener("click", () => {
  if (!reviewWorkId) return;
  const review = ensureReview(findWork(reviewWorkId));
  const score = getReviewScore(review);
  if (score === null && !review.bestNew) {
    setReviewStatus(L("先给至少一首曲目打分，再标记 Best New Music。", "先給至少一首曲目打分，再標記 Best New Music。"), false);
    return;
  }
  review.bestNew = !review.bestNew;
  review.updatedAt = Date.now();
  saveReviews();
  updateReviewUI(true);
  setReviewStatus(review.bestNew ? L("已标记为 Best New Music。", "已標記為 Best New Music。") : L("已取消 Best New Music 标记。", "已取消 Best New Music 標記。"), false);
});
reviewSaveBtn.addEventListener("click", () => saveCurrentReview(true));
reviewResetBtn.addEventListener("click", resetCurrentReview);
reviewCopyBtn.addEventListener("click", copyReviewShareText);
reviewSharePosterBtn.addEventListener("click", () => {
  const work = findWork(reviewWorkId);
  if (!work) return;
  const review = ensureReview(work);
  if (getReviewScore(review) === null) {
    setReviewStatus(L("先给至少一首曲目打分，再生成评分海报。", "先給至少一首曲目打分，再生成評分海報。"), false);
    return;
  }
  pendingReviewAction = "poster";
  reviewDialog.close();
});

closeReviewDialog.addEventListener("click", () => reviewDialog.close());
reviewDialog.addEventListener("click", event => { if (event.target === reviewDialog) reviewDialog.close(); });
reviewDialog.addEventListener("close", () => {
  const finishedWork = reviewWorkId ? findWork(reviewWorkId) : null;
  const action = pendingReviewAction;
  pendingReviewAction = null;
  window.clearTimeout(reviewPulseTimer);
  window.clearTimeout(reviewMessageTimer);
  reviewWorkId = null;
  reviewSaveBtn.textContent = L("保存评分", "儲存評分");
  reviewSaveBtn.classList.remove("is-saved");
  renderAll();
  if (action === "poster" && finishedWork) generateReviewPoster(finishedWork, normalizeReview(finishedWork, reviews[finishedWork.id]));
});

if (dialogPoster) {
  dialogPoster.addEventListener("click", () => {
    const work = findWork(activeWorkId);
    if (work && favorites.has(work.id)) generateFavoritePoster(work);
  });
}
if (homePosterButton) homePosterButton.addEventListener("click", () => {
  const work = findWork(posterWorkSelect.value);
  if (work && favorites.has(work.id)) generateFavoritePoster(work);
});
if (posterWorkSelect) posterWorkSelect.addEventListener("change", () => {
  const work = findWork(posterWorkSelect.value);
  if (work) posterStudioHint.textContent = L(`当前选择：《${getPosterWorkTitle(work)}》`, `目前選擇：《${getPosterWorkTitle(work)}》`);
});
if (closePosterDialog) closePosterDialog.addEventListener("click", () => posterDialog.close());
if (posterDialog) {
  posterDialog.addEventListener("click", event => { if (event.target === posterDialog) posterDialog.close(); });
  posterDialog.addEventListener("close", () => { posterPreview.removeAttribute("src"); });
}
if (downloadPoster) downloadPoster.addEventListener("click", downloadCurrentPoster);

// 初始化
reviewBrandEn.textContent = period === "anpu" ? "ANPU" : "ZHANG XUAN";
renderAll();
const requestedReview = new URLSearchParams(window.location.search).get("review");
const requestedStory = new URLSearchParams(window.location.search).get("story");
if (requestedReview && findWork(requestedReview)) openReview(requestedReview);
else if (requestedStory && findWork(requestedStory)) openStory(requestedStory);

// 供 extras.js 與跨時期功能使用的唯讀核心介面
window.archiveCore = {
  period,
  periodLabel,
  works,
  allWorks: [...zhangxuanWorks, ...anpuWorks],
  favorites,
  reviews,
  get isTraditionalCopy() { return isTraditionalCopy; },
  L,
  setTraditionalCopy(value) {
    isTraditionalCopy = Boolean(value);
    try { localStorage.setItem("period-archive-traditional", isTraditionalCopy ? "1" : "0"); } catch {}
    renderAll();
    document.dispatchEvent(new CustomEvent("archive:language-change"));
  },
  findWork,
  peekReview,
  getReviewScore,
  getRatedTrackCount,
  getTrackItems,
  getRatingTracks,
  formatScoreValue,
  formatReviewTime,
  showGeneratedPoster,
  generateFavoritePoster,
  loadPosterImage,
  drawRoundedRect,
  wrapCanvasLines,
  posterArchiveTitle,
  setView,
  renderAll,
  openStory,
  openReview
};
