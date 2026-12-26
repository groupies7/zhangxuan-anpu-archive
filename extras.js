/* =========================================================
   双时期档案 · 扩展模块（extras.js）
   负责：繁简切换、跨时期数据汇总、曲目发现、评分可视化、
        双时期合辑海报、JSON 备份、键盘快捷键、对照页渲染。
   依赖：archive-data.js（数据）、poster-data.js（离线封面）、
        script.js（两页核心；对照页独立运行）。
   ========================================================= */
(function () {
  "use strict";

  const DATA = window.archiveData || { zhangxuanWorks: [], anpuWorks: [] };
  const ALL_WORKS = [...DATA.zhangxuanWorks, ...DATA.anpuWorks];
  const CORE = window.archiveCore || null;
  const PERIOD = document.body.dataset.period || "compare";
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const KEY = {
    favorites: period => `period-archive-favorites-${period}`,
    reviews: period => `period-archive-reviews-${period}`,
    author: period => `period-archive-review-author-${period}`,
    traditional: "period-archive-traditional"
  };

  const T2S = {
  "備": "备", "別": "别", "則": "则", "創": "创", "動": "动", "寶": "宝",
  "將": "将", "復": "复", "愛": "爱", "慣": "惯", "晝": "昼", "敘": "叙",
  "種": "种", "橫": "横", "蓋": "盖", "親": "亲", "質": "质", "須": "须",
  "編": "编", "籤": "签", "遊": "游", "離": "离", "製": "制", "複": "复",
  "並": "并",
  "亂": "乱",
  "來": "来",
  "佔": "占",
  "個": "个",
  "傳": "传",
  "僅": "仅",
  "優": "优",
  "儲": "储",
  "內": "内",
  "兩": "两",
  "問": "问",
  "啟": "启",
  "單": "单",
  "嗎": "吗",
  "圍": "围",
  "圓": "圆",
  "報": "报",
  "場": "场",
  "塊": "块",
  "壓": "压",
  "學": "学",
  "寫": "写",
  "專": "专",
  "尋": "寻",
  "對": "对",
  "導": "导",
  "帶": "带",
  "庫": "库",
  "張": "张",
  "強": "强",
  "彈": "弹",
  "當": "当",
  "錄": "录",
  "徑": "径",
  "後": "后",
  "從": "从",
  "態": "态",
  "應": "应",
  "懸": "悬",
  "掛": "挂",
  "換": "换",
  "搖": "摇",
  "擇": "择",
  "擊": "击",
  "擠": "挤",
  "敗": "败",
  "數": "数",
  "斷": "断",
  "於": "于",
  "時": "时",
  "顯": "显",
  "暫": "暂",
  "會": "会",
  "權": "权",
  "條": "条",
  "業": "业",
  "構": "构",
  "樂": "乐",
  "標": "标",
  "樣": "样",
  "機": "机",
  "檔": "档",
  "檢": "检",
  "櫃": "柜",
  "欄": "栏",
  "桿": "杆",
  "沒": "没",
  "渦": "涡",
  "準": "准",
  "滾": "滚",
  "瀏": "浏",
  "為": "为",
  "煙": "烟",
  "無": "无",
  "牆": "墙",
  "狀": "状",
  "獨": "独",
  "現": "现",
  "畫": "画",
  "疊": "叠",
  "發": "发",
  "確": "确",
  "稱": "称",
  "積": "积",
  "筆": "笔",
  "範": "范",
  "篩": "筛",
  "簡": "简",
  "簿": "簿",
  "紅": "红",
  "紙": "纸",
  "細": "细",
  "結": "结",
  "絡": "络",
  "給": "给",
  "統": "统",
  "網": "网",
  "線": "线",
  "緣": "缘",
  "縫": "缝",
  "繁": "繁",
  "繪": "绘",
  "組": "组",
  "綁": "绑",
  "繼": "继",
  "續": "续",
  "綠": "绿",
  "罷": "罢",
  "習": "习",
  "聲": "声",
  "聽": "听",
  "脈": "脉",
  "腳": "脚",
  "膠": "胶",
  "與": "与",
  "舊": "旧",
  "藍": "蓝",
  "處": "处",
  "補": "补",
  "裡": "里",
  "製": "制",
  "複": "复",
  "規": "规",
  "視": "视",
  "覺": "觉",
  "覽": "览",
  "觸": "触",
  "計": "计",
  "訊": "讯",
  "記": "记",
  "設": "设",
  "評": "评",
  "詞": "词",
  "詩": "诗",
  "認": "认",
  "說": "说",
  "課": "课",
  "調": "调",
  "請": "请",
  "識": "识",
  "讀": "读",
  "貼": "贴",
  "資": "资",
  "載": "载",
  "輕": "轻",
  "輯": "辑",
  "輸": "输",
  "這": "这",
  "連": "连",
  "進": "进",
  "邏": "逻",
  "運": "运",
  "過": "过",
  "選": "选",
  "還": "还",
  "邊": "边",
  "鈕": "钮",
  "鍵": "键",
  "長": "长",
  "閉": "闭",
  "開": "开",
  "間": "间",
  "闊": "阔",
  "關": "关",
  "陳": "陈",
  "隨": "随",
  "隱": "隐",
  "雙": "双",
  "電": "电",
  "霧": "雾",
  "響": "响",
  "頁": "页",
  "頂": "顶",
  "項": "项",
  "預": "预",
  "題": "题",
  "類": "类",
  "風": "风",
  "餘": "余",
  "館": "馆",
  "體": "体",
  "黃": "黄",
  "點": "点",
  "龍": "龙",
  "彙": "汇",
  "匯": "汇",
  "軸": "轴",
  "盤": "盘",
  "圖": "图",
  "佈": "布",
  "頻": "频",
  "總": "总",
  "刪": "删",
  "擔": "担",
  "嚐": "尝",
  "燦": "灿",
  "爛": "烂",
  "歐": "欧",
  "陽": "阳",
  "區": "区",
  "華": "华",
  "嚴": "严",
  "絲": "丝",
  "經": "经",
  "維": "维",
  "綱": "纲",
  "練": "练",
  "織": "织",
  "繳": "缴",
  "羅": "罗",
  "義": "义",
  "職": "职",
  "聯": "联",
  "聰": "聪",
  "臘": "腊",
  "臨": "临",
  "艙": "舱",
  "艦": "舰",
  "艱": "艰",
  "蘭": "兰",
  "號": "号",
  "蟲": "虫",
  "蠟": "蜡",
  "術": "术",
  "衛": "卫",
  "衝": "冲",
  "裝": "装",
  "見": "见",
  "觀": "观",
  "覓": "觅",
  "訂": "订",
  "討": "讨",
  "訓": "训",
  "許": "许",
  "訴": "诉",
  "診": "诊",
  "試": "试",
  "話": "话",
  "該": "该",
  "詳": "详",
  "語": "语",
  "誠": "诚",
  "誰": "谁",
  "諒": "谅",
  "論": "论",
  "諸": "诸",
  "諾": "诺",
  "謀": "谋",
  "謂": "谓",
  "講": "讲",
  "謝": "谢",
  "謠": "谣",
  "證": "证",
  "譜": "谱",
  "譯": "译",
  "議": "议",
  "護": "护",
  "變": "变",
  "讓": "让",
  "讚": "赞",
  "豈": "岂",
  "豐": "丰",
  "豬": "猪",
  "貝": "贝",
  "貞": "贞",
  "負": "负",
  "財": "财",
  "貢": "贡",
  "貧": "贫",
  "貨": "货",
  "販": "贩",
  "貪": "贪",
  "貫": "贯",
  "責": "责",
  "貯": "贮",
  "貴": "贵",
  "買": "买",
  "貸": "贷",
  "費": "费",
  "賀": "贺",
  "貽": "贻",
  "賊": "贼",
  "賈": "贾",
  "賄": "贿",
  "價": "价",
  "賜": "赐",
  "賞": "赏",
  "賠": "赔",
  "賢": "贤",
  "賤": "贱",
  "賣": "卖",
  "賬": "账",
  "賴": "赖",
  "賺": "赚",
  "賽": "赛",
  "贈": "赠",
  "贏": "赢",
  "贖": "赎",
  "趕": "赶",
  "趙": "赵",
  "跡": "迹",
  "躍": "跃",
  "軌": "轨",
  "軍": "军",
  "軒": "轩",
  "軟": "软",
  "較": "较",
  "輔": "辅",
  "輛": "辆",
  "輝": "辉",
  "輩": "辈",
  "輪": "轮",
  "轅": "辕",
  "轉": "转",
  "辯": "辩",
  "農": "农",
  "達": "达",
  "違": "违",
  "遙": "遥",
  "遞": "递",
  "適": "适",
  "遺": "遗",
  "鄧": "邓",
  "鄭": "郑",
  "釀": "酿",
  "釋": "释",
  "釐": "厘",
  "針": "针",
  "釘": "钉",
  "釣": "钓",
  "鈴": "铃",
  "鉛": "铅",
  "銀": "银",
  "銅": "铜",
  "銘": "铭",
  "鋒": "锋",
  "鎖": "锁",
  "銷": "销",
  "鋪": "铺",
  "鏈": "链",
  "鏡": "镜",
  "鐵": "铁",
  "鑑": "鉴",
  "門": "门",
  "閃": "闪",
  "閔": "闵",
  "閩": "闽",
  "閥": "阀",
  "閣": "阁",
  "閹": "阉",
  "閾": "阈",
  "闡": "阐",
  "際": "际",
  "雋": "隽",
  "難": "难",
  "靈": "灵",
  "靜": "静",
  "韋": "韦",
  "韓": "韩",
  "韻": "韵",
  "頃": "顷",
  "頌": "颂",
  "頑": "顽",
  "顧": "顾",
  "頓": "顿",
  "頒": "颁",
  "領": "领",
  "頗": "颇",
  "頸": "颈",
  "頭": "头",
  "頰": "颊",
  "頹": "颓",
  "頷": "颔",
  "顆": "颗",
  "顏": "颜",
  "額": "额",
  "顛": "颠",
  "願": "愿",
  "颯": "飒",
  "颱": "台",
  "飄": "飘",
  "飢": "饥",
  "飩": "饨",
  "飯": "饭",
  "飲": "饮",
  "飾": "饰",
  "飽": "饱",
  "餅": "饼",
  "餓": "饿",
  "饃": "馍",
  "饑": "饥",
  "饒": "饶",
  "饗": "飨",
  "馭": "驭",
  "馳": "驰",
  "駁": "驳",
  "駐": "驻",
  "駝": "驼",
  "駕": "驾",
  "駿": "骏",
  "騙": "骗",
  "騰": "腾",
  "驅": "驱",
  "驕": "骄",
  "驗": "验",
  "驚": "惊",
  "鬧": "闹",
  "鬱": "郁",
  "魯": "鲁",
  "鮮": "鲜",
  "鯨": "鲸",
  "鳳": "凤",
  "鳴": "鸣",
  "鴉": "鸦",
  "鴨": "鸭",
  "鵝": "鹅",
  "鶴": "鹤",
  "鷹": "鹰",
  "鹹": "咸",
  "鹽": "盐",
  "麗": "丽",
  "麥": "麦",
  "麵": "面",
  "黨": "党",
  "黴": "霉",
  "齊": "齐",
  "齒": "齿",
  "齡": "龄",
  "龜": "龟",
  "懶": "懒",
  "懷": "怀",
  "壞": "坏",
  "戰": "战",
  "戲": "戏",
  "戶": "户",
  "執": "执",
  "掃": "扫",
  "揚": "扬",
  "損": "损",
  "擬": "拟",
  "擴": "扩",
  "攝": "摄",
  "擺": "摆",
  "敵": "敌",
  "穩": "稳",
  "窮": "穷",
  "競": "竞",
  "築": "筑",
  "糧": "粮",
  "純": "纯",
  "級": "级",
  "紛": "纷",
  "紜": "纭",
  "絨": "绒",
  "絕": "绝",
  "絞": "绞",
  "綴": "缀",
  "緞": "缎",
  "縛": "缚",
  "縱": "纵",
  "纖": "纤",
  "繩": "绳",
  "譽": "誉",
};

  const T2S_MAP = new Map(Object.entries(T2S));
  const convertText = value => String(value ?? "").replace(/[\u3400-\u9fff]/g, char => T2S_MAP.get(char) || char);
  const isTraditional = () => {
    try { return localStorage.getItem(KEY.traditional) !== "0"; }
    catch { return true; }
  };
  const L = (simplified, traditional) => isTraditional() ? traditional : simplified;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const pad2 = value => String(value).padStart(2, "0");

  // ---------- 跨时期数据读写 ----------
  function loadFavorites(period) {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY.favorites(period)) || "[]");
      return new Set(Array.isArray(saved) ? saved : []);
    } catch { return new Set(); }
  }
  function loadReviews(period) {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY.reviews(period)) || "{}");
      return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch { return {}; }
  }
  function saveFavorites(period, set) {
    try { localStorage.setItem(KEY.favorites(period), JSON.stringify([...set])); }
    catch (error) { console.warn("收藏储存失败", error); }
  }
  function saveReviews(period, map) {
    try { localStorage.setItem(KEY.reviews(period), JSON.stringify(map)); }
    catch (error) { console.warn("评分储存失败", error); }
  }
  function periodOfWork(work) {
    return String(work && work.id || "").startsWith("ap-") ? "anpu" : "zhangxuan";
  }
  function periodName(period) {
    return period === "anpu" ? "安溥時期" : "張懸時期";
  }
  function periodEn(period) {
    return period === "anpu" ? "ANPU" : "ZHANG XUAN";
  }
  function workUrl(work, action) {
    const base = periodOfWork(work) === "anpu" ? "anpu.html" : "zhangxuan.html";
    return action ? `${base}?${action}=${encodeURIComponent(work.id)}` : base;
  }
  function getTrackItems(work) {
    const list = Array.isArray(work && work.tracks) ? work.tracks : [];
    return list.filter(Boolean).map((track, index) => typeof track === "object"
      ? { title: String(track.title || track.name || `曲目 ${pad2(index + 1)}`), duration: String(track.duration || "") }
      : { title: String(track), duration: "" });
  }
  function getReview(work) {
    const stored = loadReviews(periodOfWork(work))[work.id];
    if (!stored || typeof stored !== "object") return null;
    const tracks = getTrackItems(work).map((_, index) => {
      const value = Number(Array.isArray(stored.tracks) ? stored.tracks[index] : 0);
      return Number.isFinite(value) && value > 0 ? Math.min(10, Math.round(value * 10) / 10) : 0;
    });
    return {
      tracks,
      comment: typeof stored.comment === "string" ? stored.comment : "",
      bestNew: Boolean(stored.bestNew),
      updatedAt: Number(stored.updatedAt) || 0
    };
  }
  function scoreOf(review) {
    if (!review) return null;
    const rated = review.tracks.filter(value => value > 0);
    return rated.length ? Math.round((rated.reduce((sum, value) => sum + value, 0) / rated.length) * 10) / 10 : null;
  }
  function fmtScore(score) {
    return score === null || typeof score === "undefined" ? "—" : score === 10 ? "10" : score.toFixed(1);
  }
  function allTrackEntries() {
    return ALL_WORKS.flatMap(work => getTrackItems(work).map((track, index) => ({ work, index, ...track, period: periodOfWork(work) })));
  }
  function ratedTrackEntries() {
    const result = [];
    ALL_WORKS.forEach(work => {
      const review = getReview(work);
      if (!review) return;
      getTrackItems(work).forEach((track, index) => {
        const score = review.tracks[index] || 0;
        if (score > 0) result.push({ work, index, ...track, period: periodOfWork(work), score });
      });
    });
    return result.sort((a, b) => b.score - a.score);
  }
  function allFavorites() {
    return new Set([...loadFavorites("zhangxuan"), ...loadFavorites("anpu")]);
  }

  // ---------- 繁简切换 ----------
  const originalText = new WeakMap();
  let langObserver = null;
  function applyLanguage() {
    const traditional = isTraditional();
    const convert = value => traditional ? value : convertText(value);
    $$("body *").forEach(element => {
      if (["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "TEXTAREA", "INPUT", "SELECT"].includes(element.tagName)) return;
      for (const node of element.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        if (!originalText.has(node)) originalText.set(node, node.nodeValue);
        const next = convert(originalText.get(node));
        if (node.nodeValue !== next) node.nodeValue = next;
      }
      for (const attr of ["title", "aria-label", "alt", "placeholder"]) {
        if (!element.hasAttribute(attr)) continue;
        if (!originalText.has(element)) originalText.set(element, {});
        const store = originalText.get(element);
        if (typeof store !== "object" || store === null) continue;
        if (!(attr in store)) store[attr] = element.getAttribute(attr);
        const next = convert(store[attr]);
        if (element.getAttribute(attr) !== next) element.setAttribute(attr, next);
      }
    });
    $$(".lang-toggle").forEach(button => {
      button.textContent = traditional ? "繁" : "简";
      button.setAttribute("aria-pressed", String(!traditional));
      button.title = traditional ? L("切換為簡體", "切換為簡體") : L("切換為繁體", "切換為繁體");
    });
    document.documentElement.lang = traditional ? "zh-Hant" : "zh-Hans";
  }
  function setupLanguage() {
    let timer = 0;
    langObserver = new MutationObserver(mutations => {
      if (!mutations.length) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(applyLanguage, 30);
    });
    langObserver.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", event => {
      const button = event.target.closest('[data-action="toggle-language"]');
      if (!button) return;
      event.preventDefault();
      if (CORE) CORE.setTraditionalCopy(!isTraditional());
      else {
        try { localStorage.setItem(KEY.traditional, isTraditional() ? "0" : "1"); } catch {}
      }
      applyLanguage();
      renderDiscover();
      renderRatingsViz();
      renderComparePage();
    });
    applyLanguage();
  }

  // ---------- 曲目发现（随机一曲 / 今日之选 / Top 榜） ----------
  let discoverScope = "current";
  let topScope = "all";
  let lastRandomKey = "";
  function trackPool() {
    const works = discoverScope === "current" ? (CORE ? CORE.works : ALL_WORKS) : ALL_WORKS;
    const ids = new Set(works.map(work => work.id));
    return allTrackEntries().filter(entry => ids.has(entry.work.id));
  }
  function pickCardMarkup(entry, label) {
    if (!entry) return `<div class="pick-empty">${L("曲目池为空", "曲目池為空")}</div>`;
    const review = getReview(entry.work);
    const score = review ? review.tracks[entry.index] || 0 : 0;
    const badge = score > 0 ? `<span class="pick-score">${fmtScore(score)}</span>` : "";
    const href = workUrl(entry.work, "review");
    return `
      <div class="pick-cover" style="--pick-color:${esc(entry.work.color || "#d9b18a")}">
        <img src="${esc(entry.work.image)}" alt="${esc(entry.work.title)}" loading="lazy">
      </div>
      <div class="pick-copy">
        <span class="pick-label">${esc(label)} · ${esc(periodName(entry.period))}</span>
        <h3>${esc(entry.title)}</h3>
        <p>《${esc(entry.work.title)}》 · ${esc(entry.work.date)}${entry.duration ? " · " + esc(entry.duration) : ""}</p>
      </div>
      ${badge}
      <div class="pick-actions">
        <button class="pick-btn" type="button" data-random-pick="1">${L("再抽一首", "再抽一首")} ↻</button>
        <a class="pick-btn is-primary" href="${esc(href)}">${L("開啟評分", "開啟評分")} →</a>
      </div>`;
  }
  function setDiscoverCopy(selector, text) {
    const element = $(selector);
    if (!element) return;
    element.textContent = text;
    const node = element.firstChild;
    if (node && node.nodeType === Node.TEXT_NODE) originalText.set(node, text);
  }
  function renderDiscover() {
    const pickBox = $("#randomPick");
    const topBox = $("#topTracks");
    if (!pickBox || !topBox) return;
    const pool = trackPool();
    setDiscoverCopy("#discoverTitle", `從 ${pool.length} 首裡，抽一首`);
    const desc = $("#discover .discover-head > p:not(.eyebrow)");
    if (desc) {
      const descText = discoverScope === "all"
        ? "跨時期的曲目池：隨機抽一首、看看今日之選，或把聽過的曲目排成自己的榜單。"
        : "預設只抽本期曲目；切換「雙時期」即可跨兩個時期抽歌，也能把聽過的曲目排成自己的榜單。";
      desc.textContent = descText;
      const node = desc.firstChild;
      if (node && node.nodeType === Node.TEXT_NODE) originalText.set(node, descText);
    }
    if (!pool.length) {
      pickBox.innerHTML = `<div class="pick-empty">${L("暂无曲目", "暫無曲目")}</div>`;
      topBox.innerHTML = "";
      return;
    }
    const now = new Date();
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    const daily = pool[seed % pool.length];
    if (!lastRandomKey) lastRandomKey = daily.work.id + ":" + daily.index;
    let random = pool.find(entry => (entry.work.id + ":" + entry.index) === lastRandomKey) || daily;
    if (pool.length > 1 && (random.work.id + ":" + random.index) === daily.work.id + ":" + daily.index) {
      random = pool[(seed + 7) % pool.length];
    }
    pickBox.innerHTML = `
      <div class="pick-card">
        <p class="eyebrow">TODAY'S PICK · ${L("今日之選", "今日之選")}</p>
        <div class="pick-row">${pickCardMarkup(daily, L("今日之選", "今日之選"))}</div>
      </div>
      <div class="pick-card is-random">
        <p class="eyebrow">RANDOM · ${L("隨機一曲", "隨機一曲")}</p>
        <div class="pick-row">${pickCardMarkup(random, L("隨機一曲", "隨機一曲"))}</div>
      </div>`;

    const top = ratedTrackEntries().filter(entry => discoverScope === "all" || entry.period === PERIOD).slice(0, 8);
    if (!top.length) {
      topBox.innerHTML = `
        <p class="eyebrow">MY TOP TRACKS · ${L("我的曲目榜", "我的曲目榜")}</p>
        <h3>${L("還沒有評分曲目", "還沒有評分曲目")}</h3>
        <p class="top-empty">${L("到作品評分頁為曲目打分，榜單就會自動排好。", "到作品評分頁為曲目打分，榜單就會自動排好。")}</p>`;
      return;
    }
    topBox.innerHTML = `
      <p class="eyebrow">MY TOP TRACKS · ${L("我的曲目榜", "我的曲目榜")}</p>
      <h3>${L("聽過的歌，排成自己的榜", "聽過的歌，排成自己的榜")}</h3>
      <ol class="top-list">${top.map((entry, order) => `
        <li class="top-row">
          <span class="top-rank">${pad2(order + 1)}</span>
          <div class="top-copy"><strong>${esc(entry.title)}</strong><small>《${esc(entry.work.title)}》 · ${esc(periodName(entry.period))}</small></div>
          <div class="top-bar"><i style="width:${entry.score * 10}%"></i></div>
          <span class="top-score">${fmtScore(entry.score)}</span>
        </li>`).join("")}</ol>`;
    if (!isTraditional()) applyLanguage();
  }

  // ---------- 评分可视化 ----------
  function renderRatingsViz() {
    const box = $("#ratingsViz");
    if (!box) return;
    const works = CORE ? CORE.works : DATA.zhangxuanWorks;
    const buckets = [0, 0, 0, 0, 0];
    const labels = ["0–2", "2–4", "4–6", "6–8", "8–10"];
    let ratedCount = 0;
    works.forEach(work => {
      const review = getReview(work);
      if (!review) return;
      review.tracks.forEach(score => {
        if (!(score > 0)) return;
        ratedCount++;
        const index = Math.min(4, Math.floor(score / 2));
        buckets[index]++;
      });
    });
    const maxBucket = Math.max(1, ...buckets);
    const lengths = [];
    works.forEach(work => (work.tracks || []).forEach(track => {
      const parts = String(track.duration || "").split(":").map(Number);
      if (parts.length === 2 && parts.every(Number.isFinite)) lengths.push(parts[0] * 60 + parts[1]);
    }));
    const lengthGroups = [
      { label: "< 3 分", match: s => s < 180 },
      { label: "3–4 分", match: s => s >= 180 && s < 240 },
      { label: "4–5 分", match: s => s >= 240 && s < 300 },
      { label: "≥ 5 分", match: s => s >= 300 }
    ].map(group => ({ label: group.label, count: lengths.filter(group.match).length }));
    const maxLength = Math.max(1, ...lengthGroups.map(group => group.count));
    const totalSec = lengths.reduce((sum, sec) => sum + sec, 0);
    const fmtLen = sec => {
      const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
      const pad = n => String(n).padStart(2, "0");
      return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
    };
    const avgOf = period => {
      const scores = (period === "anpu" ? DATA.anpuWorks : DATA.zhangxuanWorks)
        .map(work => scoreOf(getReview(work))).filter(score => score !== null);
      return scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : "—";
    };
    const zxAvg = avgOf("zhangxuan"), apAvg = avgOf("anpu");
    box.innerHTML = `
      <div class="viz-grid">
        <section class="viz-card">
          <p class="eyebrow">SCORE DISTRIBUTION · ${L("曲目分佈", "曲目分佈")}</p>
          <h4>${L("已評", "已評")} ${ratedCount} ${L("首曲目的分數落點", "首曲目的分數落點")}</h4>
          <div class="viz-bars">${buckets.map((count, index) => `
            <div class="viz-bar-row"><span>${labels[index]}</span><div class="viz-bar"><i style="width:${count / maxBucket * 100}%"></i></div><b>${count}</b></div>`).join("")}</div>
        </section>
        <section class="viz-card">
          <p class="eyebrow">TRACK LENGTH · ${L("曲目时长", "曲目時長")}</p>
          <h4>${L("本期", "本期")} ${lengths.length} ${L("首曲目的时长落点", "首曲目的時長落點")}</h4>
          <div class="viz-lengths">${lengthGroups.map(group => `
            <div class="viz-bar-row"><span>${group.label}</span><div class="viz-bar"><i style="width:${group.count / maxLength * 100}%"></i></div><b>${group.count}</b></div>`).join("")}</div>
          ${lengths.length ? `<p class="viz-foot">${L("总时长", "總時長")} ${fmtLen(totalSec)} · ${L("平均", "平均")} ${fmtLen(Math.round(totalSec / lengths.length))}</p>` : ""}
        </section>
        <section class="viz-card">
          <p class="eyebrow">PERIOD COMPARE · ${L("時期對比", "時期對比")}</p>
          <h4>${L("兩個時期的專輯平均分", "兩個時期的專輯平均分")}</h4>
          <div class="viz-compare">
            <div><span>${L("張懸時期", "張懸時期")} <small>2006–2012</small></span><strong>${zxAvg}</strong><div class="viz-bar"><i style="width:${zxAvg === "—" ? 0 : Number(zxAvg) * 10}%"></i></div></div>
            <div><span>${L("安溥時期", "安溥時期")} <small>2022</small></span><strong>${apAvg}</strong><div class="viz-bar"><i class="is-warm" style="width:${apAvg === "—" ? 0 : Number(apAvg) * 10}%"></i></div></div>
          </div>
          <a class="viz-link" href="compare.html">${L("前往雙時期對照 →", "前往雙時期對照 →")}</a>
        </section>
      </div>`;
    if (!isTraditional()) applyLanguage();
  }

  // ---------- 双时期合辑海报 ----------
  let posterBlob = null, posterURL = "";
  function loadCover(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("cover load failed"));
      image.src = window.posterCoverData && window.posterCoverData[src] ? window.posterCoverData[src] : src;
    });
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  async function createDualPosterBlob() {
    const canvas = document.createElement("canvas");
    const width = 1080, height = 1440;
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#181311"); bg.addColorStop(0.55, "#161419"); bg.addColorStop(1, "#1b1a21");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#d9b18a";
    ctx.beginPath(); ctx.arc(940, 130, 260, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c49d9d";
    ctx.beginPath(); ctx.arc(120, 1360, 240, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(244,237,229,0.16)"; ctx.lineWidth = 2;
    roundRect(ctx, 34, 34, width - 68, height - 68, 42); ctx.stroke();

    const favorites = allFavorites();
    const title = favorites.size ? L("双时期收藏辑", "雙時期收藏輯") : L("双时期档案辑", "雙時期檔案輯");
    ctx.fillStyle = "#d9b18a";
    ctx.font = '700 22px ui-monospace, monospace';
    ctx.fillText("ZHANG XUAN × ANPU · 2006 — 2022", 90, 108);
    ctx.fillStyle = "#f4ede5";
    ctx.font = '500 66px "Noto Serif SC", "Songti SC", "SimSun", serif';
    ctx.fillText(title, 88, 186);
    ctx.fillStyle = "#b9aea4";
    ctx.font = '400 24px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(L("從木吉他與城市，到拼貼與電子；同一個人的兩個名字。", "從木吉他與城市，到拼貼與電子；同一個人的兩個名字。"), 90, 232);

    const chosen = favorites.size
      ? ALL_WORKS.filter(work => favorites.has(work.id))
      : ALL_WORKS;
    const ordered = [...chosen.filter(w => periodOfWork(w) === "zhangxuan"), ...chosen.filter(w => periodOfWork(w) === "anpu")].slice(0, 5);
    const covers = await Promise.all(ordered.map(async work => ({ work, image: await loadCover(work.image) })));
    const cardW = 172, cardH = 172, gap = 16;
    const totalW = covers.length * cardW + (covers.length - 1) * gap;
    const startX = (width - totalW) / 2;
    covers.forEach(({ work, image }, index) => {
      const x = startX + index * (cardW + gap), y = 290;
      ctx.save();
      roundRect(ctx, x, y, cardW, cardH, 18); ctx.clip();
      ctx.drawImage(image, x, y, cardW, cardH);
      ctx.restore();
      ctx.strokeStyle = favorites.has(work.id) ? (work.color || "#d9b18a") : "rgba(244,237,229,0.22)";
      ctx.lineWidth = favorites.has(work.id) ? 3 : 1;
      roundRect(ctx, x, y, cardW, cardH, 18); ctx.stroke();
      ctx.fillStyle = "#e8ddd2";
      ctx.font = '700 18px ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillText(work.date, x + cardW / 2, y + cardH + 30);
      ctx.fillStyle = periodOfWork(work) === "anpu" ? "#c49d9d" : "#9f9187";
      ctx.font = '400 14px "Noto Sans SC", sans-serif';
      ctx.fillText(periodOfWork(work) === "anpu" ? "ANPU" : "ZX", x + cardW / 2, y + cardH + 52);
      ctx.textAlign = "left";
    });

    const rated = ALL_WORKS.map(work => scoreOf(getReview(work))).filter(score => score !== null);
    const avg = rated.length ? (rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(2) : "—";
    const ratedTracks = ratedTrackEntries().length;
    const stats = [
      [String(favorites.size) + " / " + ALL_WORKS.length, L("收藏專輯", "收藏專輯")],
      [String(rated.length) + " / " + ALL_WORKS.length, L("已評專輯", "已評專輯")],
      [avg, L("專輯均分", "專輯均分")],
      [String(ratedTracks), L("已評曲目", "已評曲目")]
    ];
    stats.forEach(([value, label], index) => {
      const x = 90 + index * 228;
      ctx.strokeStyle = "rgba(244,237,229,0.16)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, 580); ctx.lineTo(x + 196, 580); ctx.stroke();
      ctx.fillStyle = index === 2 ? "#c49d9d" : "#f4ede5";
      ctx.font = '600 38px Georgia, serif';
      ctx.fillText(value, x, 644);
      ctx.fillStyle = "#a99b91";
      ctx.font = '400 18px "Noto Sans SC", sans-serif';
      ctx.fillText(label, x, 680);
    });

    const summary = L("五張錄音室專輯，橫跨十六年的兩個名字；所有收藏與評分都留在這份時間檔案裡。", "五張錄音室專輯，橫跨十六年的兩個名字；所有收藏與評分都留在這份時間檔案裡。");
    ctx.fillStyle = "#cfc3b8";
    ctx.font = '400 25px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    let line = "", y = 790;
    for (const char of summary) {
      if (ctx.measureText(line + char).width > 880) { ctx.fillText(line, 90, y); line = char; y += 40; }
      else line += char;
    }
    if (line) ctx.fillText(line, 90, y);

    const names = [["張懸時期", "My Life Will... / 親愛的…我還不知道 / 城市 / 神的遊戲"], ["安溥時期", "9522"]];
    names.forEach(([heading, detail], index) => {
      const yy = 1010 + index * 118;
      ctx.fillStyle = index === 0 ? "#d9b18a" : "#c49d9d";
      ctx.font = '700 20px ui-monospace, monospace';
      ctx.fillText(index === 0 ? "01 · ZHANG XUAN · 2006—2012" : "02 · ANPU · 2022", 90, yy);
      ctx.fillStyle = "#f4ede5";
      ctx.font = '500 30px "Noto Serif SC", serif';
      ctx.fillText(L(heading === "張懸時期" ? "张悬时期" : "安溥时期", heading), 90, yy + 42);
      ctx.fillStyle = "#a99b91";
      ctx.font = '400 18px "Noto Sans SC", sans-serif';
      ctx.fillText(detail, 90, yy + 72);
    });

    ctx.strokeStyle = "rgba(244,237,229,0.16)";
    ctx.beginPath(); ctx.moveTo(90, 1290); ctx.lineTo(width - 90, 1290); ctx.stroke();
    ctx.fillStyle = "#f4ede5";
    ctx.font = '500 24px "Noto Serif SC", serif';
    ctx.fillText(L("张悬与安溥 · 双时期档案", "張懸與安溥 · 雙時期檔案"), 90, 1342);
    ctx.fillStyle = "#9f9187"; ctx.textAlign = "right";
    ctx.font = '400 18px "Noto Sans SC", sans-serif';
    ctx.fillText("Groupies", width - 90, 1342);
    ctx.textAlign = "left";

    return new Promise((resolve, reject) => {
      try { canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("toBlob failed")), "image/png"); }
      catch (error) { reject(error); }
    });
  }
  function showPoster(blob, title, fileName, eyebrow) {
    const dialog = $("#posterDialog");
    const preview = $("#posterPreview");
    const download = $("#downloadPoster");
    if (!dialog || !preview) return;
    if (posterURL) URL.revokeObjectURL(posterURL);
    posterBlob = blob;
    posterURL = URL.createObjectURL(blob);
    const status = $("#posterStatus");
    if (CORE) {
      CORE.showGeneratedPoster(blob, title, fileName, eyebrow);
    } else {
      $("#posterDialogEyebrow").textContent = eyebrow;
      $("#posterDialogTitle").textContent = title;
      if (status) status.textContent = L("海報已生成，可以下載儲存。", "海報已生成，可以下載儲存。");
      preview.src = posterURL; preview.alt = title;
      if (download) download.disabled = false;
      if (!dialog.open) dialog.showModal();
    }
    applyLanguage();
  }
  async function generateDualPoster() {
    const status = $("#posterStatus");
    const dialog = $("#posterDialog");
    const preview = $("#posterPreview");
    const download = $("#downloadPoster");
    if (status) status.textContent = L("正在生成雙時期合輯海報…", "正在生成雙時期合輯海報…");
    if (preview) preview.removeAttribute("src");
    if (download) download.disabled = true;
    if (dialog && !dialog.open) dialog.showModal();
    try {
      const blob = await createDualPosterBlob();
      showPoster(blob, L("雙時期合輯海報", "雙時期合輯海報"), ` ZhangXuan-Anpu-${L("合輯海報", "合輯海報")}.png`.trim(), "DUAL PERIOD ARCHIVE");
    } catch (error) {
      console.error(error);
      if (status) status.textContent = L("海報生成失敗，請檢查封面資料。", "海報生成失敗，請檢查封面資料。");
    }
  }

  // ---------- 对照页渲染 ----------
  function renderComparePage() {
    if (PERIOD !== "compare") return;
    renderTimeline();
    renderArchiveOverview();
    if (!isTraditional()) applyLanguage();
  }
  function renderTimeline() {
    const box = $("#compareTimeline");
    if (!box) return;
    const nodes = ALL_WORKS.map(work => {
      const review = getReview(work);
      const score = scoreOf(review);
      const fav = allFavorites().has(work.id);
      const p = periodOfWork(work);
      const musicAction = work.neteaseUrl
        ? `<a href="${esc(work.neteaseUrl)}" target="_blank" rel="noopener noreferrer">${L("网易云音乐", "網易雲音樂")} ↗</a>`
        : "";
      return { work, review, score, fav, p, musicAction };
    }).sort((a, b) => Number(a.work.date) - Number(b.work.date));
    box.innerHTML = nodes.map(({ work, score, fav, p, musicAction }, index) => `
      <li class="axis-node is-${p}" style="--node-color:${esc(work.color || "#d9b18a")}">
        <span class="axis-year">${esc(work.date)}</span>
        <span class="axis-dot" aria-hidden="true"></span>
        <div class="axis-card">
          <div class="axis-thumb"><img src="${esc(work.image)}" alt="${esc(work.title)}" loading="lazy"></div>
          <div class="axis-body">
            <span class="axis-tag">${esc(periodName(p))} · ${pad2(index + 1)} / ${pad2(nodes.length)}</span>
            <h3>《${esc(work.title)}》</h3>
            <p>${esc(work.concept)}</p>
            <div class="axis-meta">
              <span>${getTrackItems(work).length} ${L("首曲目", "首曲目")}</span>
              ${score !== null ? `<span class="axis-score">${fmtScore(score)}</span>` : ""}
              ${fav ? `<span class="axis-fav">♥ ${L("已收藏", "已收藏")}</span>` : ""}
            </div>
            <div class="axis-tags">${(work.tags || []).slice(0, 4).map(tag => `<span>${esc(tag)}</span>`).join("")}</div>
            <div class="axis-actions">
              <a href="${esc(workUrl(work, "review"))}">${L("開啟評分", "開啟評分")} →</a>
              <a href="${esc(workUrl(work, "story"))}">${L("背景故事", "背景故事")}</a>
              ${musicAction}
            </div>
          </div>
        </div>
      </li>`).join("");
  }
  function renderArchiveOverview() {
    const favBox = $("#archiveOverview");
    if (favBox) {
      const favorites = allFavorites();
      const scores = ALL_WORKS.map(work => scoreOf(getReview(work))).filter(score => score !== null);
      const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : "—";
      const bestNew = ALL_WORKS.filter(work => {
        const r = getReview(work); return r && r.bestNew && scoreOf(r) !== null;
      }).length;
      const ratedTracks = ratedTrackEntries().length;
      const totalTracks = allTrackEntries().length;
      const percent = totalTracks ? Math.round(ratedTracks / totalTracks * 100) : 0;
      const remaining = Math.max(0, totalTracks - ratedTracks);
      const nextWork = ALL_WORKS.find(work => {
        const review = getReview(work);
        return review && review.tracks.some(value => !value);
      }) || ALL_WORKS[0];
      const items = [
        [String(favorites.size) + " / " + ALL_WORKS.length, L("收藏專輯", "收藏專輯"), favorites.size === ALL_WORKS.length ? "is-done" : ""],
        [String(scores.length) + " / " + ALL_WORKS.length, L("已評專輯", "已評專輯"), ""],
        [avg, L("已評專輯均分", "已評專輯均分"), ""],
        [String(bestNew), "BEST NEW", ""]
      ];
      favBox.innerHTML = `
        <div class="overview-card is-primary">
          <strong>${ratedTracks} / ${totalTracks}</strong>
          <span>${L("已評曲目 · 檔案完成度", "已評曲目 · 檔案完成度")} ${percent}%</span>
          <div class="overview-progress"><i style="width:${percent}%"></i></div>
          <div class="overview-primary-foot">
            <span>${remaining ? L("再評", "再評") + " " + remaining + " " + L("首即可完成", "首即可完成") : L("全部曲目已評分 ✓", "全部曲目已評分 ✓")}</span>
            <a href="${esc(workUrl(nextWork, "review"))}">${L("繼續打分", "繼續打分")} →</a>
          </div>
        </div>
        ${items.map(([value, label, modifier]) => `<div class="overview-card ${modifier}"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("")}`;
    }
    const listBox = $("#archiveFavorites");
    if (listBox) {
      const favorites = allFavorites();
      const collected = ALL_WORKS.filter(work => favorites.has(work.id));
      listBox.innerHTML = collected.length ? collected.map(work => {
        const p = periodOfWork(work);
        const score = scoreOf(getReview(work));
        const state = score !== null
          ? `<i class="state-tag ${p === "anpu" ? "is-ap" : "is-rated"}">${L("已評", "已評")}</i>`
          : `<i class="state-tag is-unrated">${L("未評", "未評")}</i>`;
        return `<a class="archive-chip ${p === "anpu" ? "is-ap" : ""}" href="${esc(workUrl(work, "review"))}" style="--chip-color:${esc(work.color || "#d9b18a")}">
          <img src="${esc(work.image)}" alt=""><span><b>${esc(work.title)}</b><small>${esc(periodName(p))} · ${esc(work.date)}${score !== null ? " · " + fmtScore(score) : ""} ${state}</small></span>
        </a>`;
      }).join("") : `<p class="archive-empty">${L("還沒有收藏任何專輯。到任一時期的作品卡按「收藏」，就會出現在這裡。", "還沒有收藏任何專輯。到任一時期的作品卡按「收藏」，就會出現在這裡。")}</p>`;
    }
    const commentBox = $("#archiveComments");
    if (commentBox) {
      const comments = ALL_WORKS.map(work => ({ work, review: getReview(work) }))
        .filter(item => item.review && item.review.comment.trim());
      commentBox.innerHTML = comments.length ? comments.map(({ work, review }) => `
        <article class="comment-card ${periodOfWork(work) === "anpu" ? "is-ap" : ""}" id="comment-${esc(work.id)}" style="--chip-color:${esc(work.color || "#d9b18a")}">
          <div class="comment-head">
            <img src="${esc(work.image)}" alt="">
            <div><span>${esc(periodName(periodOfWork(work)))} · ${esc(work.date)}</span><h4>《${esc(work.title)}》</h4></div>
            <strong>${fmtScore(scoreOf(review))}</strong>
          </div>
          <p>${esc(review.comment.trim())}</p>
          <a href="${esc(workUrl(work, "review"))}">${L("編輯評分", "編輯評分")} →</a>
        </article>`).join("") : `<p class="archive-empty">${L("還沒有寫下短評。", "還沒有寫下短評。")}</p>`;
    }
    const topBox = $("#archiveTop");
    if (topBox) {
      const allRated = ratedTrackEntries();
      const top = allRated.filter(entry => topScope === "all" || entry.period === topScope).slice(0, 10);
      const min = top.length ? Math.min(...top.map(entry => entry.score)) : 0;
      const max = top.length ? Math.max(...top.map(entry => entry.score)) : 0;
      const barWidth = score => max === min ? 100 : 25 + (score - min) / (max - min) * 75;
      topBox.innerHTML = top.length ? `<ol class="top-list is-archive">${top.map((entry, order) => {
        const hasComment = Boolean(getReview(entry.work)?.comment.trim());
        const isAp = entry.period === "anpu";
        return `
          <li class="top-row ${order < 3 ? "is-top3" : ""} ${isAp ? "is-ap" : ""}">
            <span class="top-rank">${pad2(order + 1)}</span>
            <div class="top-copy"><strong>${esc(entry.title)}${hasComment ? `<a class="note-badge" href="#comment-${esc(entry.work.id)}" title="${L("查看短評", "查看短評")}">✎ ${L("短評", "短評")}</a>` : ""}</strong><small><i class="period-dot ${isAp ? "is-ap" : ""}"></i>《${esc(entry.work.title)}》 · ${esc(periodName(entry.period))}</small></div>
            <div class="top-bar"><i style="width:${barWidth(entry.score).toFixed(1)}%"></i></div>
            <span class="top-score">${fmtScore(entry.score)}</span>
            <span class="top-arrow" aria-hidden="true">→</span>
            <a class="top-row-hit" href="${esc(workUrl(entry.work, "review"))}" aria-label="${esc(entry.title)} · ${L("開啟評分", "開啟評分")}"></a>
          </li>`;
      }).join("")}</ol>` : `<p class="archive-empty">${L("這個範圍還沒有已評曲目。為曲目打分後，跨時期的 Top 10 會出現在這裡。", "這個範圍還沒有已評曲目。為曲目打分後，跨時期的 Top 10 會出現在這裡。")}</p>`;
    }
    $$("[data-top-scope]").forEach(button => {
      const active = button.dataset.topScope === topScope;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  // ---------- JSON 备份 ----------
  function exportBackup() {
    const payload = {
      app: "period-archive",
      version: 1,
      exportedAt: new Date().toISOString(),
      traditionalCopy: isTraditional(),
      periods: {}
    };
    ["zhangxuan", "anpu"].forEach(period => {
      payload.periods[period] = {
        favorites: [...loadFavorites(period)],
        reviews: loadReviews(period),
        author: (() => { try { return localStorage.getItem(KEY.author(period)) || ""; } catch { return ""; } })()
      };
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `period-archive-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    const status = $("#backupStatus");
    if (status) status.textContent = L("已匯出備份檔，包含兩個時期的收藏、評分與署名。", "已匯出備份檔，包含兩個時期的收藏、評分與署名。");
  }
  function importBackup(file) {
    const status = $("#backupStatus");
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(String(reader.result)); }
      catch { if (status) status.textContent = L("匯入失敗：檔案不是有效的 JSON。", "匯入失敗：檔案不是有效的 JSON。"); return; }
      if (!data || data.app !== "period-archive" || !data.periods) {
        if (status) status.textContent = L("匯入失敗：不是本檔案的備份資料。", "匯入失敗：不是本檔案的備份資料。");
        return;
      }
      if (!window.confirm(L("匯入將覆蓋目前兩個時期的收藏與評分，確定繼續？", "匯入將覆蓋目前兩個時期的收藏與評分，確定繼續？"))) return;
      ["zhangxuan", "anpu"].forEach(period => {
        const source = data.periods[period] || {};
        const validIds = new Set((period === "anpu" ? DATA.anpuWorks : DATA.zhangxuanWorks).map(w => w.id));
        const favorites = new Set(Array.isArray(source.favorites) ? source.favorites.filter(id => validIds.has(id)) : []);
        saveFavorites(period, favorites);
        const reviews = source.reviews && typeof source.reviews === "object" && !Array.isArray(source.reviews) ? source.reviews : {};
        saveReviews(period, reviews);
        try { localStorage.setItem(KEY.author(period), String(source.author || "")); } catch {}
      });
      if (typeof data.traditionalCopy === "boolean") {
        try { localStorage.setItem(KEY.traditional, data.traditionalCopy ? "1" : "0"); } catch {}
      }
      applyLanguage();
      renderDiscover(); renderRatingsViz(); renderComparePage();
      document.dispatchEvent(new CustomEvent("archive:data-change"));
      if (status) status.textContent = L("匯入完成，兩個時期的收藏與評分已恢復。", "匯入完成，兩個時期的收藏與評分已恢復。");
    };
    reader.readAsText(file, "utf-8");
  }
  function clearAllData() {
    if (!window.confirm(L("確定清空兩個時期的全部收藏與評分？此動作無法復原。", "確定清空兩個時期的全部收藏與評分？此動作無法復原。"))) return;
    ["zhangxuan", "anpu"].forEach(period => {
      saveFavorites(period, new Set());
      saveReviews(period, {});
      try { localStorage.removeItem(KEY.author(period)); } catch {}
    });
    renderDiscover(); renderRatingsViz(); renderComparePage();
    document.dispatchEvent(new CustomEvent("archive:data-change"));
    const status = $("#backupStatus");
    if (status) status.textContent = L("已清空兩個時期的收藏與評分。", "已清空兩個時期的收藏與評分。");
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    $$(".scope-btn").forEach(button => button.addEventListener("click", () => {
      discoverScope = button.dataset.scope === "current" ? "current" : "all";
      $$(".scope-btn").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      renderDiscover();
    }));
    document.addEventListener("click", event => {
      const random = event.target.closest('[data-random-pick]');
      if (random) {
        const pool = trackPool();
        if (!pool.length) return;
        let next = pool[Math.floor(Math.random() * pool.length)];
        if (pool.length > 1 && (next.work.id + ":" + next.index) === lastRandomKey) {
          next = pool[(pool.indexOf(next) + 1) % pool.length];
        }
        lastRandomKey = next.work.id + ":" + next.index;
        renderDiscover();
        return;
      }
      const scopeBtn = event.target.closest("[data-top-scope]");
      if (scopeBtn) {
        topScope = scopeBtn.dataset.topScope || "all";
        renderArchiveOverview();
        return;
      }
      if (event.target.closest('[data-action="archive-poster"]') || event.target.closest("#dualPosterBtn")) {
        event.preventDefault();
        generateDualPoster();
        return;
      }
      if (event.target.closest("#exportBtn")) exportBackup();
      if (event.target.closest("#importBtn")) { const input = $("#importFile"); if (input) input.click(); }
      if (event.target.closest("#clearAllBtn")) clearAllData();
    });
    const importFile = $("#importFile");
    if (importFile) importFile.addEventListener("change", () => { importBackup(importFile.files[0]); importFile.value = ""; });
    const download = $("#downloadPoster");
    if (download) {
      download.addEventListener("click", () => {
        if (!posterBlob || !posterURL || CORE) return;
        const link = document.createElement("a");
        link.href = posterURL;
        link.download = `ZhangXuan-Anpu-${L("合輯海報", "合輯海報")}.png`;
        document.body.appendChild(link); link.click(); link.remove();
      });
    }
    const closePoster = $("#closePosterDialog");
    if (closePoster) closePoster.addEventListener("click", () => $("#posterDialog").close());
    const posterDialog = $("#posterDialog");
    if (posterDialog) {
      posterDialog.addEventListener("click", event => { if (event.target === posterDialog) posterDialog.close(); });
    }

    // 键盘快捷键
    document.addEventListener("keydown", event => {
      const target = event.target;
      const typing = target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable);
      if (event.key === "Escape") {
        $$("dialog[open]").forEach(dialog => dialog.close());
        return;
      }
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "/") {
        const search = $("#searchInput");
        if (search && !search.closest("[hidden]")) { event.preventDefault(); search.focus(); }
      } else if (event.key === "r" || event.key === "R") {
        const section = $("#discover");
        if (section) {
          event.preventDefault();
          document.querySelector('[data-random-pick]')?.click();
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } else if (["1", "2", "3"].includes(event.key) && CORE) {
        const buttons = $$(".view-button");
        const button = buttons[Number(event.key) - 1];
        if (button) { event.preventDefault(); button.click(); }
      }
    });

    document.addEventListener("archive:render", () => { renderRatingsViz(); renderDiscover(); });
    document.addEventListener("archive:data-change", () => { renderDiscover(); renderRatingsViz(); renderComparePage(); });
    document.addEventListener("archive:language-change", () => { renderDiscover(); renderRatingsViz(); renderComparePage(); });
  }

  // ---------- 初始化 ----------
  setupLanguage();
  bindEvents();
  renderDiscover();
  renderRatingsViz();
  renderComparePage();
})();
