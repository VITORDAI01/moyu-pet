const STATES = [
  { label: "摸鱼中", base: 58, image: "./assets/mascot-moyu.png" },
  { label: "装忙中", base: 48, image: "./assets/mascot-busy.png" },
  { label: "工作中", base: 28, image: "./assets/mascot-working.png" },
  { label: "精神离岗", base: 70, image: "./assets/mascot-away.png" }
];

const QUIPS = [
  "当前适合低强度假装忙碌。",
  "鼠标移动频率良好，职场存活率上升。",
  "距离下班越近，灵魂加载越快。",
  "建议打开一个表格，获得天然防护。",
  "今日状态稳定，适合写一点无害的小工具。",
  "正在把发呆转换成需求沉淀。"
];

const EXCUSES = [
  "我在确认数据口径，马上同步。",
  "这块我先做一版方案，等下发你看。",
  "刚刚在排查一个边界情况。",
  "我把流程重新梳理了一下，避免后面返工。",
  "我在看历史数据，找一下规律。",
  "我先把需求拆一下，避免漏掉边界。",
  "我在等上游数据刷新，刷新后马上处理。",
  "这个点我再和相关同学确认一下。",
  "我在补一下文档，方便后面交接。",
  "我先把当前结论整理成一版。",
  "我在复核字段映射，怕口径不一致。",
  "这个问题我刚定位到一个可能原因。",
  "我先做个小验证，确认方案可行。",
  "我在整理今天的进度和风险点。",
  "我把几个异常样本拉出来看一下。",
  "这个接口返回有点不稳定，我再观察一下。",
  "我在对比新旧版本的差异。",
  "我先把流程图补一下，后面沟通更清楚。",
  "我在看日志，确认是不是偶发问题。",
  "我把优先级重新排一下，先处理影响大的。",
  "这块我准备做个简短总结发群里。",
  "我在确认权限配置，避免线上访问问题。",
  "我先把表格里的异常项筛一遍。",
  "我在等对方确认时间点，确认后继续推进。",
  "我把几个方案的利弊对比一下。",
  "我在检查导出结果有没有缺字段。",
  "这个需求我先按 MVP 口径收敛一下。",
  "我在补充测试用例，避免后面回归。",
  "我先看一下有没有现成组件可以复用。",
  "我在确认命名规范，避免后面维护成本高。",
  "我把这块数据重新跑一遍交叉验证。",
  "我在查一个历史提交，看看当时为什么这么做。",
  "我先把风险点列出来，等下同步。",
  "我在看监控曲线，确认有没有异常波动。",
  "我把几个待确认项整理成清单。",
  "这个点我需要再压测一下结果。",
  "我在确认环境变量是不是一致。",
  "我先把相关链接和资料收集一下。",
  "我在看用户反馈里有没有类似 case。",
  "我把报表口径和业务口径再对一下。",
  "我在处理一个格式兼容问题。",
  "我先把结论写成可执行项。",
  "我在确认这个改动会不会影响下游。",
  "我把当前状态更新到任务里。",
  "我在核对时间范围，避免统计偏差。",
  "我先把重复数据清理一下。",
  "我在看依赖版本有没有潜在冲突。",
  "我把这块拆成两步推进，风险小一点。",
  "我在检查截图和实际数据是否一致。",
  "我先把今天能交付的部分收口。",
  "我在确认这个异常是不是缓存导致的。",
  "我把沟通记录整理一下，方便追踪。",
  "我在做最后一轮自查，确认没遗漏。"
];

let stateIndex = 0;
let currentScore = 82;
let settings = loadSettings();

const app = document.getElementById("app");
const scoreBadge = document.getElementById("scoreBadge");
const modeLabel = document.getElementById("modeLabel");
const clockLabel = document.getElementById("clockLabel");
const dayProgress = document.getElementById("dayProgress");
const quipText = document.getElementById("quipText");
const mascotImg = document.getElementById("mascotImg");
const scoreRing = document.getElementById("scoreRing");
const scoreTone = document.getElementById("scoreTone");
const excuseBtn = document.getElementById("excuseBtn");
const bossBtn = document.getElementById("bossBtn");
const backBtn = document.getElementById("backBtn");
const closeBtn = document.getElementById("closeBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const settingsCloseBtn = document.getElementById("settingsCloseBtn");
const offWorkInput = document.getElementById("offWorkInput");
const chooseFileBtn = document.getElementById("chooseFileBtn");
const bossFileLabel = document.getElementById("bossFileLabel");
const fileBackBtn = document.getElementById("fileBackBtn");

function loadSettings() {
  const fallback = {
    offWorkTime: "18:00",
    bossFilePath: "",
    bossHits: 0,
    bossHitDate: todayKey(),
    bossFocusSeconds: 0,
    bossSessionStartedAt: null
  };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem("moyu-settings")) };
  } catch {
    return fallback;
  }
}

function saveSettings() {
  localStorage.setItem("moyu-settings", JSON.stringify(settings));
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function normalizeDailySettings(now = new Date()) {
  const key = todayKey(now);
  if (settings.bossHitDate === key) return;
  settings.bossHitDate = key;
  settings.bossHits = 0;
  settings.bossFocusSeconds = 0;
  settings.bossSessionStartedAt = null;
  saveSettings();
}

function startBossSession() {
  if (settings.bossSessionStartedAt) return;
  settings.bossSessionStartedAt = Date.now();
  saveSettings();
}

function finishBossSession() {
  if (!settings.bossSessionStartedAt) return;
  const durationSeconds = Math.max(0, Math.round((Date.now() - settings.bossSessionStartedAt) / 1000));
  settings.bossFocusSeconds = (settings.bossFocusSeconds || 0) + durationSeconds;
  settings.bossSessionStartedAt = null;
  saveSettings();
}

function renderSettings() {
  offWorkInput.value = settings.offWorkTime;
  bossFileLabel.textContent = settings.bossFilePath || "未选择文件";
}

function offWorkDate(now) {
  const [hours, minutes] = settings.offWorkTime.split(":").map(Number);
  const end = new Date(now);
  end.setHours(hours || 18, minutes || 0, 0, 0);
  return end;
}

function workdayProgress(now) {
  const start = new Date(now);
  start.setHours(9, 0, 0, 0);
  const end = offWorkDate(now);
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}

function hoursUntilOffWork(now) {
  return Math.max(0, (offWorkDate(now) - now) / 3600000);
}

function timeToLeave(now) {
  const end = offWorkDate(now);
  const diff = Math.max(0, end - now);
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

function randomFrom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function calculateMoyuScore(now) {
  const state = STATES[stateIndex];
  const hour = now.getHours() + now.getMinutes() / 60;
  const progress = workdayProgress(now);
  const weekday = now.getDay();
  const afterLunchBoost = hour >= 13 && hour <= 15 ? 8 : 0;
  const fridayBoost = weekday === 5 ? 12 : 0;
  const lateDayBoost = progress > 60 ? (progress - 60) * 0.32 : 0;
  const nearOffWorkBoost = hoursUntilOffWork(now) <= 1.5 ? 12 : 0;
  const morningPenalty = hour < 10.5 ? -8 : 0;
  const bossPressure = Math.min(settings.bossHits || 0, 5) * 3;
  const bossFocusMinutes = (settings.bossFocusSeconds || 0) / 60;
  const bossFocusPenalty = Math.min(bossFocusMinutes * 0.45, 18);
  const rhythm = Math.sin(now.getTime() / 480000) * 4;

  return Math.round(
    clamp(
      state.base +
        afterLunchBoost +
        fridayBoost +
        lateDayBoost +
        nearOffWorkBoost +
        morningPenalty +
        bossPressure +
        -bossFocusPenalty +
        rhythm,
      8,
      99
    )
  );
}

function updateState(now) {
  const hour = now.getHours() + now.getMinutes() / 60;
  const progress = workdayProgress(now);
  const hoursLeft = hoursUntilOffWork(now);
  const bossHits = settings.bossHits || 0;
  const bossFocusMinutes = (settings.bossFocusSeconds || 0) / 60;

  if (bossFocusMinutes >= 15 && currentScore < 58) {
    stateIndex = 2;
  } else if (bossHits >= 4 || (progress >= 88 && currentScore >= 75)) {
    stateIndex = 3;
  } else if (bossHits >= 1 || (hour >= 10.5 && hour < 12)) {
    stateIndex = 1;
  } else if ((hour >= 13 && hour <= 15.5) || hoursLeft <= 1.5 || progress >= 68) {
    stateIndex = 0;
  } else {
    stateIndex = 2;
  }
}

function updateScore(now = new Date()) {
  updateState(now);
  const state = STATES[stateIndex];
  currentScore = calculateMoyuScore(now);
  scoreBadge.textContent = `${currentScore}%`;
  modeLabel.textContent = state.label;
  scoreRing.style.setProperty("--score", `${currentScore}%`);
  scoreTone.textContent = scoreMessage(currentScore);
  if (mascotImg.getAttribute("src") !== state.image) mascotImg.src = state.image;
}

function scoreMessage(score) {
  if (score >= 85) return "灵魂已靠近下班出口";
  if (score >= 70) return "适合低强度假装忙碌";
  if (score >= 50) return "保持表面在线即可";
  return "暂时还像个认真员工";
}

function tick() {
  const now = new Date();
  normalizeDailySettings(now);
  clockLabel.textContent = timeToLeave(now);
  dayProgress.style.width = `${workdayProgress(now)}%`;
  updateScore(now);
}

excuseBtn.addEventListener("click", () => {
  quipText.textContent = randomFrom(EXCUSES);
});

bossBtn.addEventListener("click", () => {
  enterBossMode();
});

backBtn.addEventListener("click", () => {
  window.moyu.toggleBossMode();
});

fileBackBtn.addEventListener("click", () => {
  window.moyu.backFromFile();
});

closeBtn.addEventListener("click", () => {
  window.moyu.close();
});

settingsBtn.addEventListener("click", () => {
  settingsPanel.classList.toggle("open");
});

settingsCloseBtn.addEventListener("click", () => {
  settingsPanel.classList.remove("open");
});

offWorkInput.addEventListener("change", () => {
  settings.offWorkTime = offWorkInput.value || "18:00";
  saveSettings();
  tick();
});

chooseFileBtn.addEventListener("click", async () => {
  const filePath = await window.moyu.chooseBossFile();
  if (!filePath) return;
  settings.bossFilePath = filePath;
  saveSettings();
  renderSettings();
});

function enterBossMode() {
  normalizeDailySettings();
  settings.bossHits += 1;
  saveSettings();
  startBossSession();
  window.moyu.toggleBossMode({
    fullscreen: true,
    filePath: settings.bossFilePath
  });
}

window.moyu.onModeChange((mode) => {
  if (mode === "pet") {
    finishBossSession();
    tick();
  }
  app.classList.toggle("boss-mode", mode === "boss");
  app.classList.toggle("file-back-mode", mode === "file-back");
  app.classList.toggle("pet-mode", mode === "pet");
  settingsPanel.classList.remove("open");
});

window.moyu.onBossShortcut(() => {
  enterBossMode();
});

renderSettings();
tick();
setInterval(tick, 15000);
setInterval(() => {
  if (app.classList.contains("pet-mode")) quipText.textContent = randomFrom(QUIPS);
}, 45000);
