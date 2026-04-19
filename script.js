const STORAGE_KEY = "earnYourSkyData";

const constellationPool = [
  {
    name: "Orion",
    width: 800,
    height: 800,
    stars: [
      { x: 255, y: 125 },
      { x: 395, y: 55  },
      { x: 460, y: 165 },
      { x: 350, y: 410 },
      { x: 380, y: 400 },
      { x: 430, y: 370 },
      { x: 515, y: 642 },
      { x: 280, y: 678 }
    ],
    connections: [
      [0, 1],
      [1, 2],
      [2, 5],
      [5, 6],
      [6, 7],
      [7, 3],
      [3, 0],
      [4, 5],
      [4, 3]
    ]
  },
  {
    name: "Aries",
    width: 800,
    height: 800,
    stars: [
      { x: 180, y: 260 },
      { x: 395, y: 300 },
      { x: 480, y: 330 },
      { x: 510, y: 395 }
    ],
    connections: [
      [0, 1],
      [1, 2],
      [2, 3]
    ]
  },
  {
    name: "Lyra",
    width: 800,
    height: 800,
    stars: [
      { x: 300, y: 325 },
      { x: 400, y: 300 },
      { x: 350, y: 450 },
      { x: 250, y: 475 },
      { x: 470, y: 260 },
      { x: 405, y: 217 }
    ],
    connections: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [1, 4],
      [4, 5],
      [5, 1]
    ]
  },
  {
    name: "Big Dipper",
    width: 800,
    height: 800,
    stars: [
      { x: 430, y: 260 },
      { x: 665, y: 300 },
      { x: 600, y: 430 },
      { x: 410, y: 390 },
      { x: 330, y: 200 },
      { x: 245, y: 145 },
      { x: 130, y: 140 }
    ],
    connections: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 5],
      [5, 6]
    ]
  },
  {
    name: "Cassiopeia",
    width: 800,
    height: 800,
    stars: [
      { x: 180, y: 180 },
      { x: 280, y: 275 },
      { x: 400, y: 250 },
      { x: 520, y: 420 },
      { x: 620, y: 295 }
    ],
    connections: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4]
    ]
  },
  {
    name: "Cancer",
    width: 800,
    height: 800,
    stars: [
      { x: 400, y: 250 },
      { x: 407, y: 390 },
      { x: 400, y: 450 },
      { x: 330, y: 530 },
      { x: 500, y: 560 }
    ],
    connections: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4]
    ]
  }
];

const constellationSections = {
  "Big Dipper":  { x: 22, y: 33, scale: 0.975 },
  "Cassiopeia":  { x: 62, y: 46, scale: 0.78 },
  "Orion":       { x: 87, y: 40, scale: 0.90 },
  "Aries":       { x: 63, y: 80, scale: 0.7125 },
  "Lyra":        { x: 14, y: 56, scale: 0.75 },
  "Cancer":      { x: 35, y: 58, scale: 0.675 }
};

let appData = loadAppData();

let activeMethod = "proof";
let state = "idle";
let session = {
  task: "",
  focusBreaks: 0,
  awaySeconds: 0,
  hiddenStartedAt: null,
  failed: false,
  completionMethod: ""
};

const MAX_BREAKS = 3;
const MAX_AWAY_SECONDS = 25;

// reveal state
let pendingReveal = null;
let pendingRevealTimeout = null;
let pendingRevealCleanupTimeout = null;

// intro state
let introStarted = false;

// DOM
const body = document.body;
const constellationLayer = document.getElementById("constellation-layer");
const sparkleLayer = document.getElementById("sparkle-layer");
const shootingStarLayer = document.getElementById("shooting-star-layer");
const starFieldFar = document.querySelector(".star-field-far");
const starFieldMid = document.querySelector(".star-field-mid");
const starFieldNear = document.querySelector(".star-field-near");
const dingSfx = document.getElementById("ding-sfx");

const introOverlay = document.getElementById("intro-overlay");
const introStars = document.getElementById("intro-stars");

const mainOverlay = document.getElementById("main-overlay");
const sessionOverlay = document.getElementById("session-overlay");
const statusOverlay = document.getElementById("status-overlay");

const taskInput = document.getElementById("task-input");
const beginSessionBtn = document.getElementById("begin-session-btn");
const setupError = document.getElementById("setup-error");

const focusTaskTitle = document.getElementById("focus-task-title");
const currentConstellationName = document.getElementById("currentConstellationName");
const currentProgressText = document.getElementById("currentProgressText");
const breakCount = document.getElementById("break-count");
const awayTime = document.getElementById("away-time");
const completeTaskBtn = document.getElementById("complete-task-btn");

const exitBtn = document.getElementById("exit-btn");
const exitModal = document.getElementById("exit-modal");
const stayBtn = document.getElementById("stay-btn");
const confirmExitBtn = document.getElementById("confirm-exit-btn");

const completionPage = document.getElementById("completion-page");
const proofTabBtn = document.getElementById("proof-tab-btn");
const reflectionTabBtn = document.getElementById("reflection-tab-btn");
const proofMethod = document.getElementById("proof-method");
const reflectionMethod = document.getElementById("reflection-method");
const proofUpload = document.getElementById("proof-upload");
const proofCaption = document.getElementById("proof-caption");
const reflectionText = document.getElementById("reflection-text");
const reflectionCount = document.getElementById("reflection-count");
const submitCheckinBtn = document.getElementById("submit-checkin-btn");
const completionError = document.getElementById("completion-error");

const processingScreen = document.getElementById("processing-screen");
const processingTitle = document.getElementById("processing-title");
const processingText = document.getElementById("processing-text");

const statusTitle = document.getElementById("status-title");
const statusMessage = document.getElementById("status-message");
const statusCloseBtn = document.getElementById("status-close-btn");

// init
normalizeSavedData();
populateBackgroundStars();
populateSparkles();
populateIntroStars();
renderSky();
updateIdleUI();
setMethod("proof");

setInterval(() => {
  if (Math.random() < 0.75) {
    launchShootingStar();
  }
}, 7500);

// listeners
beginSessionBtn.addEventListener("click", beginSession);
completeTaskBtn.addEventListener("click", openCompletionPage);
exitBtn.addEventListener("click", openExitModal);
stayBtn.addEventListener("click", closeExitModal);
confirmExitBtn.addEventListener("click", emergencyExit);

proofTabBtn.addEventListener("click", () => setMethod("proof"));
reflectionTabBtn.addEventListener("click", () => setMethod("reflection"));
reflectionText.addEventListener("input", updateReflectionCount);
submitCheckinBtn.addEventListener("click", submitCheckIn);
statusCloseBtn.addEventListener("click", returnToSky);

if (introOverlay) {
  introOverlay.addEventListener("click", startIntroSequence, { once: true });
}

document.addEventListener("visibilitychange", handleVisibilityChange);
document.addEventListener("keydown", handleDeveloperReset);
document.addEventListener("keydown", handleDeveloperAdvanceStar);
window.addEventListener("resize", debounce(() => {
  renderSky();
  populateSparkles();
  populateBackgroundStars();
  populateIntroStars();
}, 80));

function startIntroSequence() {
  if (introStarted) return;
  introStarted = true;

  body.classList.add("intro-started");

  setTimeout(() => {
    body.classList.add("intro-complete");
    if (introOverlay) {
      introOverlay.classList.add("hidden");
    }
  }, 1300);
}

function populateIntroStars() {
  if (!introStars) return;
  introStars.innerHTML = "";

  const count = 26;

  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    star.className = "intro-star";

    const r = Math.random();
    if (r < 0.12) {
      star.classList.add("bright");
    } else if (r < 0.45) {
      star.classList.add("small");
    } else {
      star.classList.add("tiny");
    }

    star.style.left = `${4 + Math.random() * 92}%`;
    star.style.top = `${6 + Math.random() * 78}%`;
    star.style.animationDelay = `${Math.random() * 2.8}s`;
    star.style.animationDuration = `${2.1 + Math.random() * 2.6}s`;

    introStars.appendChild(star);
  }
}

function loadAppData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (err) {
      console.warn("Could not parse saved data, resetting.");
    }
  }

  return {
    completedConstellations: [],
    currentConstellationIndex: 0,
    currentProgress: 0
  };
}

function saveAppData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function getConstellationByName(name) {
  return constellationPool.find(c => c.name === name) || null;
}

function isValidConstellation(obj) {
  return (
    obj &&
    typeof obj.name === "string" &&
    typeof obj.width === "number" &&
    typeof obj.height === "number" &&
    Array.isArray(obj.stars) &&
    Array.isArray(obj.connections)
  );
}

function normalizeSavedData() {
  if (!Array.isArray(appData.completedConstellations)) {
    appData.completedConstellations = [];
  }

  if (typeof appData.currentConstellationIndex !== "number" || Number.isNaN(appData.currentConstellationIndex)) {
    appData.currentConstellationIndex = 0;
  }

  if (typeof appData.currentProgress !== "number" || Number.isNaN(appData.currentProgress)) {
    appData.currentProgress = 0;
  }

  appData.completedConstellations = appData.completedConstellations
    .map(item => {
      if (typeof item === "string") return getConstellationByName(item);
      if (item && typeof item.name === "string") return getConstellationByName(item.name);
      return null;
    })
    .filter(Boolean);

  if (appData.currentConstellationIndex < 0) {
    appData.currentConstellationIndex = 0;
  }

  const current = getCurrentConstellation();
  if (!current) {
    appData.currentConstellationIndex = 0;
    appData.currentProgress = 0;
  } else {
    const maxProgress = current.stars.length;
    if (appData.currentProgress < 0 || appData.currentProgress > maxProgress) {
      appData.currentProgress = 0;
    }
  }

  saveAppData();
}

function getCurrentConstellation() {
  return constellationPool[appData.currentConstellationIndex % constellationPool.length];
}

function getCurrentConstellationGoal() {
  return getCurrentConstellation().stars.length;
}

function getProgressString() {
  return `${appData.currentProgress} / ${getCurrentConstellationGoal()}`;
}

function beginSession() {
  const task = taskInput.value.trim();

  if (!task) {
    setupError.textContent = "Please enter a specific task before beginning.";
    return;
  }

  setupError.textContent = "";
  session = {
    task,
    focusBreaks: 0,
    awaySeconds: 0,
    hiddenStartedAt: null,
    failed: false,
    completionMethod: ""
  };

  state = "session";
  body.classList.add("session-active");

  focusTaskTitle.textContent = task;
  breakCount.textContent = "Breaks: 0";
  awayTime.textContent = "Away: 0s";
  currentConstellationName.textContent = getCurrentConstellation().name;
  currentProgressText.textContent = getProgressString();

  mainOverlay.classList.remove("overlay-active");
  statusOverlay.classList.remove("overlay-active");
  sessionOverlay.classList.add("overlay-active");

  renderSky();
}

function openCompletionPage() {
  if (state !== "session") return;

  state = "completion";
  completionPage.classList.remove("hidden");
  sessionOverlay.classList.remove("overlay-active");
  completionError.textContent = "";
}

function setMethod(method) {
  activeMethod = method;

  proofTabBtn.classList.toggle("active", method === "proof");
  reflectionTabBtn.classList.toggle("active", method === "reflection");
  proofMethod.classList.toggle("active", method === "proof");
  reflectionMethod.classList.toggle("active", method === "reflection");
  completionError.textContent = "";
}

function updateReflectionCount() {
  const count = reflectionText.value.trim().length;
  reflectionCount.textContent = `${count} / 120 minimum`;
}

function submitCheckIn() {
  completionError.textContent = "";

  if (activeMethod === "proof") {
    if (!proofUpload.files || proofUpload.files.length === 0) {
      completionError.textContent = "Please upload a screenshot or photo before continuing.";
      return;
    }
    session.completionMethod = "Proof upload";
  }

  if (activeMethod === "reflection") {
    const count = reflectionText.value.trim().length;
    if (count < 120) {
      completionError.textContent = "Your reflection must be at least 120 characters.";
      return;
    }
    session.completionMethod = "Reflection";
  }

  showProcessing(true);
}

function openExitModal() {
  if (state !== "session") return;
  exitModal.classList.remove("hidden");
}

function closeExitModal() {
  exitModal.classList.add("hidden");
}

function emergencyExit() {
  closeExitModal();
  session.failed = true;
  session.completionMethod = "Emergency exit";
  showProcessing(false, "Session ended early.");
}

function handleVisibilityChange() {
  if (state !== "session") return;

  if (document.hidden) {
    session.focusBreaks += 1;
    breakCount.textContent = `Breaks: ${session.focusBreaks}`;
    session.hiddenStartedAt = Date.now();

    if (session.focusBreaks >= MAX_BREAKS) {
      session.failed = true;
      session.completionMethod = "Too many focus breaks";
      showProcessing(false, "You left the page too many times.");
    }
  } else {
    if (session.hiddenStartedAt) {
      const away = Math.round((Date.now() - session.hiddenStartedAt) / 1000);
      session.awaySeconds += away;
      session.hiddenStartedAt = null;
      awayTime.textContent = `Away: ${session.awaySeconds}s`;

      if (session.awaySeconds >= MAX_AWAY_SECONDS) {
        session.failed = true;
        session.completionMethod = "Away too long";
        showProcessing(false, "You were away from the page for too long.");
      }
    }
  }
}

function handleDeveloperReset(event) {
  const target = event.target;
  const isTypingField =
    target &&
    (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable
    );

  if (isTypingField) return;
  if (event.repeat) return;

  if (event.key === "r" || event.key === "R") {
    developerResetSky();
  }
}

function handleDeveloperAdvanceStar(event) {
  if (event.key !== "Tab") return;

  const target = event.target;
  const isTypingField =
    target &&
    (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable
    );

  if (isTypingField) return;

  event.preventDefault();

  const current = getCurrentConstellation();
  if (!current) return;

  const goal = current.stars.length;
  const nextProgress = appData.currentProgress + 1;

  if (nextProgress >= goal) {
    setPendingReveal(current.name, goal - 1, goal, true);
    appData.completedConstellations.push(current.name);
    appData.currentProgress = 0;
    appData.currentConstellationIndex += 1;
  } else {
    setPendingReveal(current.name, nextProgress - 1, nextProgress, false);
    appData.currentProgress = nextProgress;
  }

  saveAppData();
  normalizeSavedData();

  currentConstellationName.textContent = getCurrentConstellation().name;
  currentProgressText.textContent = getProgressString();

  renderSky();
  triggerPendingReveal();
}

function developerResetSky() {
  clearPendingRevealTimers();
  pendingReveal = null;

  appData.completedConstellations = [];
  appData.currentConstellationIndex = 0;
  appData.currentProgress = 0;
  saveAppData();
  normalizeSavedData();

  session = {
    task: "",
    focusBreaks: 0,
    awaySeconds: 0,
    hiddenStartedAt: null,
    failed: false,
    completionMethod: ""
  };

  state = "idle";
  body.classList.remove("session-active");

  closeExitModal();
  resetCompletionFields();

  processingScreen.classList.add("hidden");
  statusOverlay.classList.remove("overlay-active");
  sessionOverlay.classList.remove("overlay-active");
  mainOverlay.classList.add("overlay-active");

  currentConstellationName.textContent = getCurrentConstellation().name;
  currentProgressText.textContent = getProgressString();
  breakCount.textContent = "Breaks: 0";
  awayTime.textContent = "Away: 0s";

  renderSky();
}

function showProcessing(success, failureMessage = "") {
  state = "processing";
  completionPage.classList.add("hidden");
  sessionOverlay.classList.remove("overlay-active");
  processingScreen.classList.remove("hidden");

  const messages = success
    ? ["Reviewing session...", "Logging progress...", "Updating your sky..."]
    : ["Reviewing session...", "Closing session...", "Resetting current progress..."];

  processingTitle.textContent = messages[0];
  processingText.textContent = messages[1] || "";

  let idx = 1;
  const interval = setInterval(() => {
    if (idx < messages.length) {
      processingTitle.textContent = messages[idx];
      processingText.textContent = idx + 1 < messages.length ? messages[idx + 1] : "";
      idx++;
    }
  }, 900);

  setTimeout(() => {
    clearInterval(interval);
    processingScreen.classList.add("hidden");

    if (success) {
      handleSuccessfulSession();
    } else {
      handleFailedSession(failureMessage);
    }
  }, 2500);
}

function handleSuccessfulSession() {
  let skyUpdate = "";
  const current = getCurrentConstellation();
  const goal = current.stars.length;
  const nextProgress = appData.currentProgress + 1;

  if (nextProgress >= goal) {
    setPendingReveal(current.name, goal - 1, goal, true);
    appData.completedConstellations.push(current.name);
    appData.currentProgress = 0;
    appData.currentConstellationIndex += 1;
    skyUpdate = `${current.name} is now complete.`;
  } else {
    setPendingReveal(current.name, nextProgress - 1, nextProgress, false);
    appData.currentProgress = nextProgress;
    skyUpdate = `Progress saved: ${appData.currentProgress} / ${goal} toward ${current.name}.`;
  }

  saveAppData();
  normalizeSavedData();
  renderSky();

  state = "status";
  statusTitle.textContent = "Session complete";
  statusMessage.textContent = `You completed "${session.task}" and protected this session. ${skyUpdate}`;
  statusOverlay.classList.add("overlay-active");
}

function handleFailedSession(reasonText) {
  clearPendingRevealTimers();
  pendingReveal = null;

  const lostName = getCurrentConstellation().name;
  appData.currentProgress = 0;
  saveAppData();
  normalizeSavedData();
  renderSky();

  state = "status";
  statusTitle.textContent = "Progress lost";
  statusMessage.textContent = `${reasonText} Progress toward ${lostName} was reset.`;
  statusOverlay.classList.add("overlay-active");
}

function returnToSky() {
  statusOverlay.classList.remove("overlay-active");
  state = "idle";
  body.classList.remove("session-active");
  resetCompletionFields();
  updateIdleUI();
  mainOverlay.classList.add("overlay-active");
  renderSky();

  if (pendingReveal && pendingReveal.phase === "hidden") {
    triggerPendingReveal();
  }
}

function updateIdleUI() {
  mainOverlay.classList.add("overlay-active");
  sessionOverlay.classList.remove("overlay-active");
  currentConstellationName.textContent = getCurrentConstellation().name;
  currentProgressText.textContent = getProgressString();
}

function resetCompletionFields() {
  proofUpload.value = "";
  proofCaption.value = "";
  reflectionText.value = "";
  updateReflectionCount();
  setMethod("proof");
  completionPage.classList.add("hidden");
  closeExitModal();
}

function setPendingReveal(constellationName, fromProgress, toProgress, completed) {
  clearPendingRevealTimers();
  pendingReveal = {
    constellationName,
    fromProgress,
    toProgress,
    completed,
    phase: "hidden"
  };
}

function clearPendingRevealTimers() {
  if (pendingRevealTimeout) {
    clearTimeout(pendingRevealTimeout);
    pendingRevealTimeout = null;
  }
  if (pendingRevealCleanupTimeout) {
    clearTimeout(pendingRevealCleanupTimeout);
    pendingRevealCleanupTimeout = null;
  }
}

function triggerPendingReveal() {
  if (!pendingReveal || pendingReveal.phase !== "hidden") return;

  clearPendingRevealTimers();

  pendingRevealTimeout = setTimeout(() => {
    if (!pendingReveal) return;

    pendingReveal.phase = "revealing";
    renderSky();
    playRewardDing();

    pendingRevealCleanupTimeout = setTimeout(() => {
      pendingReveal = null;
      renderSky();
    }, 800);
  }, 500);
}

function playRewardDing() {
  if (!dingSfx) return;

  try {
    dingSfx.currentTime = 0;
    const playPromise = dingSfx.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  } catch (err) {
    // ignore audio play issues
  }
}

function populateBackgroundStars() {
  const layers = [
    { el: starFieldFar, count: 240, cls: "far", pulseChance: 0.06, brightChance: 0.015 },
    { el: starFieldMid, count: 180, cls: "mid", pulseChance: 0.12, brightChance: 0.03 },
    { el: starFieldNear, count: 110, cls: "near", pulseChance: 0.2, brightChance: 0.06 }
  ];

  layers.forEach(({ el, count, cls, pulseChance, brightChance }) => {
    if (!el) return;
    el.innerHTML = "";

    for (let i = 0; i < count; i++) {
      const star = document.createElement("div");
      star.className = `bg-star ${cls}`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;

      const r = Math.random();
      if (r < brightChance) {
        star.classList.add("pulse-bright");
        star.style.animationDelay = `${Math.random() * 5}s`;
      } else if (r < pulseChance + brightChance) {
        star.classList.add("pulse-soft");
        star.style.animationDelay = `${Math.random() * 6}s`;
      }

      el.appendChild(star);
    }
  });
}

function populateSparkles() {
  if (!sparkleLayer) return;
  sparkleLayer.innerHTML = "";

  const sparkleCount = 22;

  for (let i = 0; i < sparkleCount; i++) {
    const star = document.createElement("div");
    star.className = "sparkle-star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${Math.random() * 4}s`;
    star.style.animationDuration = `${2 + Math.random() * 2.4}s`;
    sparkleLayer.appendChild(star);
  }
}

function launchShootingStar() {
  if (!shootingStarLayer) return;

  const star = document.createElement("div");
  star.className = "shooting-star";

  const startX = 10 + Math.random() * 70;
  const startY = 5 + Math.random() * 35;

  const angle = -70 + Math.random() * 140;
  const distance = 180 + Math.random() * 120;

  const radians = angle * (Math.PI / 180);
  const dx = Math.cos(radians) * distance;
  const dy = Math.sin(radians) * distance;

  star.style.left = `${startX}%`;
  star.style.top = `${startY}%`;
  star.style.setProperty("--angle", `${angle}deg`);
  star.style.setProperty("--dx", `${dx}px`);
  star.style.setProperty("--dy", `${dy}px`);

  shootingStarLayer.appendChild(star);

  setTimeout(() => {
    star.remove();
  }, 1300);
}

function renderSky() {
  constellationLayer.innerHTML = "";

  constellationPool.forEach((constellation) => {
    const section = constellationSections[constellation.name];
    if (!section) return;

    const pendingForConstellation =
      pendingReveal &&
      pendingReveal.constellationName === constellation.name
        ? pendingReveal
        : null;

    drawConstellation({
      constellation,
      centerXPercent: section.x,
      centerYPercent: section.y,
      scale: section.scale,
      layer: "base",
      progress: 0,
      showLabel: false
    });

    if (pendingForConstellation && pendingForConstellation.phase === "hidden") {
      if (pendingForConstellation.fromProgress > 0) {
        drawConstellation({
          constellation,
          centerXPercent: section.x,
          centerYPercent: section.y,
          scale: section.scale,
          layer: "progress",
          progress: pendingForConstellation.fromProgress,
          showLabel: true,
          latestIndex: null,
          animateLatest: false
        });
      }
      return;
    }

    const isCompleted = appData.completedConstellations.some(item => {
      const name = typeof item === "string" ? item : item?.name;
      return name === constellation.name;
    });

    const isCurrent = getCurrentConstellation().name === constellation.name && !isCompleted;
    const animateLatest = pendingForConstellation && pendingForConstellation.phase === "revealing";
    const latestIndex = animateLatest ? pendingForConstellation.toProgress - 1 : null;

    if (isCompleted) {
      drawConstellation({
        constellation,
        centerXPercent: section.x,
        centerYPercent: section.y,
        scale: section.scale,
        layer: "lit",
        progress: constellation.stars.length,
        showLabel: true,
        latestIndex,
        animateLatest
      });
    }

    if (isCurrent && appData.currentProgress > 0) {
      drawConstellation({
        constellation,
        centerXPercent: section.x,
        centerYPercent: section.y,
        scale: section.scale,
        layer: "progress",
        progress: appData.currentProgress,
        showLabel: true,
        latestIndex,
        animateLatest
      });
    }
  });

  function drawConstellation({
    constellation,
    centerXPercent,
    centerYPercent,
    scale,
    layer,
    progress = 0,
    showLabel = false,
    latestIndex = null,
    animateLatest = false
  }) {
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    const centerX = (centerXPercent / 100) * viewportW;
    const centerY = (centerYPercent / 100) * viewportH;

    const scaledWidth = constellation.width * scale;
    const scaledHeight = constellation.height * scale;

    const topLeftX = centerX - scaledWidth / 2;
    const topLeftY = centerY - scaledHeight / 2;

    const coords = constellation.stars.map(star => ({
      x: topLeftX + (star.x / constellation.width) * scaledWidth,
      y: topLeftY + (star.y / constellation.height) * scaledHeight
    }));

    constellation.connections.forEach(([aIndex, bIndex]) => {
      let visible = false;

      if (layer === "lit") {
        visible = true;
      } else if (layer === "progress") {
        visible = aIndex < progress && bIndex < progress && progress >= 2;
      }

      if (!visible) return;

      const a = coords[aIndex];
      const b = coords[bIndex];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      const line = document.createElement("div");
      line.className = "sky-line";

      if (layer === "lit") line.classList.add("completed");
      if (layer === "progress") line.classList.add("in-progress");

      line.style.left = `${a.x}px`;
      line.style.top = `${a.y}px`;
      line.style.width = `${length}px`;
      line.style.transform = `rotate(${angle}deg)`;

      if (animateLatest && (aIndex === latestIndex || bIndex === latestIndex)) {
        line.style.opacity = "0";
        line.style.transition = "opacity 420ms ease";
      }

      constellationLayer.appendChild(line);

      if (animateLatest && (aIndex === latestIndex || bIndex === latestIndex)) {
        requestAnimationFrame(() => {
          line.style.opacity = "1";
        });
      }
    });

    coords.forEach((point, index) => {
      const node = document.createElement("div");
      node.classList.add("sky-node");

      if (layer === "base") {
        node.classList.add("ghost");
      } else if (layer === "lit") {
        node.classList.add("completed");
      } else if (layer === "progress") {
        if (index < progress) {
          node.classList.add("in-progress");
        } else {
          return;
        }
      }

      node.style.left = `${point.x}px`;
      node.style.top = `${point.y}px`;

      if (animateLatest && index === latestIndex) {
        node.style.opacity = "0";
        node.style.transform = "scale(0.3)";
      }

      constellationLayer.appendChild(node);

      if (animateLatest && index === latestIndex) {
        requestAnimationFrame(() => {
          node.style.opacity = "";
          node.style.transform = "";
        });
      }
    });

    if (showLabel) {
      const label = document.createElement("div");
      label.className = "sky-label";

      if (layer === "lit") {
        label.textContent = constellation.name;
      } else if (layer === "progress") {
        label.classList.add("active");
        label.textContent = `${constellation.name} ${progress}/${constellation.stars.length}`;
      } else {
        return;
      }

      const xs = coords.map(p => p.x);
      const ys = coords.map(p => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);

      label.style.left = `${minX}px`;
      label.style.top = `${minY - 24}px`;

      if (animateLatest) {
        label.style.opacity = "0";
        label.style.transition = "opacity 420ms ease";
      }

      constellationLayer.appendChild(label);

      if (animateLatest) {
        requestAnimationFrame(() => {
          label.style.opacity = "1";
        });
      }
    }
  }
}

function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}