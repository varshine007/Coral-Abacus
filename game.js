(() => {
  const canvas = document.querySelector("#game");
  let context = canvas.getContext("2d");
  const hudLevelNumber = document.querySelector("#hud-level-number");
  const hudLevelTitle = document.querySelector("#hud-level-title");
  const puzzleProgress = document.querySelector("#puzzle-progress");
  const puzzleProgressTrack = document.querySelector("#puzzle-progress-track");
  const puzzleProgressFill = document.querySelector("#puzzle-progress-fill");
  const puzzleTargets = document.querySelector("#puzzle-targets");
  const objective = document.querySelector("#objective");
  const restartButton = document.querySelector("#restart");
  const saveAlert = document.querySelector("#save-alert");
  const pauseButton = document.querySelector("#pause-button");
  const pauseScreen = document.querySelector("#pause-screen");
  const resumeButton = document.querySelector("#resume-button");
  const pauseRestartButton = document.querySelector("#pause-restart-button");
  const pauseMenuButton = document.querySelector("#pause-menu-button");
  const outcomeScreen = document.querySelector("#outcome-screen");
  const outcomeCard = document.querySelector("#outcome-card");
  const outcomeKicker = document.querySelector("#outcome-kicker");
  const outcomeTitle = document.querySelector("#outcome-title");
  const outcomeCopy = document.querySelector("#outcome-copy");
  const outcomePrimaryButton = document.querySelector("#outcome-primary");
  const outcomeReplayButton = document.querySelector("#outcome-replay");
  const outcomeMenuButton = document.querySelector("#outcome-menu");
  const saveStatus = document.querySelector("#save-status");
  const playButtonLabel = document.querySelector("#play-button-label");
  const interactionPrompt = document.querySelector("#interaction-prompt");
  const stealthStatus = document.querySelector("#stealth-status");
  const noiseLevelLabel = document.querySelector("#noise-level-label");
  const noiseMeter = document.querySelector("#noise-meter");
  const noiseMeterFill = document.querySelector("#noise-meter-fill");
  const enemyAlert = document.querySelector("#enemy-alert");
  const runTimer = document.querySelector("#run-timer");
  const timerStatus = document.querySelector("#level-timer");
  const mainMenu = document.querySelector("#main-menu");
  const gameHeader = document.querySelector(".game-header");
  const gameHud = document.querySelector("#game-hud");
  const gameFooter = document.querySelector(".game-footer");
  const storyScreen = document.querySelector("#story-screen");
  const storyKicker = document.querySelector("#story-kicker");
  const storyTitle = document.querySelector("#story-title");
  const storyCopy = document.querySelector("#story-copy");
  const storyProgress = document.querySelector("#story-progress");
  const storyContinueButton = document.querySelector("#story-continue");
  const storySkipButton = document.querySelector("#story-skip");
  const levelIntro = document.querySelector("#level-intro");
  const levelIntroNumber = document.querySelector("#level-intro-number");
  const levelIntroTitle = document.querySelector("#level-intro-title");
  const levelIntroCopy = document.querySelector("#level-intro-copy");
  const levelIntroObjective = document.querySelector("#level-intro-objective");
  const levelIntroStartButton = document.querySelector("#level-intro-start");
  const reduceMotionToggle = document.querySelector("#reduce-motion");
  const audioEnabledToggle = document.querySelector("#audio-enabled");
  const audioStatus = document.querySelector("#audio-status");

  const world = { width: 960, height: 540 };
  const abacusBoard = { width: 190, height: 142 };
  const enemyAbacusHorizontalClearance = 35;
  const enemyAbacusVerticalClearance = 60;
  let waterGradient;
  let sunbeamGlow;
  let seafloorLayer;
  let rockLayer;
  const saveKey = "coral-abacus-progress-v1";
  const levelCardDetails = [
    "Warm & welcoming",
    "One sentry & abaci",
    "Currents & three abaci",
    "Sentries & hidden routes",
    "Four abaci · timed finale",
  ];
  const keys = new Set();
  const glowParticles = [];
  const openingStory = [
    {
      title: "When the deep current faded",
      copy: "The reef's old beacons once carried light from one living garden to the next. Then the current faltered, and the five reef paths fell quiet.",
    },
    {
      title: "Five ledgers remember",
      copy: "Across the Shallows, Twilight Garden, Moonlit Cove, and the ancient Ruins, abacus beacons hold simple sums that can guide the lost current home.",
    },
    {
      title: "A heart waiting to wake",
      copy: "A young explorer follows the lanterns toward the Coral Heart. Solve each reef's gentle sums, balance the master ledger, and let the ocean shine again.",
    },
  ];
  const levelIntroductions = [
    "Follow the lantern path over sunlit shelves. Two friendly sums open the reef gate.",
    "Keep quiet near the robotic fish and watch for each tide gate's opening. Both beacons use simple sums.",
    "Cross three connected terraces, use the currents, and light each section's abacus beacon.",
    "Timed vents guard the ruins. Take the safe routes, find the hidden passages, and solve three small sums.",
    "The sanctuary clock is running. Solve four no-carry sums, balance the central ledger, and awaken the heart.",
  ];
  let storyBeatIndex = 0;
  let openingStorySeen = false;
  let audioEnabled = audioEnabledToggle.checked;
  let audioContext = null;
  let masterGain = null;
  let musicGain = null;
  let effectsGain = null;
  let musicInterval = null;
  const ambientOscillators = [];
  const player = { x: 120, y: 270, radius: 17, speed: 220, isHidden: false };
  const seaweedBeds = [
    { x: 35, y: 505, scale: 1.2, phase: 0.2 },
    { x: 394, y: 506, scale: 1.12, phase: 1.8 },
    { x: 535, y: 510, scale: 0.9, phase: 3.2 },
    { x: 932, y: 506, scale: 1.35, phase: 0.8 },
  ];
  const levels = [
    {
      title: "Sunlit shallows",
      spawn: [68, 450],
      platforms: [
        { x: 120, y: 394, width: 300 },
        { x: 350, y: 324, width: 310 },
        { x: 620, y: 254, width: 230 },
        { x: 800, y: 390, width: 136 },
      ],
      ladders: [
        { x: 160, top: 394, bottom: 482 },
        { x: 405, top: 324, bottom: 394 },
        { x: 660, top: 254, bottom: 324 },
        { x: 850, top: 254, bottom: 482 },
      ],
      puzzles: [
        { id: 0, x: 230, y: 247, addends: [12, 24], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 1, x: 470, y: 177, addends: [27, 31], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
      ],
      exit: { x: 914, y: 448 },
    },
    {
      title: "Twilight garden",
      spawn: [56, 450],
      platforms: [
        { x: 120, y: 420, width: 260 },
        { x: 340, y: 350, width: 280 },
        { x: 580, y: 280, width: 255 },
        { x: 780, y: 400, width: 155 },
      ],
      ladders: [
        { x: 160, top: 420, bottom: 482 },
        { x: 375, top: 350, bottom: 420 },
        { x: 615, top: 280, bottom: 350 },
        { x: 835, top: 280, bottom: 482 },
      ],
      puzzles: [
        { id: 0, x: 420, y: 170, addends: [12, 16], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 1, x: 720, y: 75, addends: [24, 23], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
      ],
      hidingSpots: [
        { x: 276, y: 442, radius: 62 },
        { x: 510, y: 373, radius: 64 },
        { x: 760, y: 442, radius: 64 },
      ],
      tideBarriers: [
        { x: 325, top: 330, bottom: 482, width: 26, period: 8, openDuration: 4, warningDuration: 1, closingWarningDuration: 0.75, transitionDuration: 0.55, phase: 4 },
        { x: 560, top: 260, bottom: 482, width: 26, period: 8, openDuration: 4, warningDuration: 1, closingWarningDuration: 0.75, transitionDuration: 0.55, phase: 0 },
      ],
      enemies: [
        { x: 224, startX: 224, y: 384, baseY: 384, minX: 174, maxX: 286, speed: 48, direction: 1, startDirection: 1, visionRange: 110, viewAngle: 0.3, scanSweep: 0.4, chaseSpeed: 108, searchSpeed: 72, searchDuration: 2.4, hearingRange: 230, noiseThreshold: 0.25, investigateSpeed: 88, investigateDuration: 3.2, phase: 0 },
      ],
      checkpoints: [[56, 450], [375, 397], [615, 450], [615, 397], [615, 327], [835, 450]],
      exit: { x: 918, y: 448 },
    },
    {
      title: "Moonlit cove",
      spawn: [56, 450],
      platforms: [
        { x: 110, y: 420, width: 200 },
        { x: 225, y: 345, width: 135 },
        { x: 365, y: 350, width: 340 },
        { x: 520, y: 270, width: 135 },
        { x: 635, y: 290, width: 185 },
        { x: 790, y: 390, width: 145 },
      ],
      ladders: [
        { x: 160, top: 420, bottom: 482 },
        { x: 255, top: 345, bottom: 420 },
        { x: 415, top: 350, bottom: 420 },
        { x: 560, top: 270, bottom: 350 },
        { x: 690, top: 290, bottom: 350 },
        { x: 805, top: 290, bottom: 482 },
      ],
      sections: [
        { label: "MOONPOOL ARCHIVE", x: 145, y: 408 },
        { label: "DRIFT GARDEN", x: 405, y: 338 },
        { label: "MOONLIT GATE", x: 670, y: 278 },
      ],
      currents: [
        { x: 305, y: 350, width: 65, height: 85, dx: 1, dy: -0.12, strength: 76, phase: 0.4 },
        { x: 570, y: 265, width: 70, height: 100, dx: 1, dy: 0.1, strength: 88, phase: 1.8 },
      ],
      puzzles: [
        { id: 0, x: 230, y: 185, addends: [20, 22], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 1, x: 470, y: 110, addends: [23, 22], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 2, x: 735, y: 85, addends: [36, 22], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
      ],
      exit: { x: 918, y: 448 },
    },
    {
      title: "Abyssal ruins",
      spawn: [52, 450],
      platforms: [
        { x: 90, y: 420, width: 240 },
        { x: 255, y: 350, width: 160 },
        { x: 420, y: 350, width: 190 },
        { x: 550, y: 290, width: 175 },
        { x: 690, y: 330, width: 150 },
        { x: 730, y: 410, width: 205 },
      ],
      ladders: [
        { x: 140, top: 420, bottom: 482 },
        { x: 300, top: 350, bottom: 420 },
        { x: 465, top: 350, bottom: 482 },
        { x: 600, top: 290, bottom: 370 },
        { x: 745, top: 330, bottom: 410 },
        { x: 850, top: 330, bottom: 482 },
      ],
      hidingSpots: [
        { x: 90, y: 450, radius: 56 },
        { x: 180, y: 450, radius: 58 },
        { x: 310, y: 405, radius: 58 },
        { x: 440, y: 390, radius: 62 },
        { x: 735, y: 350, radius: 62 },
        { x: 850, y: 315, radius: 58 },
      ],
      puzzles: [
        { id: 0, x: 220, y: 185, addends: [23, 14], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 1, x: 480, y: 105, addends: [31, 27], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 2, x: 740, y: 65, addends: [41, 18], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
      ],
      enemies: [
        { x: 215, startX: 215, y: 400, baseY: 400, minX: 145, maxX: 250, speed: 44, direction: 1, startDirection: 1, visionRange: 100, viewAngle: 0.28, scanSweep: 0.35, chaseSpeed: 110, searchSpeed: 70, searchDuration: 2.8, hearingRange: 220, noiseThreshold: 0.28, investigateSpeed: 82, investigateDuration: 3.4, phase: 0.5 },
        { x: 660, startX: 660, y: 285, baseY: 285, minX: 630, maxX: 760, speed: 60, direction: 1, startDirection: 1, visionRange: 135, viewAngle: 0.34, scanSweep: 0.5, chaseSpeed: 138, searchSpeed: 82, searchDuration: 2.8, hearingRange: 150, noiseThreshold: 0.25, investigateSpeed: 96, investigateDuration: 3.6, phase: 1.8 },
        { x: 840, startX: 840, y: 360, baseY: 360, minX: 790, maxX: 900, speed: 52, direction: 1, startDirection: 1, visionRange: 145, viewAngle: 0.34, scanSweep: 0.5, chaseSpeed: 132, searchSpeed: 78, searchDuration: 2.6, hearingRange: 260, noiseThreshold: 0.25, investigateSpeed: 92, investigateDuration: 3.3, phase: 2.6 },
      ],
      hazards: [
        { kind: "vent", x: 350, top: 320, bottom: 482, width: 38, period: 6, activeDuration: 2.5, phase: 0.8 },
        { kind: "vent", x: 650, top: 260, bottom: 430, width: 42, period: 7, activeDuration: 2.6, phase: 3.4 },
        { kind: "crusher", x: 775, top: 300, bottom: 460, width: 50, blockHeight: 40, period: 5.5, activeDuration: 1.9, phase: 1.2 },
      ],
      secretPassages: [
        { entrance: [320, 405], exit: [430, 355], radius: 48, discovered: false },
        { entrance: [690, 315], exit: [850, 315], radius: 48, discovered: false },
      ],
      ruinPillars: [
        { x: 72, top: 155, bottom: 482 },
        { x: 400, top: 105, bottom: 315 },
        { x: 925, top: 135, bottom: 482 },
      ],
      checkpoints: [[52, 450], [430, 355], [600, 370], [850, 410]],
      exit: { x: 918, y: 448 },
    },
    {
      title: "Coral heart sanctuary",
      timeLimit: 240,
      spawn: [420, 408],
      platforms: [
        { x: 60, y: 425, width: 220 },
        { x: 280, y: 425, width: 90 },
        { x: 370, y: 425, width: 220 },
        { x: 590, y: 425, width: 90 },
        { x: 680, y: 425, width: 220 },
        { x: 110, y: 285, width: 220 },
        { x: 330, y: 285, width: 50 },
        { x: 380, y: 285, width: 200 },
        { x: 580, y: 285, width: 50 },
        { x: 630, y: 285, width: 220 },
        { x: 60, y: 185, width: 295 },
        { x: 355, y: 185, width: 250 },
        { x: 605, y: 185, width: 275 },
      ],
      ladders: [
        { x: 170, top: 285, bottom: 425 },
        { x: 480, top: 285, bottom: 425 },
        { x: 790, top: 285, bottom: 425 },
        { x: 170, top: 185, bottom: 285 },
        { x: 480, top: 185, bottom: 285 },
        { x: 790, top: 185, bottom: 285 },
      ],
      puzzles: [
        { id: 0, x: 135, y: 35, addends: [21, 13], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 1, x: 365, y: 35, addends: [32, 14], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 2, x: 595, y: 35, addends: [43, 15], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
        { id: 3, x: 825, y: 35, addends: [51, 28], columns: [0, 0], selectedColumn: 1, solved: false, feedback: "" },
      ],
      masterLedger: { x: 480, y: 345, radius: 78 },
      restorationCore: { x: 480, y: 472, radius: 58 },
      exit: { x: 480, y: 472 },
    },
  ];
  let saveErrorMessage = "";
  const savedProgress = loadSavedProgress();
  let selectedLevel = savedProgress.currentLevel;
  openingStorySeen = selectedLevel > 0
    || savedProgress.completedLevels.length > 0
    || savedProgress.levels[selectedLevel].puzzles.some((puzzle) =>
      puzzle.solved || puzzle.columns.some((digit) => digit !== 0),
    );
  let activePuzzleId = null;
  let lastCheckpoint = [...(levels[selectedLevel].spawn || [120, 270])];
  let hazardTime = 0;
  let playerSafeUntil = 0;
  let playerNoise = 0;
  let noiseSourceX = player.x;
  let noiseSourceY = player.y;
  let alertMessage = "";
  let alertExpiresAt = 0;
  const bubbles = Array.from({ length: 28 }, (_, index) => ({
    x: (index * 173 + 57) % world.width,
    y: (index * 97 + 31) % world.height,
    radius: 2 + (index % 4) * 1.5,
    speed: 12 + (index % 5) * 5,
    drift: Math.sin(index * 2) * 8,
    phase: index * 1.7,
  }));
  const motes = Array.from({ length: 44 }, (_, index) => ({
    x: (index * 239 + 91) % world.width,
    y: (index * 131 + 47) % world.height,
    size: 0.7 + (index % 3) * 0.45,
    phase: index * 2.4,
  }));
  const coralBeds = [
    { x: 82, y: 501, scale: 1.35, color: "#ff7197" },
    { x: 242, y: 509, scale: 0.83, color: "#56e0d1" },
    { x: 717, y: 506, scale: 1.15, color: "#ffa766" },
    { x: 883, y: 503, scale: 1.4, color: "#bf85ff" },
  ];
  const hidingPlaces = [
    ...coralBeds.map(({ x, y }) => ({ x, y })),
    ...seaweedBeds.map(({ x, y }) => ({ x, y })),
    { x: 22, y: 516 },
    { x: 176, y: 525 },
    { x: 680, y: 522 },
    { x: 940, y: 520 },
  ];

  let lastTime = 0;
  let elapsed = 0;
  let finished = false;
  let paused = false;
  let timeExpired = false;
  let timeRemaining = 0;
  let displayedTime = null;
  let diveTime = 0;
  let displayedDiveTime = null;
  let masterLedgerActivated = false;
  let reducedMotion = false;
  let movementState = "idle";
  let facing = 1;

  function createDefaultSaveData() {
    return {
      version: 1,
      unlockedLevel: 0,
      currentLevel: 0,
      completedLevels: [],
      levels: levels.map((level) => ({
        ledgerBalanced: false,
        puzzles: (level.puzzles || []).map(() => ({ solved: false, columns: [0, 0] })),
      })),
    };
  }

  function loadSavedProgress() {
    const defaults = createDefaultSaveData();
    try {
      const serialized = window.localStorage.getItem(saveKey);
      if (serialized === null) return defaults;
      const stored = JSON.parse(serialized);
      if (
        !stored
        || typeof stored !== "object"
        || stored.version !== 1
        || !Number.isInteger(stored.unlockedLevel)
        || !Number.isInteger(stored.currentLevel)
        || !Array.isArray(stored.completedLevels)
        || !Array.isArray(stored.levels)
        || stored.levels.length !== levels.length
      ) {
        throw new Error("The saved progress format is not recognized.");
      }

      const restored = createDefaultSaveData();
      const completedCandidates = new Set(stored.completedLevels.filter((index) =>
        Number.isInteger(index) && index >= 0 && index < levels.length,
      ));
      while (
        restored.completedLevels.length < levels.length
        && completedCandidates.has(restored.completedLevels.length)
      ) {
        restored.completedLevels.push(restored.completedLevels.length);
      }
      restored.unlockedLevel = Math.min(restored.completedLevels.length, levels.length - 1);

      levels.forEach((level, levelIndex) => {
        const storedLevel = stored.levels[levelIndex];
        if (
          !storedLevel
          || typeof storedLevel !== "object"
          || !Array.isArray(storedLevel.puzzles)
          || storedLevel.puzzles.length !== (level.puzzles || []).length
        ) {
          throw new Error(`Saved data for level ${levelIndex + 1} is incomplete.`);
        }
        restored.levels[levelIndex].ledgerBalanced = storedLevel.ledgerBalanced === true;
        (level.puzzles || []).forEach((puzzle, puzzleIndex) => {
          const storedPuzzle = storedLevel.puzzles[puzzleIndex];
          if (!storedPuzzle || typeof storedPuzzle !== "object") return;
          const validColumns = Array.isArray(storedPuzzle.columns)
            && storedPuzzle.columns.length === puzzle.columns.length
            && storedPuzzle.columns.every((digit) => Number.isInteger(digit) && digit >= 0 && digit <= 9);
          const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
          const storedValue = validColumns
            ? storedPuzzle.columns.reduce((value, digit) => value * 10 + digit, 0)
            : -1;
          restored.levels[levelIndex].puzzles[puzzleIndex] = {
            solved: storedPuzzle.solved === true && storedValue === target,
            columns: validColumns ? [...storedPuzzle.columns] : [0, 0],
          };
        });
      });

      restored.currentLevel = Math.max(
        0,
        Math.min(restored.unlockedLevel, levels.length - 1, stored.currentLevel),
      );
      return restored;
    } catch (error) {
      saveErrorMessage = `Saved progress could not be loaded: ${error.message}`;
      return defaults;
    }
  }

  function applySavedLevelProgress(levelIndex) {
    const level = levels[levelIndex];
    const savedLevel = savedProgress.levels[levelIndex];
    (level.puzzles || []).forEach((puzzle, puzzleIndex) => {
      const savedPuzzle = savedLevel.puzzles[puzzleIndex];
      puzzle.solved = savedPuzzle.solved;
      puzzle.columns = [...savedPuzzle.columns];
      puzzle.selectedColumn = puzzle.columns.length - 1;
      puzzle.solvedAt = null;
      puzzle.feedback = "";
    });
    masterLedgerActivated = savedLevel.ledgerBalanced && allPuzzleSolutionsValid(level);
  }

  function isSavedLevelComplete(levelIndex) {
    const level = levels[levelIndex];
    const savedLevel = savedProgress.levels[levelIndex];
    return (level.puzzles || []).every((puzzle, puzzleIndex) => {
      const savedPuzzle = savedLevel.puzzles[puzzleIndex];
      const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
      const value = savedPuzzle.columns.reduce((total, digit) => total * 10 + digit, 0);
      return savedPuzzle.solved && value === target;
    }) && (!level.masterLedger || savedLevel.ledgerBalanced);
  }

  function saveProgress(currentLevel) {
    const level = levels[selectedLevel];
    const savedLevel = savedProgress.levels[selectedLevel];
    savedLevel.ledgerBalanced = masterLedgerActivated;
    savedLevel.puzzles = (level.puzzles || []).map((puzzle) => ({
      solved: puzzle.solved,
      columns: [...puzzle.columns],
    }));
    savedProgress.currentLevel = Math.max(
      0,
      Math.min(savedProgress.unlockedLevel, levels.length - 1, currentLevel),
    );
    try {
      window.localStorage.setItem(saveKey, JSON.stringify(savedProgress));
      saveErrorMessage = "";
    } catch (error) {
      saveErrorMessage = `Progress could not be saved: ${error.message}`;
    }
    refreshProgressMenu();
  }

  function refreshProgressMenu() {
    const cards = document.querySelectorAll(".level-card");
    cards.forEach((card, index) => {
      const unlocked = index <= savedProgress.unlockedLevel;
      const completed = savedProgress.completedLevels.includes(index);
      const detail = card.querySelector(".level-detail");
      card.disabled = !unlocked;
      card.classList.toggle("is-selected", index === selectedLevel);
      card.classList.toggle("is-complete", completed);
      card.setAttribute("aria-pressed", String(index === selectedLevel));
      card.setAttribute("aria-label", `${levels[index].title}, ${completed ? "complete" : unlocked ? "unlocked" : "locked"}`);
      detail.textContent = completed
        ? "Dive complete"
        : unlocked
          ? levelCardDetails[index]
          : "Locked · finish the prior dive";
    });

    const hasCurrentProgress = savedProgress.levels[selectedLevel].puzzles.some((puzzle) =>
      puzzle.solved || puzzle.columns.some((digit) => digit !== 0),
    ) || savedProgress.levels[selectedLevel].ledgerBalanced;
    const completed = savedProgress.completedLevels.includes(selectedLevel);
    if (completed && isSavedLevelComplete(selectedLevel)) {
      playButtonLabel.textContent = "Replay dive";
    } else if (
      hasCurrentProgress
      || (!completed && savedProgress.completedLevels.length > 0 && savedProgress.currentLevel === selectedLevel)
    ) {
      playButtonLabel.textContent = "Continue saved dive";
    } else if (completed) {
      playButtonLabel.textContent = "Replay dive";
    } else {
      playButtonLabel.textContent = "Play adventure";
    }

    if (saveErrorMessage) {
      saveStatus.dataset.state = "error";
      saveStatus.textContent = saveErrorMessage;
      saveAlert.textContent = saveErrorMessage;
      saveAlert.hidden = false;
      return;
    }
    saveAlert.hidden = true;
    saveStatus.dataset.state = "saved";
    saveStatus.textContent = savedProgress.completedLevels.length
      ? `Saved on this device · ${savedProgress.completedLevels.length} / ${levels.length} dives complete`
      : "Progress saves automatically on this device.";
  }

  function initializeAudio() {
    if (!audioEnabled) return false;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      audioEnabledToggle.checked = false;
      audioEnabled = false;
      audioStatus.textContent = "Audio is not supported by this browser.";
      return false;
    }

    if (!audioContext) {
      try {
        audioContext = new AudioContextConstructor();
      } catch (error) {
        audioEnabledToggle.checked = false;
        audioEnabled = false;
        audioStatus.textContent = `Audio could not start: ${error.message}`;
        return false;
      }
      masterGain = audioContext.createGain();
      musicGain = audioContext.createGain();
      effectsGain = audioContext.createGain();
      musicGain.gain.value = 0.3;
      effectsGain.gain.value = 0.8;
      musicGain.connect(masterGain);
      effectsGain.connect(masterGain);
      masterGain.connect(audioContext.destination);
    }

    masterGain.gain.setTargetAtTime(0.55, audioContext.currentTime, 0.3);
    startAmbientMusic();
    audioStatus.textContent = "Ambient music and effects are on.";
    if (audioContext.state === "suspended") {
      audioContext.resume().then(() => {
        if (audioEnabled) startAmbientMusic();
      }).catch((error) => {
        if (!audioEnabled) return;
        audioEnabled = false;
        audioEnabledToggle.checked = false;
        stopAmbientMusic();
        audioStatus.textContent = `Audio could not start: ${error.message}`;
      });
    }
    return true;
  }

  function startAmbientMusic() {
    if (!audioEnabled || !audioContext || ambientOscillators.length) return;
    const droneGain = audioContext.createGain();
    const drone = audioContext.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 55;
    droneGain.gain.value = 0.32;
    drone.connect(droneGain);
    droneGain.connect(musicGain);
    drone.start();
    ambientOscillators.push(drone);

    const overtoneGain = audioContext.createGain();
    const overtone = audioContext.createOscillator();
    overtone.type = "sine";
    overtone.frequency.value = 82.41;
    overtoneGain.gain.value = 0.12;
    overtone.connect(overtoneGain);
    overtoneGain.connect(musicGain);
    overtone.start();
    ambientOscillators.push(overtone);

    const notes = [392, 523.25, 440, 587.33, 392, 493.88];
    let noteIndex = 0;
    const playNextNote = () => {
      if (!audioEnabled || !audioContext || audioContext.state !== "running") return;
      playTone(notes[noteIndex % notes.length], 0, 1.1, 0.055, musicGain, "sine");
      noteIndex += 1;
    };
    playNextNote();
    musicInterval = window.setInterval(playNextNote, 1450);
  }

  function stopAmbientMusic() {
    if (musicInterval !== null) {
      window.clearInterval(musicInterval);
      musicInterval = null;
    }
    ambientOscillators.forEach((oscillator) => oscillator.stop());
    ambientOscillators.length = 0;
    if (audioContext && masterGain) {
      masterGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.12);
    }
  }

  function playTone(frequency, offset, duration, volume, destination, waveform) {
    if (!audioContext || !destination) return;
    const startAt = audioContext.currentTime + offset;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  function playGameSound(name) {
    if (!audioEnabled || !audioContext || audioContext.state !== "running") return;
    const sounds = {
      bead: [[660, 0, 0.07, 0.035, "sine"]],
      page: [[520, 0, 0.13, 0.05, "sine"], [660, 0.07, 0.18, 0.04, "sine"]],
      puzzle: [[440, 0, 0.16, 0.055, "sine"], [660, 0.09, 0.2, 0.045, "sine"]],
      incorrect: [[260, 0, 0.18, 0.055, "triangle"], [220, 0.12, 0.2, 0.045, "triangle"]],
      solve: [[523.25, 0, 0.2, 0.07, "sine"], [659.25, 0.1, 0.22, 0.065, "sine"], [783.99, 0.22, 0.38, 0.07, "sine"]],
      alert: [[440, 0, 0.15, 0.05, "triangle"], [392, 0.18, 0.18, 0.045, "triangle"]],
      start: [[392, 0, 0.22, 0.06, "sine"], [523.25, 0.12, 0.28, 0.07, "sine"]],
      restore: [[523.25, 0, 0.28, 0.08, "sine"], [659.25, 0.13, 0.32, 0.08, "sine"], [783.99, 0.27, 0.45, 0.09, "sine"], [1046.5, 0.44, 0.7, 0.075, "sine"]],
    };
    (sounds[name] || []).forEach(([frequency, offset, duration, volume, waveform]) => {
      playTone(frequency, offset, duration, volume, effectsGain, waveform);
    });
  }

  function renderStoryBeat() {
    const beat = openingStory[storyBeatIndex];
    storyKicker.textContent = `PROLOGUE · ${String(storyBeatIndex + 1).padStart(2, "0")} / ${String(openingStory.length).padStart(2, "0")}`;
    storyTitle.textContent = beat.title;
    storyCopy.textContent = beat.copy;
    storyProgress.replaceChildren();
    openingStory.forEach((_, index) => {
      const marker = document.createElement("span");
      marker.className = index === storyBeatIndex ? "is-current" : index < storyBeatIndex ? "is-complete" : "";
      marker.setAttribute("aria-hidden", "true");
      storyProgress.append(marker);
    });
    storyContinueButton.firstChild.nodeValue = storyBeatIndex === openingStory.length - 1
      ? "Choose your dive "
      : "Continue story ";
  }

  function showOpeningStory() {
    storyBeatIndex = 0;
    renderStoryBeat();
    storyScreen.hidden = false;
    levelIntro.hidden = true;
    mainMenu.hidden = true;
    playGameSound("page");
    storyContinueButton.focus();
  }

  function showLevelIntro() {
    const level = levels[selectedLevel];
    openingStorySeen = true;
    storyScreen.hidden = true;
    mainMenu.hidden = true;
    levelIntroNumber.textContent = `DIVE ${String(selectedLevel + 1).padStart(2, "0")} / ${String(levels.length).padStart(2, "0")}`;
    levelIntroTitle.textContent = level.title;
    levelIntroCopy.textContent = levelIntroductions[selectedLevel];
    levelIntroObjective.textContent = level.restorationCore
      ? "Solve four gentle sums, balance the master ledger, and restore the coral heart."
      : `Solve ${level.puzzles.length} gentle ${level.puzzles.length === 1 ? "abacus" : "abaci"} and reach the exit.`;
    levelIntro.hidden = false;
    playGameSound("page");
    levelIntroStartButton.focus();
  }

  function spawnGlowBurst(x, y, colors) {
    if (reducedMotion) return;
    const palette = colors || ["#a0ffdd", "#ffe29a", "#8ce9ff"];
    for (let index = 0; index < 36; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 34 + Math.random() * 100;
      const lifetime = 0.8 + Math.random() * 0.55;
      glowParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 2.8,
        color: palette[index % palette.length],
        life: lifetime,
        lifetime,
      });
    }
    if (glowParticles.length > 180) glowParticles.splice(0, glowParticles.length - 180);
  }

  function updateGlowParticles(deltaTime) {
    for (let index = glowParticles.length - 1; index >= 0; index -= 1) {
      const particle = glowParticles[index];
      particle.life -= deltaTime;
      if (particle.life <= 0) {
        glowParticles.splice(index, 1);
        continue;
      }
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vy -= 14 * deltaTime;
      particle.vx *= 1 - deltaTime * 0.35;
      particle.vy *= 1 - deltaTime * 0.22;
    }
  }

  function drawGlowParticles() {
    if (!glowParticles.length) return;
    context.save();
    context.globalCompositeOperation = "lighter";
    glowParticles.forEach((particle) => {
      context.globalAlpha = Math.max(0, particle.life / particle.lifetime);
      context.fillStyle = particle.color;
      context.shadowColor = particle.color;
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  }

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = world.width * pixelRatio;
    canvas.height = world.height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    waterGradient = context.createLinearGradient(0, 0, 0, world.height);
    waterGradient.addColorStop(0, "#31a8b5");
    waterGradient.addColorStop(0.24, "#147e9b");
    waterGradient.addColorStop(0.68, "#075477");
    waterGradient.addColorStop(1, "#062f4b");

    sunbeamGlow = context.createRadialGradient(490, -35, 12, 490, 30, 520);
    sunbeamGlow.addColorStop(0, "rgba(207, 255, 224, 0.36)");
    sunbeamGlow.addColorStop(0.4, "rgba(120, 232, 220, 0.13)");
    sunbeamGlow.addColorStop(1, "rgba(120, 232, 220, 0)");

    seafloorLayer = cacheCanvasLayer(drawSeafloor, pixelRatio);
    rockLayer = cacheCanvasLayer(() => {
      drawRock(22, 516, 1.5);
      drawRock(176, 525, 0.92);
      drawRock(680, 522, 1.05);
      drawRock(940, 520, 1.55);
    }, pixelRatio);
  }

  function cacheCanvasLayer(drawContent, pixelRatio) {
    const layer = document.createElement("canvas");
    layer.width = world.width * pixelRatio;
    layer.height = world.height * pixelRatio;
    const visibleContext = context;
    context = layer.getContext("2d");
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    try {
      drawContent();
    } finally {
      context = visibleContext;
    }
    return layer;
  }

  function nearbyEnvironmentalHazard() {
    const hazards = levels[selectedLevel].hazards;
    if (!hazards) return null;
    return hazards.find((hazard) =>
      Math.abs(player.x - hazard.x) < hazard.width / 2 + 55
      && player.y >= hazard.top - 28
      && player.y <= hazard.bottom + 28,
    ) || null;
  }

  function nearbySecretPassage() {
    const passages = levels[selectedLevel].secretPassages;
    if (!passages) return null;
    let nearest = null;
    passages.forEach((passage) => {
      ["entrance", "exit"].forEach((endpoint) => {
        const [x, y] = passage[endpoint];
        const distance = Math.hypot(player.x - x, player.y - y);
        if (distance <= passage.radius && (!nearest || distance < nearest.distance)) {
          nearest = { passage, endpoint, distance };
        }
      });
    });
    return nearest;
  }

  function nearbyMasterLedger() {
    const ledger = levels[selectedLevel].masterLedger;
    return ledger && Math.hypot(player.x - ledger.x, player.y - ledger.y) <= ledger.radius
      ? ledger
      : null;
  }

  function nearbyRestorationCore() {
    const core = levels[selectedLevel].restorationCore;
    return core && Math.hypot(player.x - core.x, player.y - core.y) <= core.radius
      ? core
      : null;
  }

  function resetGame(restoreProgress) {
    const spawn = levels[selectedLevel].spawn || [120, 270];
    player.x = spawn[0];
    player.y = spawn[1];
    player.isHidden = false;
    movementState = "idle";
    facing = 1;
    activePuzzleId = null;
    paused = false;
    hazardTime = 0;
    diveTime = 0;
    timeRemaining = levels[selectedLevel].timeLimit || 0;
    displayedTime = null;
    displayedDiveTime = null;
    timeExpired = false;
    masterLedgerActivated = false;
    playerSafeUntil = 0;
    playerNoise = 0;
    noiseSourceX = player.x;
    noiseSourceY = player.y;
    lastCheckpoint = [...spawn];
    alertMessage = "";
    alertExpiresAt = 0;
    glowParticles.length = 0;
    pauseScreen.hidden = true;
    outcomeScreen.hidden = true;
    document.body.classList.remove("is-paused");
    if (restoreProgress) {
      applySavedLevelProgress(selectedLevel);
    } else {
      (levels[selectedLevel].puzzles || []).forEach((puzzle) => {
        puzzle.columns.fill(0);
        puzzle.selectedColumn = puzzle.columns.length - 1;
        puzzle.solved = false;
        puzzle.solvedAt = null;
        puzzle.feedback = "";
      });
      masterLedgerActivated = false;
    }
    levels.forEach((level) => {
      if (!level.enemies) return;
      level.enemies.forEach((enemy) => {
        enemy.x = enemy.startX;
        enemy.y = enemy.baseY;
        enemy.direction = enemy.startDirection;
        enemy.state = "patrol";
        enemy.scanAngle = 0;
        enemy.lastKnownX = enemy.x;
        enemy.lastKnownY = enemy.y;
        enemy.searchUntil = 0;
        enemy.investigateUntil = 0;
      });
    });
    levels.forEach((level) => {
      if (!level.secretPassages) return;
      level.secretPassages.forEach((passage) => {
        passage.discovered = false;
      });
    });
    finished = false;
    updateTimerHud();
    updateHud();
    updateRunTimerHud();
    updateStealthStatus();
    updateInteractionPrompt();
  }

  function updateHud() {
    const level = levels[selectedLevel];
    const puzzles = level.puzzles || [];
    const solved = puzzles.filter((puzzle) => puzzle.solved).length;
    hudLevelNumber.textContent = `${String(selectedLevel + 1).padStart(2, "0")} / ${String(levels.length).padStart(2, "0")}`;
    hudLevelTitle.textContent = level.title;
    puzzleProgress.textContent = level.puzzles
      ? `${solved}/${puzzles.length} solved`
      : "Explore the reef";
    puzzleProgressTrack.setAttribute("aria-valuemax", String(puzzles.length));
    puzzleProgressTrack.setAttribute("aria-valuenow", String(solved));
    puzzleProgressFill.style.width = puzzles.length ? `${(solved / puzzles.length) * 100}%` : "0%";
    puzzleTargets.replaceChildren();
    puzzles.forEach((puzzle) => {
      const target = document.createElement("span");
      target.className = "puzzle-target";
      target.dataset.state = puzzle.solved ? "solved" : "pending";
      const [first, second] = puzzle.addends;
      const targetValue = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
      const label = document.createElement("span");
      label.textContent = `A${puzzle.id + 1} ${first}+${second}=${targetValue}`;
      const state = document.createElement("strong");
      state.textContent = puzzle.solved ? "DONE" : "TARGET";
      target.setAttribute("aria-label", `Abacus ${puzzle.id + 1}, target ${targetValue}, ${puzzle.solved ? "solved" : "unsolved"}`);
      target.append(label, state);
      puzzleTargets.append(target);
    });
    if (timeExpired) {
      objective.textContent = "The restoration countdown ended · press R to try again.";
    } else if (finished && level.restorationCore) {
      objective.textContent = "The reef is restored! Your final dive is complete.";
    } else if (finished) {
      objective.textContent = level.exit
        ? `${level.title} complete! The exit is open.`
        : "The reef is glowing again. Lovely swimming!";
    } else if (level.masterLedger && masterLedgerActivated) {
      objective.textContent = "Master ledger balanced · awaken the coral heart to restore the reef.";
    } else if (level.masterLedger) {
      objective.textContent = "Solve four abaci and balance the central master ledger before time runs out.";
    } else if (level.puzzles && level.tideBarriers) {
      const sentries = (level.enemies || []).length === 1 ? "the robotic fish" : "robotic sentries";
      objective.textContent = `Solve ${level.puzzles.length} abaci, move quietly around ${sentries}, cross the tide gates, and reach the exit.`;
    } else if (level.puzzles && level.hazards) {
      const sentries = (level.enemies || []).length === 1 ? "the robotic fish" : "robotic sentries";
      objective.textContent = `Solve ${level.puzzles.length} abaci, avoid ${sentries} and ruin hazards, then reach the exit.`;
    } else if (level.puzzles) {
      objective.textContent = `Solve ${level.puzzles.length} abaci, then reach the exit.`;
    } else if (level.tideBarriers) {
      objective.textContent = "Move quietly around sentries, cross the tide gates, and reach the exit.";
    } else {
      objective.textContent = `${level.title}: explore the connected reef and reach the exit.`;
    }
  }

  function updateTimerHud() {
    const timedLevel = Boolean(levels[selectedLevel].timeLimit);
    if (!timedLevel) {
      timerStatus.textContent = "--:--";
      timerStatus.setAttribute("aria-label", "No countdown");
      timerStatus.classList.remove("is-urgent");
      displayedTime = null;
      return;
    }

    const seconds = Math.max(0, Math.ceil(timeRemaining));
    if (seconds !== displayedTime) {
      const minutes = Math.floor(seconds / 60);
      const remainder = seconds % 60;
      timerStatus.textContent = `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
      timerStatus.setAttribute("aria-label", `${minutes} minutes ${remainder} seconds remaining`);
      displayedTime = seconds;
    }
    timerStatus.classList.toggle("is-urgent", seconds <= 30);
  }

  function updateRunTimerHud() {
    const seconds = Math.floor(diveTime);
    if (seconds === displayedDiveTime) return;
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    runTimer.textContent = `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
    displayedDiveTime = seconds;
  }

  function updateStealthStatus() {
    const enemies = levels[selectedLevel].enemies || [];
    let status = "Quiet";
    let state = "quiet";
    if (!enemies.length) {
      status = "No sentries";
      state = "clear";
    }
    if (player.isHidden) {
      status = "Hidden";
      state = "hidden";
    } else if (enemies.some((enemy) => enemy.state === "chase")) {
      status = "Alert";
      state = "alert";
    } else if (enemies.some((enemy) => enemy.state === "investigate")) {
      status = "Heard";
      state = "heard";
    } else if (enemies.some((enemy) => enemy.state === "search")) {
      status = "Searching";
      state = "search";
    } else if (playerNoise >= 0.35) {
      status = "Noisy";
      state = "noisy";
    } else if (enemies.length && movementState === "crouching") {
      status = "Low noise";
      state = "quiet";
    }
    if (stealthStatus.textContent !== status) stealthStatus.textContent = status;
    if (stealthStatus.dataset.state !== state) stealthStatus.dataset.state = state;

    const noisePercent = Math.round(Math.min(1, playerNoise / 0.9) * 100);
    const noiseLevel = playerNoise >= 0.65 ? "HIGH" : playerNoise >= 0.35 ? "MEDIUM" : playerNoise > 0.02 ? "LOW" : "QUIET";
    const noiseDisplay = player.isHidden ? "MUTED" : noiseLevel;
    if (noiseLevelLabel.textContent !== noiseDisplay) noiseLevelLabel.textContent = noiseDisplay;
    noiseMeterFill.style.width = `${noisePercent}%`;
    noiseMeter.dataset.level = noisePercent >= 68 ? "high" : noisePercent >= 34 ? "medium" : "low";
    if (noiseMeter.getAttribute("aria-valuenow") !== String(noisePercent)) {
      noiseMeter.setAttribute("aria-valuenow", String(noisePercent));
    }
    const noiseDescription = `${noiseLevel.toLowerCase()} noise`;
    if (noiseMeter.getAttribute("aria-valuetext") !== noiseDescription) {
      noiseMeter.setAttribute("aria-valuetext", noiseDescription);
    }

    const chasing = enemies.filter((enemy) => enemy.state === "chase").length;
    const investigating = enemies.filter((enemy) => enemy.state === "investigate").length;
    const searching = enemies.filter((enemy) => enemy.state === "search").length;
    let alert = "No sentries detected";
    let alertState = "clear";
    if (chasing) {
      alert = `${chasing} robotic fish ${chasing === 1 ? "is" : "are"} chasing · hide or break away`;
      alertState = "chase";
    } else if (investigating) {
      alert = `${investigating} ${investigating === 1 ? "sentry is" : "sentries are"} investigating noise`;
      alertState = "investigate";
    } else if (searching) {
      alert = `${searching} ${searching === 1 ? "sentry is" : "sentries are"} searching nearby`;
      alertState = "search";
    } else if (enemies.length) {
      alert = `${enemies.length} robotic ${enemies.length === 1 ? "sentry patrolling" : "sentries patrolling"}`;
      alertState = "patrol";
    }
    if (enemyAlert.textContent !== alert) enemyAlert.textContent = alert;
    if (enemyAlert.dataset.state !== alertState) enemyAlert.dataset.state = alertState;
  }

  function isGuidedLevel() {
    return Boolean(levels[selectedLevel].puzzles);
  }

  function exitIsOpen() {
    const level = levels[selectedLevel];
    if (!level.exit) return false;
    if (!allPuzzleSolutionsValid(level)) return false;
    if (level.masterLedger) return masterLedgerActivated;
    return true;
  }

  function allPuzzleSolutionsValid(level) {
    return (level.puzzles || []).every((puzzle) => {
      const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
      return puzzle.solved && abacusValue(puzzle) === target;
    });
  }

  function isTideBarrierOpen(barrier) {
    const state = tideBarrierTiming(barrier).state;
    return state === "open" || state === "closing-warning";
  }

  function tideBarrierTiming(barrier) {
    const transitionDuration = barrier.transitionDuration === undefined ? 0.55 : barrier.transitionDuration;
    const warningDuration = barrier.warningDuration === undefined ? 1 : barrier.warningDuration;
    const closingWarningDuration = barrier.closingWarningDuration === undefined ? 0.75 : barrier.closingWarningDuration;
    const closedDuration = Math.max(
      0,
      barrier.period
        - barrier.openDuration
        - warningDuration
        - closingWarningDuration
        - transitionDuration * 2,
    );
    const cycle = ((hazardTime + barrier.phase) % barrier.period + barrier.period) % barrier.period;
    if (cycle < closedDuration) {
      return { state: "closed", progress: 0, remaining: closedDuration - cycle };
    }

    let phase = cycle - closedDuration;
    if (phase < warningDuration) {
      return { state: "warning", progress: 0, remaining: warningDuration - phase };
    }
    phase -= warningDuration;
    if (phase < transitionDuration) {
      return { state: "opening", progress: phase / transitionDuration, remaining: transitionDuration - phase };
    }
    phase -= transitionDuration;
    if (phase < barrier.openDuration) {
      return { state: "open", progress: 1, remaining: barrier.openDuration - phase };
    }
    phase -= barrier.openDuration;
    if (phase < closingWarningDuration) {
      return { state: "closing-warning", progress: 1, remaining: closingWarningDuration - phase };
    }
    phase -= closingWarningDuration;
    if (phase < transitionDuration) {
      return { state: "closing", progress: phase / transitionDuration, remaining: transitionDuration - phase };
    }
    return { state: "closed", progress: 0, remaining: 0 };
  }

  function tideBarrierPrompt(barrier) {
    const timing = tideBarrierTiming(barrier);
    const warningDuration = barrier.warningDuration === undefined ? 1 : barrier.warningDuration;
    const transitionDuration = barrier.transitionDuration === undefined ? 0.55 : barrier.transitionDuration;
    const closingWarningDuration = barrier.closingWarningDuration === undefined ? 0.75 : barrier.closingWarningDuration;
    if (timing.state === "closed") {
      return `Tide gate sealed · opening in ${Math.ceil(timing.remaining + warningDuration + transitionDuration)}s`;
    }
    if (timing.state === "warning") {
      return `Tide warning · gate opens in ${Math.ceil(timing.remaining + transitionDuration)}s`;
    }
    if (timing.state === "opening") return "Tide gate opening · wait for the full gap";
    if (timing.state === "open") {
      return `Tide gate open · cross now (${Math.ceil(timing.remaining + closingWarningDuration)}s)`;
    }
    if (timing.state === "closing-warning") {
      return `Tide gate closing soon · cross now (${Math.ceil(timing.remaining)}s)`;
    }
    return "Tide gate closing · wait for the next opening";
  }

  function isEnvironmentalHazardActive(hazard) {
    return ((hazardTime + hazard.phase) % hazard.period) < hazard.activeDuration;
  }

  function nearestEnemy() {
    const enemies = levels[selectedLevel].enemies;
    if (!enemies) return null;
    return enemies.reduce((nearest, enemy) => {
      const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
      return !nearest || distance < nearest.distance ? { enemy, distance } : nearest;
    }, null);
  }

  function nearbyTideBarrier() {
    const barriers = levels[selectedLevel].tideBarriers;
    if (!barriers) return null;
    return barriers.find((barrier) =>
      Math.abs(player.x - barrier.x) < 70 && player.y >= barrier.top - 20 && player.y <= barrier.bottom + 20,
    ) || null;
  }

  function nearbyOceanCurrent() {
    const currents = levels[selectedLevel].currents;
    if (!currents) return null;
    return currents.find((current) =>
      player.x >= current.x
      && player.x <= current.x + current.width
      && player.y >= current.y
      && player.y <= current.y + current.height,
    ) || null;
  }

  function nearestPuzzle() {
    if (!isGuidedLevel()) return null;
    let nearest = null;
    let nearestDistance = Infinity;
    levels[selectedLevel].puzzles.forEach((puzzle) => {
      if (puzzle.solved) return;
      const distance = Math.hypot(player.x - puzzle.x, player.y - (puzzle.y + 71));
      if (distance < nearestDistance) {
        nearest = puzzle;
        nearestDistance = distance;
      }
    });
    return nearest ? { puzzle: nearest, distance: nearestDistance } : null;
  }

  function updateInteractionPrompt() {
    if (interactionPrompt.hidden) return;
    const nearbyPuzzle = nearestPuzzle();
    const nearbyEnemy = nearestEnemy();
    const tideBarrier = nearbyTideBarrier();
    const oceanCurrent = nearbyOceanCurrent();
    const ruinHazard = nearbyEnvironmentalHazard();
    const secretPassage = nearbySecretPassage();
    const ledger = nearbyMasterLedger();
    const restorationCore = nearbyRestorationCore();
    const level = levels[selectedLevel];
    const nearExit = level.exit
      && Math.hypot(player.x - level.exit.x, player.y - level.exit.y) < 62;
    let message;
    if (activePuzzleId !== null) {
      const puzzle = level.puzzles.find((item) => item.id === activePuzzleId);
      const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
      const targetTens = Math.floor(target / 10);
      const targetOnes = target % 10;
      const place = puzzle.selectedColumn === puzzle.columns.length - 1 ? "ONES" : "TENS";
      message = puzzle.feedback || `Target ${target} · ${targetTens} tens + ${targetOnes} ones · ${place} · ←/→ column · ↑/↓ beads · E check · Esc close`;
    } else if (timeExpired) {
      message = "Time's up · press R to restart the restoration challenge";
    } else if (finished) {
      message = level.restorationCore
        ? "The reef is restored · press R to replay the finale"
        : "Exit reached · press R to explore again";
    } else if (ledger) {
      if (masterLedgerActivated) {
        message = "Master ledger balanced · reach the coral heart";
      } else {
        const solved = level.puzzles.filter((puzzle) => puzzle.solved).length;
        message = `E · master ledger · ${solved}/${level.puzzles.length} abaci solved`;
      }
    } else if (restorationCore) {
      message = masterLedgerActivated
        ? "E · restore the reef"
        : "Coral heart dormant · balance the master ledger first";
    } else if (secretPassage) {
      message = secretPassage.passage.discovered
        ? `${player.isHidden ? "Hidden · " : ""}E · slip through the hidden ruin passage`
        : `${player.isHidden ? "Hidden · " : ""}E · reveal the faint ruin passage`;
    } else if (player.isHidden) {
      message = "Hidden in the reef · press H to come out";
    } else if (alertMessage && hazardTime < alertExpiresAt) {
      message = alertMessage;
    } else if (nearbyPuzzle && nearbyPuzzle.distance < 70) {
      const [first, second] = nearbyPuzzle.puzzle.addends;
      message = `E · solve ${first} + ${second} on abacus ${nearbyPuzzle.puzzle.id + 1}`;
    } else if (nearExit) {
      message = exitIsOpen() ? "E · enter the exit gate" : exitLockedMessage();
    } else if (exitIsOpen()) {
      message = "Exit open · follow the lantern path to leave";
    } else if (nearbyEnemy && nearbyEnemy.enemy.state === "chase") {
      message = "A robotic fish is chasing you · hide or swim away";
    } else if (nearbyEnemy && nearbyEnemy.enemy.state === "investigate") {
      message = "A sentry heard movement · stay quiet or hide";
    } else if (tideBarrier) {
      message = tideBarrierPrompt(tideBarrier);
    } else if (ruinHazard) {
      message = isEnvironmentalHazardActive(ruinHazard)
        ? "Ruin hazard active · keep clear"
        : "Ruin hazard charging · time your crossing";
    } else if (nearbyEnemy && nearbyEnemy.distance < 100 && !player.isHidden) {
      message = "Robotic fish patrol nearby · hide with H";
    } else if (oceanCurrent) {
      message = "Ocean current · swim against the flow to hold position";
    } else if (isNearKelp() && isNearCover()) {
      message = "W · climb the kelp · H · hide in cover";
    } else if (isNearKelp()) {
      message = "W · climb the kelp";
    } else if (isNearCover()) {
      message = "H · hide among the coral";
    } else {
      message = "Explore the reef · E to interact · H to hide near coral";
    }
    if (interactionPrompt.textContent !== message) interactionPrompt.textContent = message;
  }

  function exitLockedMessage() {
    const puzzles = levels[selectedLevel].puzzles || [];
    const missingPuzzles = puzzles.filter((puzzle) => {
      const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
      return !puzzle.solved || abacusValue(puzzle) !== target;
    }).length;
    if (!missingPuzzles && levels[selectedLevel].masterLedger && !masterLedgerActivated) {
      return "Exit sealed · balance the master ledger";
    }
    if (!missingPuzzles) return "Exit open · press E to enter";
    return `Exit sealed · solve ${missingPuzzles} more ${missingPuzzles === 1 ? "abacus" : "abaci"}`;
  }

  function submitAbacus() {
    const puzzle = levels[selectedLevel].puzzles.find((item) => item.id === activePuzzleId);
    if (!puzzle) return;
    const value = abacusValue(puzzle);
    const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
    if (value === target) {
      puzzle.solved = true;
      puzzle.solvedAt = elapsed;
      puzzle.feedback = "";
      activePuzzleId = null;
      alertMessage = `Correct! ${target} verified · abacus ${puzzle.id + 1} complete`;
      alertExpiresAt = hazardTime + 2.6;
      spawnGlowBurst(puzzle.x, puzzle.y + 71);
      playGameSound("solve");
      saveProgress(selectedLevel);
      updateHud();
    } else {
      const tens = Math.floor(target / 10);
      const ones = target % 10;
      puzzle.feedback = `Target ${target}: set ${tens} tens and ${ones} ones · your abacus reads ${value}`;
      playGameSound("incorrect");
    }
    updateInteractionPrompt();
  }

  function adjustAbacus(amount) {
    const puzzle = levels[selectedLevel].puzzles.find((item) => item.id === activePuzzleId);
    if (!puzzle) return;
    const column = puzzle.selectedColumn;
    const nextValue = Math.max(0, Math.min(9, puzzle.columns[column] + amount));
    if (nextValue !== puzzle.columns[column]) playGameSound("bead");
    puzzle.columns[column] = nextValue;
    puzzle.feedback = "";
    saveProgress(selectedLevel);
    updateInteractionPrompt();
  }

  function adjustAbacusColumn(amount) {
    const puzzle = levels[selectedLevel].puzzles.find((item) => item.id === activePuzzleId);
    if (!puzzle) return;
    const nextColumn = Math.max(0, Math.min(puzzle.columns.length - 1, puzzle.selectedColumn + amount));
    if (nextColumn !== puzzle.selectedColumn) playGameSound("bead");
    puzzle.selectedColumn = nextColumn;
    saveProgress(selectedLevel);
    updateInteractionPrompt();
  }

  function abacusValue(puzzle) {
    return puzzle.columns.reduce(
      (value, digit) => value * 10 + digit,
      0,
    );
  }

  function interact() {
    if (timeExpired || finished) return;
    if (activePuzzleId !== null) {
      submitAbacus();
      return;
    }
    const level = levels[selectedLevel];
    const secretPassage = nearbySecretPassage();
    if (secretPassage) {
      const { passage, endpoint } = secretPassage;
      if (!passage.discovered) {
        passage.discovered = true;
        alertMessage = "A hidden passage opens through the ruins!";
        alertExpiresAt = hazardTime + 2.2;
      } else {
        const destination = passage[endpoint === "entrance" ? "exit" : "entrance"];
        player.x = destination[0];
        player.y = destination[1];
        player.isHidden = false;
        movementState = "idle";
        playerSafeUntil = hazardTime + 1.2;
        keys.clear();
        alertMessage = "You slipped through the ancient passage";
        alertExpiresAt = hazardTime + 1.8;
      }
      updateInteractionPrompt();
      return;
    }

    if (player.isHidden && !nearbyMasterLedger() && !nearbyRestorationCore()) return;
    const puzzle = nearestPuzzle();
    if (puzzle && puzzle.distance < 70) {
      activePuzzleId = puzzle.puzzle.id;
      puzzle.puzzle.feedback = "";
      playGameSound("puzzle");
      updateInteractionPrompt();
      return;
    }

    if (level.masterLedger && nearbyMasterLedger()) {
      const unsolved = level.puzzles.filter((item) => {
        const target = item.addends.reduce((sum, addend) => sum + addend, 0);
        return !item.solved || abacusValue(item) !== target;
      }).length;
      if (unsolved) {
        alertMessage = `Ledger incomplete · solve ${unsolved} more abac${unsolved === 1 ? "us" : "i"}`;
      } else {
        masterLedgerActivated = true;
        alertMessage = "Master ledger balanced · restore the coral heart!";
        spawnGlowBurst(level.masterLedger.x, level.masterLedger.y);
        playGameSound("solve");
        saveProgress(selectedLevel);
        updateHud();
      }
      alertExpiresAt = hazardTime + 2.4;
      updateInteractionPrompt();
      return;
    }

    if (level.restorationCore && nearbyRestorationCore()) {
      if (exitIsOpen()) {
        spawnGlowBurst(level.restorationCore.x, level.restorationCore.y, ["#ffef9f", "#ff9ed8", "#a0ffdd"]);
        playGameSound("restore");
        completeCurrentLevel();
      } else {
        alertMessage = masterLedgerActivated
          ? "The coral heart needs every abacus correctly balanced"
          : "The coral heart awaits a balanced master ledger";
        alertExpiresAt = hazardTime + 2.4;
      }
      updateInteractionPrompt();
      return;
    }

    if (level.exit && Math.hypot(player.x - level.exit.x, player.y - level.exit.y) < 62) {
      if (exitIsOpen()) {
        spawnGlowBurst(level.exit.x, level.exit.y);
        playGameSound("solve");
        completeCurrentLevel();
      } else {
        interactionPrompt.textContent = exitLockedMessage();
      }
      updateInteractionPrompt();
      return;
    }

  }

  function toggleHide() {
    if (player.isHidden) {
      player.isHidden = false;
      movementState = "idle";
    } else if (isNearCover()) {
      player.isHidden = true;
      keys.clear();
      movementState = "hiding";
    }
    updateStealthStatus();
    updateInteractionPrompt();
  }

  function chooseLevel(index) {
    if (!Number.isInteger(index) || !levels[index]) return;
    if (index > savedProgress.unlockedLevel) {
      saveStatus.textContent = "Finish the previous dive to unlock this reef.";
      return;
    }
    selectedLevel = index;
    resetGame(true);
    saveProgress(index);
  }

  function showPauseMenu() {
    if (!document.body.classList.contains("is-playing") || finished || timeExpired || paused) return;
    paused = true;
    keys.clear();
    pauseScreen.hidden = false;
    document.body.classList.add("is-paused");
    resumeButton.focus();
  }

  function trapOverlayFocus(overlay, event) {
    const buttons = [...overlay.querySelectorAll("button:not([hidden]):not(:disabled)")];
    if (!buttons.length) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function resumeGame() {
    paused = false;
    keys.clear();
    pauseScreen.hidden = true;
    document.body.classList.remove("is-paused");
    pauseButton.focus();
  }

  function showOutcome(isVictory) {
    paused = false;
    pauseScreen.hidden = true;
    document.body.classList.remove("is-paused");
    outcomeCard.dataset.result = isVictory ? "victory" : "failure";
    if (isVictory) {
      outcomeKicker.textContent = selectedLevel === levels.length - 1 ? "RESTORATION COMPLETE" : "REEF RESTORED";
      outcomeTitle.textContent = selectedLevel === levels.length - 1
        ? "The Coral Heart is alive!"
        : `${levels[selectedLevel].title} complete!`;
      outcomeCopy.textContent = selectedLevel === levels.length - 1
        ? `You restored the final reef and brought the current home. ${saveErrorMessage || "Your adventure progress is saved on this device."}`
        : `${levels[selectedLevel + 1].title} is now open. ${saveErrorMessage || "Your progress has been saved."}`;
      outcomePrimaryButton.textContent = selectedLevel === levels.length - 1 ? "Replay final dive" : "Next reef";
      outcomeReplayButton.hidden = selectedLevel === levels.length - 1;
    } else {
      outcomeKicker.textContent = "DIVE OVER";
      outcomeTitle.textContent = "The countdown ran out";
      outcomeCopy.textContent = saveErrorMessage
        ? `Restart the dive and try the sanctuary again. ${saveErrorMessage}`
        : "Your solved abaci are saved. Restart the dive and try the sanctuary again.";
      outcomePrimaryButton.textContent = "Restart level";
      outcomeReplayButton.hidden = true;
    }
    outcomeScreen.hidden = false;
    outcomePrimaryButton.focus();
  }

  function completeCurrentLevel() {
    const level = levels[selectedLevel];
    if (!allPuzzleSolutionsValid(level) || (level.masterLedger && !masterLedgerActivated)) {
      alertMessage = "The reef gate is still sealed · verify every abacus and balance the ledger";
      alertExpiresAt = hazardTime + 2.8;
      updateInteractionPrompt();
      return;
    }
    finished = true;
    if (!savedProgress.completedLevels.includes(selectedLevel)) {
      savedProgress.completedLevels.push(selectedLevel);
    }
    savedProgress.unlockedLevel = Math.max(
      savedProgress.unlockedLevel,
      Math.min(selectedLevel + 1, levels.length - 1),
    );
    const nextLevel = Math.min(selectedLevel + 1, levels.length - 1);
    saveProgress(nextLevel);
    updateHud();
    showOutcome(true);
  }

  function advanceToNextLevel() {
    if (selectedLevel >= levels.length - 1) {
      restartCurrentLevel();
      return;
    }
    const nextLevel = selectedLevel + 1;
    returnToMenu();
    chooseLevel(nextLevel);
    showLevelIntro();
  }

  function restartCurrentLevel() {
    startGame(false);
  }

  function startGame(restoreProgress) {
    keys.clear();
    pauseScreen.hidden = true;
    outcomeScreen.hidden = true;
    paused = false;
    interactionPrompt.hidden = false;
    storyScreen.hidden = true;
    levelIntro.hidden = true;
    resetGame(restoreProgress !== false);
    mainMenu.hidden = true;
    gameHeader.hidden = false;
    gameHud.hidden = false;
    gameFooter.hidden = false;
    document.body.classList.remove("is-paused");
    document.body.classList.add("is-playing");
    saveProgress(selectedLevel);
    spawnGlowBurst(player.x, player.y, ["#a0ffdd", "#ffe29a"]);
    playGameSound("start");
  }

  function returnToMenu() {
    const levelWasCompleted = finished;
    if (!finished && !timeExpired && document.body.classList.contains("is-playing")) {
      saveProgress(selectedLevel);
    }
    keys.clear();
    paused = false;
    interactionPrompt.hidden = true;
    storyScreen.hidden = true;
    levelIntro.hidden = true;
    pauseScreen.hidden = true;
    outcomeScreen.hidden = true;
    mainMenu.hidden = false;
    gameHeader.hidden = true;
    gameHud.hidden = true;
    gameFooter.hidden = true;
    document.body.classList.remove("is-playing", "is-paused");
    if (levelWasCompleted && savedProgress.currentLevel !== selectedLevel) {
      selectedLevel = savedProgress.currentLevel;
      resetGame(true);
    }
    refreshProgressMenu();
    document.querySelector("#play-button").focus();
  }

  function isNearKelp() {
    const level = levels[selectedLevel];
    const nearSeaweed = seaweedBeds.some((bed) =>
      Math.abs(player.x - bed.x) < 34 && player.y > bed.y - 150 && player.y < bed.y + 8,
    );
    const nearLadder = level.ladders && level.ladders.some((ladder) =>
      Math.abs(player.x - ladder.x) < 30
      && player.y >= ladder.top - player.radius - 8
      && player.y <= ladder.bottom + 12,
    );
    return nearSeaweed || Boolean(nearLadder);
  }

  function isOnWalkableSurface() {
    const level = levels[selectedLevel];
    return player.y >= world.height - 110 || (level.platforms || []).some((platform) =>
      player.x + player.radius > platform.x
      && player.x - player.radius < platform.x + platform.width
      && player.y >= platform.y - player.radius - 6
      && player.y <= platform.y + 10,
    );
  }

  function landOnPlatform(previousPosition, platformToDrop) {
    const verticalDistance = player.y - previousPosition.y;
    if (verticalDistance <= 0) return;
    const platforms = levels[selectedLevel].platforms || [];
    for (const platform of platforms) {
      if (platform === platformToDrop) continue;
      const crossingTime = (platform.y - player.radius - previousPosition.y) / verticalDistance;
      if (crossingTime < 0 || crossingTime > 1) continue;
      const crossingX = previousPosition.x + (player.x - previousPosition.x) * crossingTime;
      const overlapsPlatform = crossingX + player.radius > platform.x
        && crossingX - player.radius < platform.x + platform.width;
      if (!overlapsPlatform) continue;
      player.y = platform.y - player.radius;
      break;
    }
  }

  function segmentIntersectsAabb(start, end, left, top, right, bottom) {
    let first = 0;
    let last = 1;
    const deltaX = end.x - start.x;
    if (deltaX === 0) {
      if (start.x < left || start.x > right) return false;
    } else {
      let entry = (left - start.x) / deltaX;
      let exit = (right - start.x) / deltaX;
      if (entry > exit) [entry, exit] = [exit, entry];
      first = Math.max(first, entry);
      last = Math.min(last, exit);
      if (first > last) return false;
    }

    const deltaY = end.y - start.y;
    if (deltaY === 0) {
      return start.y >= top && start.y <= bottom;
    }

    let entry = (top - start.y) / deltaY;
    let exit = (bottom - start.y) / deltaY;
    if (entry > exit) [entry, exit] = [exit, entry];
    first = Math.max(first, entry);
    last = Math.min(last, exit);
    return first <= last;
  }

  function sweptCirclesOverlap(startA, endA, startB, endB, radius) {
    const relativeX = startA.x - startB.x;
    const relativeY = startA.y - startB.y;
    const velocityX = (endA.x - startA.x) - (endB.x - startB.x);
    const velocityY = (endA.y - startA.y) - (endB.y - startB.y);
    const velocitySquared = velocityX * velocityX + velocityY * velocityY;
    const closestTime = velocitySquared === 0
      ? 0
      : Math.max(0, Math.min(1, -(relativeX * velocityX + relativeY * velocityY) / velocitySquared));
    return Math.hypot(
      relativeX + velocityX * closestTime,
      relativeY + velocityY * closestTime,
    ) <= radius;
  }

  function supportingPlatform() {
    const level = levels[selectedLevel];
    return (level.platforms || []).find((platform) =>
      player.x + player.radius > platform.x
      && player.x - player.radius < platform.x + platform.width
      && Math.abs(player.y + player.radius - platform.y) <= 2,
    ) || null;
  }

  function isNearCover() {
    const level = levels[selectedLevel];
    const nearLevelCover = level.hidingSpots && level.hidingSpots.some((spot) =>
      Math.hypot(player.x - spot.x, player.y - spot.y) < spot.radius,
    );
    const nearSeafloorCover = player.y >= world.height - 155
      && hidingPlaces.some((place) => Math.hypot(player.x - place.x, player.y - place.y) < 100);
    return Boolean(nearLevelCover || nearSeafloorCover);
  }

  function enemyCanSeePlayer(enemy) {
    const dx = (player.x - enemy.x) * enemy.direction;
    const dy = player.y - enemy.y;
    if (Math.hypot(dx, dy) > enemy.visionRange) return false;
    const viewOffset = Math.atan2(dy, dx) - enemy.scanAngle;
    const angleDifference = Math.atan2(Math.sin(viewOffset), Math.cos(viewOffset));
    return Math.abs(angleDifference) <= enemy.viewAngle;
  }

  function enemyCanHearPlayer(enemy) {
    if (playerNoise < enemy.noiseThreshold) return false;
    const distance = Math.hypot(noiseSourceX - enemy.x, noiseSourceY - enemy.y);
    return distance <= enemy.hearingRange * playerNoise;
  }

  function updatePlayerNoise(moved, deltaTime) {
    if (!levels[selectedLevel].enemies) {
      playerNoise = 0;
      return;
    }

    if (!moved || player.isHidden) {
      playerNoise = Math.max(0, playerNoise - deltaTime);
      return;
    }

    let intensity = 0;
    if (movementState === "swimming") intensity = 0.9;
    else if (movementState === "walking") intensity = 0.62;
    else if (movementState === "climbing") intensity = 0.5;
    else if (movementState === "crouching") intensity = 0.2;
    if (intensity === 0) return;
    playerNoise = Math.max(intensity, playerNoise - deltaTime);
    noiseSourceX = player.x;
    noiseSourceY = player.y;
  }

  function applyOceanCurrents(deltaTime) {
    const currents = levels[selectedLevel].currents;
    if (!currents || player.isHidden || movementState === "crouching") return;
    const resistance = movementState === "climbing" ? 0.45 : movementState === "walking" ? 0.7 : 1;

    currents.forEach((current) => {
      if (
        player.x < current.x
        || player.x > current.x + current.width
        || player.y < current.y
        || player.y > current.y + current.height
      ) return;

      const directionLength = Math.hypot(current.dx, current.dy) || 1;
      const pulse = 0.85 + (Math.sin(hazardTime * 2.2 + current.phase) + 1) * 0.075;
      const force = current.strength * pulse * resistance * deltaTime;
      player.x += (current.dx / directionLength) * force;
      player.y += (current.dy / directionLength) * force;
    });
  }

  function moveEnemyToward(enemy, x, y, speed, deltaTime) {
    const dx = x - enemy.x;
    const dy = y - enemy.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return;
    const travel = Math.min(distance, speed * deltaTime);
    enemy.x += (dx / distance) * travel;
    enemy.y += (dy / distance) * travel;
    if (dx !== 0) enemy.direction = Math.sign(dx);
  }

  function keepEnemyAwayFromAbaci(enemy, level) {
    const horizontalClearance = abacusBoard.width / 2 + enemyAbacusHorizontalClearance;
    const zones = (level.puzzles || []).map((puzzle) => ({
      left: puzzle.x - horizontalClearance,
      right: puzzle.x + horizontalClearance,
      top: puzzle.y - enemyAbacusVerticalClearance,
      bottom: puzzle.y + abacusBoard.height + enemyAbacusVerticalClearance,
    }));
    const contains = (zone, x, y) => x > zone.left && x < zone.right && y > zone.top && y < zone.bottom;
    if (!zones.some((zone) => contains(zone, enemy.x, enemy.y))) return;

    const candidates = [];
    const xEdges = zones.flatMap((zone) => [zone.left, zone.right]);
    const yEdges = zones.flatMap((zone) => [zone.top, zone.bottom]);
    for (const zone of zones) {
      candidates.push(
        { x: zone.left, y: Math.max(zone.top, Math.min(enemy.y, zone.bottom)) },
        { x: zone.right, y: Math.max(zone.top, Math.min(enemy.y, zone.bottom)) },
        { x: Math.max(zone.left, Math.min(enemy.x, zone.right)), y: zone.top },
        { x: Math.max(zone.left, Math.min(enemy.x, zone.right)), y: zone.bottom },
      );
    }
    for (const x of xEdges) {
      for (const y of yEdges) candidates.push({ x, y });
    }

    const safeCandidates = candidates.filter((candidate) =>
      !zones.some((zone) => contains(zone, candidate.x, candidate.y)),
    );
    if (safeCandidates.length === 0) return;
    const nearest = safeCandidates.reduce((best, candidate) => {
      const distance = (candidate.x - enemy.x) ** 2 + (candidate.y - enemy.y) ** 2;
      return distance < best.distance ? { ...candidate, distance } : best;
    }, { x: 0, y: 0, distance: Infinity });
    enemy.x = nearest.x;
    enemy.y = nearest.y;
  }

  function updateLevelHazards(deltaTime, previousPosition) {
    const level = levels[selectedLevel];
    const previousEnemyPositions = (level.enemies || []).map((enemy) => ({
      enemy,
      x: enemy.x,
      y: enemy.y,
    }));

    (level.enemies || []).forEach((enemy) => {
      if (enemy.state === "patrol") {
        enemy.x += enemy.direction * enemy.speed * deltaTime;
        if (enemy.x < enemy.minX || enemy.x > enemy.maxX) {
          enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x));
          enemy.direction *= -1;
        }
        enemy.y = enemy.baseY + Math.sin(hazardTime * 2 + enemy.phase) * 4;
        enemy.scanAngle = Math.sin(hazardTime * 1.8 + enemy.phase) * enemy.scanSweep;
      }

      keepEnemyAwayFromAbaci(enemy, level);
      const seesPlayer = hazardTime >= playerSafeUntil && !player.isHidden && enemyCanSeePlayer(enemy);
      const hearsPlayer = hazardTime >= playerSafeUntil && enemyCanHearPlayer(enemy);
      if (seesPlayer) {
        if (enemy.state !== "chase") {
          alertMessage = "A robotic fish spotted you · hide or swim away";
          alertExpiresAt = hazardTime + 1.5;
          playGameSound("alert");
        }
        enemy.state = "chase";
        enemy.lastKnownX = player.x;
        enemy.lastKnownY = player.y;
        enemy.direction = player.x < enemy.x ? -1 : 1;
        enemy.scanAngle = Math.atan2(player.y - enemy.y, Math.abs(player.x - enemy.x));
      } else if (hearsPlayer) {
        if (enemy.state !== "investigate") {
          alertMessage = "A sentry heard movement · it's investigating";
          alertExpiresAt = hazardTime + 1.7;
          playGameSound("alert");
        }
        enemy.state = "investigate";
        enemy.lastKnownX = noiseSourceX;
        enemy.lastKnownY = noiseSourceY;
        enemy.investigateUntil = hazardTime + enemy.investigateDuration;
        enemy.direction = enemy.lastKnownX < enemy.x ? -1 : 1;
      } else if (enemy.state === "chase") {
        enemy.state = "search";
        enemy.searchUntil = hazardTime + enemy.searchDuration;
      } else if (enemy.state === "investigate" && hazardTime >= enemy.investigateUntil) {
        enemy.state = "search";
        enemy.searchUntil = hazardTime + enemy.searchDuration;
      }

      if (enemy.state === "chase") {
        moveEnemyToward(enemy, player.x, player.y, enemy.chaseSpeed, deltaTime);
      } else if (enemy.state === "investigate") {
        enemy.direction = enemy.lastKnownX < enemy.x ? -1 : 1;
        const noiseHeading = Math.atan2(enemy.lastKnownY - enemy.y, Math.abs(enemy.lastKnownX - enemy.x));
        enemy.scanAngle = noiseHeading + Math.sin(hazardTime * 2.8 + enemy.phase) * 0.48;
        moveEnemyToward(enemy, enemy.lastKnownX, enemy.lastKnownY, enemy.investigateSpeed, deltaTime);
      } else if (enemy.state === "search") {
        enemy.direction = enemy.lastKnownX < enemy.x ? -1 : 1;
        const searchHeading = Math.atan2(enemy.lastKnownY - enemy.y, Math.abs(enemy.lastKnownX - enemy.x));
        enemy.scanAngle = searchHeading + Math.sin(hazardTime * 3.1 + enemy.phase) * 0.55;
        moveEnemyToward(enemy, enemy.lastKnownX, enemy.lastKnownY, enemy.searchSpeed, deltaTime);
        if (hazardTime >= enemy.searchUntil) {
          enemy.state = "patrol";
          enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x));
          enemy.y = enemy.baseY;
        }
      }
      keepEnemyAwayFromAbaci(enemy, level);
    });

    for (const barrier of level.tideBarriers || []) {
      if (isTideBarrierOpen(barrier)) continue;
      const barrierLeft = barrier.x - barrier.width / 2 - player.radius;
      const barrierRight = barrier.x + barrier.width / 2 + player.radius;
      if (!segmentIntersectsAabb(
        previousPosition,
        player,
        barrierLeft,
        barrier.top - player.radius,
        barrierRight,
        barrier.bottom + player.radius,
      )) continue;

      const side = previousPosition.x <= barrier.x ? -1 : 1;
      player.x = barrier.x + side * (barrier.width / 2 + player.radius + 2);
      alertMessage = tideBarrierPrompt(barrier);
      alertExpiresAt = hazardTime + 1.8;
      break;
    }

    for (const hazard of level.hazards || []) {
      if (!isEnvironmentalHazardActive(hazard)) continue;
      const hazardTop = hazard.kind === "crusher"
        ? hazard.bottom - hazard.blockHeight
        : hazard.top;
      const hazardLeft = hazard.x - hazard.width / 2 - player.radius;
      const hazardRight = hazard.x + hazard.width / 2 + player.radius;
      if (!segmentIntersectsAabb(
        previousPosition,
        player,
        hazardLeft,
        hazardTop - player.radius,
        hazardRight,
        hazard.bottom + player.radius,
      )) continue;

      if (hazard.kind === "crusher") {
        player.x = lastCheckpoint[0];
        player.y = lastCheckpoint[1];
        movementState = "idle";
        keys.clear();
        playerSafeUntil = hazardTime + 1.2;
        alertMessage = "A ruin block crashed down · returned to the last marker";
      } else {
        const side = previousPosition.x <= hazard.x ? -1 : 1;
        player.x = hazard.x + side * (hazard.width / 2 + player.radius + 2);
        alertMessage = "An ancient vent erupted · wait for it to fade";
      }
      alertExpiresAt = hazardTime + 2.2;
      break;
    }

    if (level.checkpoints) {
      level.checkpoints.forEach((checkpoint) => {
        if (Math.hypot(player.x - checkpoint[0], player.y - checkpoint[1]) < 30) {
          lastCheckpoint = [...checkpoint];
        }
      });
    }

    const caughtBySentry = hazardTime >= playerSafeUntil && !player.isHidden
      && previousEnemyPositions.some(({ enemy, x, y }) =>
        sweptCirclesOverlap(previousPosition, player, { x, y }, enemy, 30),
      );
    if (caughtBySentry) {
      level.enemies.forEach((enemy) => {
        if (enemy.state !== "chase") return;
        enemy.state = "search";
        enemy.searchUntil = hazardTime + enemy.searchDuration;
      });
      player.x = lastCheckpoint[0];
      player.y = lastCheckpoint[1];
      movementState = "idle";
      keys.clear();
      playerSafeUntil = hazardTime + 1.5;
      alertMessage = "A robotic fish caught you · returned to the last marker";
      alertExpiresAt = hazardTime + 2.5;
    }
  }

  function update(deltaTime) {
    if (finished || timeExpired) return;
    if (document.body.classList.contains("is-playing")) {
      diveTime += deltaTime;
      updateRunTimerHud();
    }
    if (levels[selectedLevel].timeLimit && document.body.classList.contains("is-playing")) {
      timeRemaining = Math.max(0, timeRemaining - deltaTime);
      updateTimerHud();
      if (timeRemaining === 0) {
        timeExpired = true;
        playGameSound("incorrect");
        activePuzzleId = null;
        player.isHidden = false;
        keys.clear();
        movementState = "idle";
        updateHud();
        updateInteractionPrompt();
        showOutcome(false);
        return;
      }
    }
    if (activePuzzleId !== null) {
      movementState = "idle";
      playerNoise = Math.max(0, playerNoise - deltaTime);
      updateStealthStatus();
      updateInteractionPrompt();
      return;
    }

    let horizontal = 0;
    let vertical = 0;
    if (keys.has("arrowleft") || keys.has("a")) horizontal -= 1;
    if (keys.has("arrowright") || keys.has("d")) horizontal += 1;
    if (keys.has("arrowup") || keys.has("w")) vertical -= 1;
    if (keys.has("arrowdown") || keys.has("s")) vertical += 1;

    if (horizontal !== 0) facing = Math.sign(horizontal);
    const previousPosition = { x: player.x, y: player.y };
    const platformToDrop = vertical > 0 ? supportingPlatform() : null;
    const stayingHidden = player.isHidden && horizontal === 0 && vertical === 0;
    if (player.isHidden && !stayingHidden) player.isHidden = false;
    const nearSeafloor = player.y >= world.height - 110;
    const nearWalkableSurface = isOnWalkableSurface();
    const crouching = nearSeafloor && vertical > 0;
    const climbing = isNearKelp() && (vertical < 0 || (vertical > 0 && !nearSeafloor));

    if (stayingHidden) {
      movementState = "hiding";
    } else if (crouching) {
      movementState = "crouching";
      player.x += horizontal * player.speed * 0.42 * deltaTime;
    } else if (climbing) {
      movementState = "climbing";
      player.x += horizontal * player.speed * 0.22 * deltaTime;
      player.y += vertical * player.speed * 0.72 * deltaTime;
    } else {
      const magnitude = Math.hypot(horizontal, vertical) || 1;
      player.x += (horizontal / magnitude) * player.speed * deltaTime;
      player.y += (vertical / magnitude) * player.speed * deltaTime;
      movementState = nearWalkableSurface && horizontal !== 0 && vertical === 0
        ? "walking"
        : horizontal !== 0 || vertical !== 0
          ? "swimming"
          : "idle";
    }

    applyOceanCurrents(deltaTime);
    landOnPlatform(previousPosition, platformToDrop);
    player.x = Math.max(player.radius, Math.min(world.width - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(world.height - 42, player.y));
    const movedDistance = Math.hypot(player.x - previousPosition.x, player.y - previousPosition.y);
    updatePlayerNoise(movedDistance > 0.1, deltaTime);
    updateLevelHazards(deltaTime, previousPosition);

    if (!reducedMotion) {
      bubbles.forEach((bubble) => {
        bubble.y -= bubble.speed * deltaTime;
        bubble.x += Math.sin(elapsed + bubble.y / 35) * bubble.drift * deltaTime;
        if (bubble.y < -bubble.radius) {
          bubble.y = world.height + bubble.radius;
          bubble.x = Math.random() * world.width;
        }
      });

      motes.forEach((mote) => {
        mote.y -= 4 * deltaTime;
        if (mote.y < 0) mote.y = world.height;
      });
    }
    updateStealthStatus();
    updateInteractionPrompt();
  }

  function drawBackground() {
    context.fillStyle = waterGradient;
    context.fillRect(0, 0, world.width, world.height);

    drawSunbeams();
    drawDistantReef();
    context.drawImage(seafloorLayer, 0, 0, world.width, world.height);

    bubbles.forEach((bubble) => {
      const shimmer = 0.72 + (Math.sin(elapsed * 1.7 + bubble.phase) + 1) * 0.14;
      context.beginPath();
      context.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(202, 247, 243, ${shimmer * 0.22})`;
      context.fill();
      context.strokeStyle = `rgba(222, 255, 250, ${shimmer * 0.42})`;
      context.stroke();
      context.beginPath();
      context.arc(bubble.x - bubble.radius * 0.3, bubble.y - bubble.radius * 0.3, Math.max(0.8, bubble.radius * 0.22), 0, Math.PI * 2);
      context.fillStyle = "rgba(255, 255, 255, 0.7)";
      context.fill();
    });

    drawMotes();
    context.drawImage(rockLayer, 0, 0, world.width, world.height);
    seaweedBeds.forEach((bed) => drawSeaweed(bed.x, bed.y, bed.scale, bed.phase));
    coralBeds.forEach((coral) => drawCoral(coral.x, coral.y, coral.scale, coral.color));
    drawAnemone(346, 508, 15, "#50ead8", 8);
    drawAnemone(623, 513, 18, "#ff75b5", 9);
    if (selectedLevel === 0) drawLevelOne();
    else if (selectedLevel === 1) drawLevelTwo();
    else if (selectedLevel === 2) drawLevelThree();
    else if (selectedLevel === 3) drawLevelFour();
    else drawLevelFive();
  }

  function drawRoute(points, color, glow) {
    context.save();
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.setLineDash([6, 9]);
    context.lineCap = "round";
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.shadowColor = glow;
    context.shadowBlur = 11;
    context.stroke();
    context.setLineDash([]);
    context.shadowBlur = 0;
    points.forEach(([x, y], index) => {
      if (index % 2 !== 0) return;
      context.beginPath();
      context.arc(x, y, 3, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    });
    context.restore();
  }

  function drawLevelOne() {
    const level = levels[0];
    const route = [
      [68, 455], [160, 455], [160, 377], [405, 377], [405, 307],
      [660, 307], [660, 237], [850, 237], [850, 373], [850, 465], [914, 465],
    ];

    drawRoute(route, "rgba(255, 228, 157, 0.82)", "#ffe49a");
    level.platforms.forEach((platform, index) => drawReefPlatform(platform, index));
    level.ladders.forEach(drawLadder);

    const platformCorals = ["#ff8aaa", "#68e5d3", "#ffc372", "#bb91ff"];
    level.platforms.forEach((platform, index) => {
      drawCoral(platform.x + 18, platform.y + 5, 0.36, platformCorals[index % platformCorals.length]);
      drawCoral(platform.x + platform.width - 16, platform.y + 5, 0.27, platformCorals[(index + 1) % platformCorals.length]);
    });

    drawEntrance(level.spawn[0], level.spawn[1]);
    drawExit(level.exit.x, level.exit.y, exitIsOpen());
  }

  function drawLevelTwo() {
    const level = levels[1];
    const route = [
      [56, 455], [160, 455], [160, 403], [325, 403], [375, 403],
      [375, 333], [560, 333], [615, 333], [615, 263], [835, 263],
      [835, 383], [835, 465], [918, 465],
    ];

    context.save();
    context.fillStyle = "rgba(36, 36, 91, 0.15)";
    context.fillRect(0, 0, world.width, world.height);
    context.restore();
    drawRoute(route, "rgba(145, 226, 255, 0.82)", "#7de3ff");

    level.platforms.forEach(drawTwilightPlatform);
    level.ladders.forEach((ladder) => drawLadder(ladder, "#8de8ef"));
    level.hidingSpots.forEach(drawHidingSpot);
    level.tideBarriers.forEach(drawTideBarrier);
    drawEntrance(level.spawn[0], level.spawn[1]);
    drawExit(level.exit.x, level.exit.y, exitIsOpen());
  }

  function drawLevelThree() {
    const level = levels[2];
    const route = [
      [56, 455], [160, 455], [160, 403], [255, 403], [255, 328],
      [350, 328], [415, 333], [560, 333], [560, 253], [635, 253],
      [690, 273], [805, 273], [805, 373], [805, 465], [918, 465],
    ];

    context.save();
    context.fillStyle = "rgba(25, 16, 75, 0.24)";
    context.fillRect(0, 0, world.width, world.height);
    context.restore();
    drawRoute(route, "rgba(183, 170, 255, 0.84)", "#b5a6ff");
    level.currents.forEach(drawOceanCurrent);
    level.platforms.forEach((platform, index) => drawTwilightPlatform(platform, index + 1));
    level.ladders.forEach((ladder) => drawLadder(ladder, "#c0adff"));

    context.save();
    context.textAlign = "center";
    context.font = "700 9px Trebuchet MS, sans-serif";
    context.fillStyle = "rgba(228, 224, 255, 0.88)";
    level.sections.forEach((section) => context.fillText(section.label, section.x, section.y));
    context.restore();

    drawEntrance(level.spawn[0], level.spawn[1]);
    drawExit(level.exit.x, level.exit.y, exitIsOpen());
  }

  function drawLevelFour() {
    const level = levels[3];
    const route = [
      [52, 455], [140, 455], [140, 403], [300, 403], [300, 333],
      [380, 333], [465, 333], [600, 333], [600, 273], [690, 273],
      [745, 313], [745, 393], [850, 393], [850, 465], [918, 465],
    ];

    context.save();
    context.fillStyle = "rgba(25, 28, 57, 0.3)";
    context.fillRect(0, 0, world.width, world.height);
    level.ruinPillars.forEach(drawRuinPillar);
    context.restore();
    drawRoute(route, "rgba(255, 213, 135, 0.82)", "#e7bb78");

    level.platforms.forEach(drawRuinPlatform);
    level.ladders.forEach((ladder) => drawLadder(ladder, "#c8b787"));
    level.hidingSpots.forEach(drawHidingSpot);
    level.hazards.forEach(drawRuinHazard);
    level.secretPassages.forEach(drawSecretPassage);
    drawEntrance(level.spawn[0], level.spawn[1]);
    drawExit(level.exit.x, level.exit.y, exitIsOpen());
  }

  function drawLevelFive() {
    const level = levels[4];
    const route = [
      [420, 408], [480, 408], [480, 268], [170, 268], [170, 168],
      [135, 168], [365, 168], [595, 168], [825, 168], [790, 168],
      [790, 268], [480, 268], [480, 408], [480, 455],
    ];

    context.save();
    context.fillStyle = "rgba(10, 48, 69, 0.26)";
    context.fillRect(0, 0, world.width, world.height);
    context.restore();
    drawRoute(route, "rgba(143, 255, 215, 0.84)", "#6ef2d0");

    level.platforms.forEach((platform, index) => drawTwilightPlatform(platform, index + 2));
    level.ladders.forEach((ladder) => drawLadder(ladder, "#86ead0"));
    drawEntrance(level.spawn[0], level.spawn[1]);
    drawExit(level.exit.x, level.exit.y, masterLedgerActivated);
    drawRestorationCore(level.restorationCore, masterLedgerActivated, finished);
    drawMasterLedger(level.masterLedger, level.puzzles, masterLedgerActivated);
  }

  function drawMasterLedger(ledger, puzzles, activated) {
    const width = 228;
    const height = 132;
    const left = ledger.x - width / 2;
    const top = ledger.y - height / 2;
    const stone = context.createLinearGradient(left, top, left + width, top + height);
    stone.addColorStop(0, "#83d9c5");
    stone.addColorStop(0.35, "#466e78");
    stone.addColorStop(1, "#263e59");

    context.save();
    context.shadowColor = activated ? "#8fffd0" : "#51cbb9";
    context.shadowBlur = activated ? 24 : 14;
    context.fillStyle = stone;
    context.beginPath();
    context.roundRect(left, top, width, height, 12);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = activated ? "#caffdc" : "#9de8d3";
    context.lineWidth = activated ? 3 : 1.5;
    context.stroke();
    context.fillStyle = "#123c4d";
    context.beginPath();
    context.roundRect(left + 8, top + 8, width - 16, height - 16, 8);
    context.fill();

    context.textAlign = "center";
    context.fillStyle = activated ? "#c7ffdb" : "#ffe5a7";
    context.font = "700 11px Trebuchet MS, sans-serif";
    context.fillText(activated ? "MASTER LEDGER · VERIFIED" : "CENTRAL MASTER LEDGER", ledger.x, top + 24);
    puzzles.forEach((puzzle, index) => {
      const target = puzzle.addends.reduce((sum, addend) => sum + addend, 0);
      const y = top + 47 + index * 16;
      context.textAlign = "left";
      context.fillStyle = puzzle.solved ? "#aaffd8" : "#c2dcd7";
      context.font = "700 9px Trebuchet MS, sans-serif";
      context.fillText(`ENTRY 0${index + 1}`, left + 24, y);
      context.textAlign = "right";
      context.fillText(puzzle.solved ? `${target}  OK` : "PENDING", left + width - 24, y);
    });
    context.restore();
  }

  function drawRestorationCore(core, ledgerBalanced, restored) {
    const pulse = 1 + Math.sin(elapsed * 2.8) * 0.07;
    const color = restored ? "#b6ffba" : ledgerBalanced ? "#79ffe0" : "#a8a8bb";
    context.save();
    context.translate(core.x, core.y);
    context.scale(pulse, pulse);
    const aura = context.createRadialGradient(0, 0, 4, 0, 0, 66);
    aura.addColorStop(0, restored ? "rgba(190, 255, 178, 0.58)" : ledgerBalanced ? "rgba(109, 255, 219, 0.46)" : "rgba(109, 184, 197, 0.22)");
    aura.addColorStop(1, "rgba(71, 214, 190, 0)");
    context.fillStyle = aura;
    context.beginPath();
    context.arc(0, 0, 66, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = color;
    context.globalAlpha = ledgerBalanced ? 0.8 : 0.4;
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(0, 0, 40, 25, 0, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
    context.shadowColor = color;
    context.shadowBlur = ledgerBalanced ? 20 : 8;
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, 14);
    context.bezierCurveTo(-43, -13, -25, -44, 0, -25);
    context.bezierCurveTo(25, -44, 43, -13, 0, 14);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#f4fff0";
    context.beginPath();
    context.arc(0, -10, 5, 0, Math.PI * 2);
    context.fill();
    context.textAlign = "center";
    context.fillStyle = restored ? "#eaffd7" : ledgerBalanced ? "#cafff0" : "#c4d9d9";
    context.font = "700 8px Trebuchet MS, sans-serif";
    context.fillText(restored ? "REEF RESTORED" : ledgerBalanced ? "AWAKEN THE HEART" : "CORAL HEART", 0, 43);
    context.restore();
  }

  function drawRuinPillar(pillar, index) {
    const width = index === 1 ? 46 : 54;
    const stone = context.createLinearGradient(pillar.x - width / 2, 0, pillar.x + width / 2, 0);
    stone.addColorStop(0, "rgba(46, 63, 83, 0.7)");
    stone.addColorStop(0.5, "rgba(112, 126, 128, 0.66)");
    stone.addColorStop(1, "rgba(43, 52, 75, 0.76)");
    context.save();
    context.fillStyle = stone;
    context.fillRect(pillar.x - width / 2, pillar.top, width, pillar.bottom - pillar.top);
    context.fillStyle = "rgba(190, 170, 127, 0.58)";
    context.fillRect(pillar.x - width / 2 - 7, pillar.top + 6, width + 14, 11);
    context.fillRect(pillar.x - width / 2 - 8, pillar.bottom - 12, width + 16, 12);
    context.strokeStyle = "rgba(226, 209, 157, 0.3)";
    context.lineWidth = 1;
    for (let groove = -1; groove <= 1; groove += 1) {
      context.beginPath();
      context.moveTo(pillar.x + groove * 12, pillar.top + 24);
      context.lineTo(pillar.x + groove * 12, pillar.bottom - 22);
      context.stroke();
    }
    for (let glyphY = pillar.top + 48; glyphY < pillar.bottom - 28; glyphY += 66) {
      context.strokeStyle = "rgba(238, 203, 123, 0.47)";
      context.beginPath();
      context.moveTo(pillar.x - 7, glyphY);
      context.lineTo(pillar.x + 7, glyphY + 5);
      context.lineTo(pillar.x - 2, glyphY + 11);
      context.stroke();
    }
    context.restore();
  }

  function drawRuinPlatform(platform, index) {
    const stone = context.createLinearGradient(0, platform.y, 0, platform.y + 24);
    stone.addColorStop(0, "#bea979");
    stone.addColorStop(0.25, "#737c7c");
    stone.addColorStop(1, "#39485d");
    context.save();
    context.shadowColor = "rgba(5, 15, 30, 0.72)";
    context.shadowBlur = 14;
    context.shadowOffsetY = 7;
    context.fillStyle = stone;
    context.beginPath();
    context.moveTo(platform.x + 7, platform.y + 5);
    context.lineTo(platform.x + 23, platform.y);
    context.lineTo(platform.x + platform.width - 18, platform.y + 2);
    context.lineTo(platform.x + platform.width - 4, platform.y + 9);
    context.lineTo(platform.x + platform.width - 12, platform.y + 23);
    context.lineTo(platform.x + 8, platform.y + 21);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;
    context.strokeStyle = "rgba(255, 225, 160, 0.68)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(platform.x + 19, platform.y + 4);
    context.lineTo(platform.x + platform.width - 20, platform.y + 5);
    context.stroke();
    context.strokeStyle = "rgba(37, 45, 59, 0.75)";
    context.beginPath();
    context.moveTo(platform.x + platform.width * 0.38, platform.y + 8);
    context.lineTo(platform.x + platform.width * 0.4, platform.y + 15);
    context.lineTo(platform.x + platform.width * 0.46, platform.y + 19);
    context.moveTo(platform.x + platform.width * 0.78, platform.y + 8);
    context.lineTo(platform.x + platform.width * 0.75, platform.y + 14);
    context.stroke();
    context.fillStyle = index % 2 ? "rgba(122, 224, 211, 0.72)" : "rgba(241, 197, 125, 0.72)";
    context.beginPath();
    context.arc(platform.x + platform.width / 2, platform.y + 5, 2.2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawRuinHazard(hazard) {
    const active = isEnvironmentalHazardActive(hazard);
    context.save();
    if (hazard.kind === "crusher") {
      const blockY = active ? hazard.bottom - hazard.blockHeight : hazard.top + 8;
      context.fillStyle = "rgba(28, 37, 55, 0.68)";
      context.fillRect(hazard.x - hazard.width / 2 - 5, hazard.top, hazard.width + 10, hazard.bottom - hazard.top);
      context.fillStyle = active ? "#b77768" : "#7c8581";
      context.strokeStyle = active ? "#ffc397" : "#c2b58f";
      context.lineWidth = 2;
      context.fillRect(hazard.x - hazard.width / 2, blockY, hazard.width, hazard.blockHeight);
      context.strokeRect(hazard.x - hazard.width / 2, blockY, hazard.width, hazard.blockHeight);
      context.fillStyle = "rgba(241, 214, 161, 0.75)";
      context.fillRect(hazard.x - hazard.width / 2 + 5, blockY + 8, hazard.width - 10, 3);
      context.fillStyle = "#f4d28e";
      context.font = "700 7px Trebuchet MS, sans-serif";
      context.textAlign = "center";
      context.fillText(active ? "CRUSH" : "BLOCK", hazard.x, hazard.top - 6);
    } else {
      context.fillStyle = "rgba(34, 57, 69, 0.62)";
      context.fillRect(hazard.x - hazard.width / 2, hazard.top, hazard.width, hazard.bottom - hazard.top);
      context.fillStyle = active ? "rgba(255, 143, 111, 0.38)" : "rgba(112, 219, 211, 0.13)";
      context.shadowColor = active ? "#ff8f6f" : "#75e4d8";
      context.shadowBlur = active ? 20 : 8;
      context.fillRect(hazard.x - hazard.width / 2 + 7, hazard.top, hazard.width - 14, hazard.bottom - hazard.top);
      context.shadowBlur = 0;
      context.strokeStyle = active ? "rgba(255, 215, 170, 0.9)" : "rgba(157, 228, 213, 0.34)";
      context.lineWidth = 2;
      for (let y = hazard.top + 10; y < hazard.bottom; y += 24) {
        const sway = active ? Math.sin(hazardTime * 8 + y) * 7 : 0;
        context.beginPath();
        context.moveTo(hazard.x + sway, y);
        context.lineTo(hazard.x - sway, Math.min(hazard.bottom, y + 13));
        context.stroke();
      }
      context.fillStyle = active ? "#ffd0a4" : "#a8e7d9";
      context.font = "700 7px Trebuchet MS, sans-serif";
      context.textAlign = "center";
      context.fillText(active ? "VENT" : "COOL", hazard.x, hazard.top - 6);
    }
    context.restore();
  }

  function drawSecretPassage(passage) {
    const endpoints = [passage.entrance, passage.exit];
    context.save();
    if (passage.discovered) {
      context.beginPath();
      context.moveTo(passage.entrance[0], passage.entrance[1]);
      context.lineTo(passage.exit[0], passage.exit[1]);
      context.setLineDash([3, 7]);
      context.strokeStyle = "rgba(155, 244, 224, 0.72)";
      context.lineWidth = 2;
      context.shadowColor = "#82f4d4";
      context.shadowBlur = 12;
      context.stroke();
      context.setLineDash([]);
    }
    endpoints.forEach(([x, y]) => {
      const shimmer = 0.25 + (Math.sin(elapsed * 2.5 + x) + 1) * 0.12;
      context.globalAlpha = passage.discovered ? 0.9 : shimmer;
      context.strokeStyle = passage.discovered ? "#99f2d8" : "#e6ce91";
      context.shadowColor = passage.discovered ? "#7af0d2" : "#dac383";
      context.shadowBlur = passage.discovered ? 15 : 6;
      context.lineWidth = passage.discovered ? 2.5 : 1.5;
      context.beginPath();
      context.arc(x, y, passage.discovered ? 17 : 9, Math.PI, 0);
      context.stroke();
      context.beginPath();
      context.arc(x, y, 3, 0, Math.PI * 2);
      context.fillStyle = passage.discovered ? "#b7ffe6" : "#efd99d";
      context.fill();
    });
    context.restore();
  }

  function drawOceanCurrent(current, index) {
    const tint = index % 2 ? "#b49aff" : "#71e5ee";
    context.save();
    context.globalAlpha = 0.14;
    context.fillStyle = tint;
    context.strokeStyle = tint;
    context.lineWidth = 1.5;
    context.shadowColor = tint;
    context.shadowBlur = 12;
    context.beginPath();
    context.roundRect(current.x, current.y, current.width, current.height, 18);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.globalAlpha = 0.8;

    const angle = Math.atan2(current.dy, current.dx);
    for (let lane = 0; lane < 3; lane += 1) {
      const progress = (hazardTime * 42 + lane * 27 + current.phase * 18) % (current.width - 16);
      const x = current.x + 8 + progress;
      const y = current.y + current.height * (lane + 1) / 4
        + Math.sin(hazardTime * 2.4 + lane + current.phase) * 4;
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.beginPath();
      context.moveTo(-5, -4);
      context.lineTo(1, 0);
      context.lineTo(-5, 4);
      context.moveTo(-1, -4);
      context.lineTo(5, 0);
      context.lineTo(-1, 4);
      context.stroke();
      context.restore();
    }

    context.globalAlpha = 0.7;
    context.textAlign = "center";
    context.font = "700 7px Trebuchet MS, sans-serif";
    context.fillText("FLOW", current.x + current.width / 2, current.y + current.height - 5);
    context.restore();
  }

  function drawTwilightPlatform(platform, index) {
    const height = 22;
    const stone = context.createLinearGradient(0, platform.y, 0, platform.y + height);
    stone.addColorStop(0, "#87d1d1");
    stone.addColorStop(0.3, "#527c9b");
    stone.addColorStop(1, "#30385f");

    context.save();
    context.shadowColor = "rgba(5, 14, 47, 0.6)";
    context.shadowBlur = 15;
    context.shadowOffsetY = 7;
    context.fillStyle = stone;
    context.beginPath();
    context.moveTo(platform.x + 8, platform.y + 5);
    context.quadraticCurveTo(platform.x + 17, platform.y - 5, platform.x + 33, platform.y + 1);
    context.lineTo(platform.x + platform.width - 26, platform.y + 1);
    context.quadraticCurveTo(platform.x + platform.width - 6, platform.y - 5, platform.x + platform.width - 3, platform.y + 8);
    context.lineTo(platform.x + platform.width - 10, platform.y + height - 4);
    context.quadraticCurveTo(platform.x + platform.width / 2, platform.y + height + 5, platform.x + 5, platform.y + height - 3);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;
    context.strokeStyle = "rgba(185, 248, 255, 0.8)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(platform.x + 16, platform.y + 3);
    context.lineTo(platform.x + platform.width - 18, platform.y + 3);
    context.stroke();

    for (let tuft = 0; tuft < 3; tuft += 1) {
      drawCoral(
        platform.x + 28 + tuft * ((platform.width - 56) / 2),
        platform.y + 5,
        0.25 + (tuft % 2) * 0.05,
        index % 2 ? "#9deaff" : "#c2a8ff",
      );
    }
    context.restore();
  }

  function drawHidingSpot(spot) {
    context.save();
    context.fillStyle = "rgba(9, 29, 67, 0.66)";
    context.strokeStyle = "rgba(135, 233, 239, 0.7)";
    context.lineWidth = 2;
    context.shadowColor = "#79e4ed";
    context.shadowBlur = 12;
    context.beginPath();
    context.moveTo(spot.x - 30, spot.y + 13);
    context.lineTo(spot.x - 30, spot.y - 7);
    context.quadraticCurveTo(spot.x, spot.y - 43, spot.x + 30, spot.y - 7);
    context.lineTo(spot.x + 30, spot.y + 13);
    context.closePath();
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = "#d4fbff";
    context.font = "700 8px Trebuchet MS, sans-serif";
    context.textAlign = "center";
    context.fillText("HIDE", spot.x, spot.y - 48);
    context.restore();
    drawCoral(spot.x - 30, spot.y + 12, 0.34, "#68dbc9");
    drawCoral(spot.x + 31, spot.y + 12, 0.32, "#9d9cf7");
  }

  function drawTideBarrier(barrier) {
    const timing = tideBarrierTiming(barrier);
    const transitionDuration = barrier.transitionDuration === undefined ? 0.55 : barrier.transitionDuration;
    const closingWarningDuration = barrier.closingWarningDuration === undefined ? 0.75 : barrier.closingWarningDuration;
    const smoothProgress = timing.progress * timing.progress * (3 - 2 * timing.progress);
    const progress = timing.state === "opening"
      ? smoothProgress
      : timing.state === "closing"
        ? 1 - smoothProgress
        : timing.state === "open" || timing.state === "closing-warning"
          ? 1
          : 0;
    const beamHeight = barrier.bottom - barrier.top;
    const gapHeight = beamHeight * progress;
    const gapTop = barrier.top + (beamHeight - gapHeight) / 2;
    const gapBottom = gapTop + gapHeight;
    const color = timing.state === "closed"
      ? "#ff819b"
      : timing.state === "warning"
        ? "#ffd078"
        : timing.state === "closing-warning"
          ? "#ffc07a"
          : timing.state === "closing"
            ? "#ff9a9e"
            : "#8de9dc";
    const warning = timing.state === "warning" || timing.state === "closing-warning";
    const blink = reducedMotion ? 1 : 0.58 + (Math.sin(hazardTime * 9) + 1) * 0.2;
    let label = "SEALED";
    if (timing.state === "warning") label = `OPENING IN ${Math.ceil(timing.remaining + transitionDuration)}s`;
    else if (timing.state === "opening") label = "OPENING";
    else if (timing.state === "open") label = `OPEN · ${Math.ceil(timing.remaining + closingWarningDuration)}s`;
    else if (timing.state === "closing-warning") label = `CLOSES IN ${Math.ceil(timing.remaining)}s`;
    else if (timing.state === "closing") label = "CLOSING";
    else label = `SEALED · WARN IN ${Math.ceil(timing.remaining)}s`;

    context.save();
    context.lineWidth = 4;
    context.strokeStyle = "#9ebfd0";
    context.shadowColor = color;
    context.shadowBlur = warning ? 15 * blink : 9;
    context.beginPath();
    context.moveTo(barrier.x - barrier.width / 2 - 6, barrier.top);
    context.lineTo(barrier.x - barrier.width / 2 - 6, barrier.bottom);
    context.moveTo(barrier.x + barrier.width / 2 + 6, barrier.top);
    context.lineTo(barrier.x + barrier.width / 2 + 6, barrier.bottom);
    context.stroke();
    context.shadowBlur = 0;

    if (gapTop > barrier.top) {
      const current = context.createLinearGradient(barrier.x - barrier.width / 2, 0, barrier.x + barrier.width / 2, 0);
      current.addColorStop(0, "rgba(255, 109, 151, 0.14)");
      current.addColorStop(0.5, `rgba(255, 153, 182, ${warning ? 0.72 * blink : 0.58})`);
      current.addColorStop(1, "rgba(255, 109, 151, 0.14)");
      context.fillStyle = current;
      context.fillRect(barrier.x - barrier.width / 2, barrier.top, barrier.width, gapTop - barrier.top);
    }
    if (gapBottom < barrier.bottom) {
      const current = context.createLinearGradient(barrier.x - barrier.width / 2, 0, barrier.x + barrier.width / 2, 0);
      current.addColorStop(0, "rgba(255, 109, 151, 0.14)");
      current.addColorStop(0.5, `rgba(255, 153, 182, ${warning ? 0.72 * blink : 0.58})`);
      current.addColorStop(1, "rgba(255, 109, 151, 0.14)");
      context.fillStyle = current;
      context.fillRect(barrier.x - barrier.width / 2, gapBottom, barrier.width, barrier.bottom - gapBottom);
    }

    if (gapHeight >= beamHeight) {
      context.globalAlpha = 0.42;
      context.setLineDash([5, 8]);
      context.strokeStyle = color;
      context.lineWidth = 2;
      for (let wave = 0; wave < 3; wave += 1) {
        const y = barrier.top + 28 + wave * 24;
        context.beginPath();
        context.moveTo(barrier.x - 11, y);
        context.quadraticCurveTo(barrier.x, y - 8, barrier.x + 11, y);
        context.stroke();
      }
      context.setLineDash([]);
    } else {
      context.strokeStyle = warning ? `rgba(255, 240, 196, ${0.62 * blink})` : "rgba(255, 218, 234, 0.82)";
      context.lineWidth = 1.5;
      for (let y = barrier.top + 9; y < barrier.bottom; y += 18) {
        if (y >= gapTop && y <= gapBottom) continue;
        const sway = Math.sin(hazardTime * 5 + y) * 4;
        context.beginPath();
        context.moveTo(barrier.x - barrier.width / 2 + 4, y);
        context.quadraticCurveTo(barrier.x + sway, y + 6, barrier.x + 8, y);
        context.stroke();
      }
    }

    context.globalAlpha = warning ? blink : 1;
    context.fillStyle = color;
    context.shadowColor = color;
    context.shadowBlur = warning ? 14 : 8;
    context.beginPath();
    context.arc(barrier.x - barrier.width / 2 - 6, barrier.top + 7, warning ? 4 : 2.5, 0, Math.PI * 2);
    context.arc(barrier.x + barrier.width / 2 + 6, barrier.top + 7, warning ? 4 : 2.5, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = color;
    context.font = "700 8px Trebuchet MS, sans-serif";
    context.textAlign = "center";
    context.fillText(label, barrier.x, barrier.top - 8);
    context.restore();
  }

  function drawRoboticFish(enemy) {
    const tailSwing = Math.sin(hazardTime * 9 + enemy.phase) * 0.18;
    context.save();
    context.translate(enemy.x, enemy.y + Math.sin(hazardTime * 3 + enemy.phase) * 2);
    context.scale(enemy.direction, 1);

    const scanning = enemy.state === "chase"
      ? "#ff4a70"
      : enemy.state === "investigate" || enemy.state === "search"
        ? "#ffc66d"
        : "#ff648f";
    const scanPulse = 0.8 + (Math.sin(hazardTime * 5 + enemy.phase) + 1) * 0.1;
    context.save();
    context.rotate(enemy.scanAngle);
    context.globalAlpha = (enemy.state === "chase" ? 0.3 : enemy.state === "investigate" || enemy.state === "search" ? 0.19 : 0.13) * scanPulse;
    context.fillStyle = scanning;
    context.beginPath();
    context.moveTo(0, 0);
    context.arc(0, 0, enemy.visionRange, -enemy.viewAngle, enemy.viewAngle);
    context.closePath();
    context.fill();
    context.restore();

    context.save();
    context.rotate(tailSwing);
    context.fillStyle = "#576b91";
    context.strokeStyle = "#b5d6e8";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-14, 0);
    context.lineTo(-29, -11);
    context.lineTo(-27, 11);
    context.closePath();
    context.fill();
    context.stroke();
    context.restore();

    const metal = context.createLinearGradient(-18, -14, 18, 12);
    metal.addColorStop(0, "#e1e6e9");
    metal.addColorStop(0.35, "#8199b7");
    metal.addColorStop(1, "#435678");
    context.fillStyle = metal;
    context.strokeStyle = "#d9eff6";
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    context.fillStyle = "#647b9b";
    context.beginPath();
    context.moveTo(-4, -10);
    context.lineTo(4, -21);
    context.lineTo(11, -9);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(-2, 10);
    context.lineTo(7, 19);
    context.lineTo(12, 9);
    context.closePath();
    context.fill();

    context.strokeStyle = "#e6f4f3";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-5, -12);
    context.lineTo(-5, 12);
    context.moveTo(1, -12);
    context.lineTo(1, 12);
    context.stroke();

    const eyePulse = 0.7 + (Math.sin(hazardTime * 12) + 1) * 0.15;
    context.shadowColor = scanning;
    context.shadowBlur = enemy.state === "chase" ? 18 : 12;
    context.globalAlpha = eyePulse;
    context.fillStyle = scanning;
    context.beginPath();
    context.arc(11, -2, 3.2, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.shadowBlur = 0;
    context.fillStyle = "#122e50";
    context.beginPath();
    context.arc(11, -2, 1.2, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#d0e5e9";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-1, -11);
    context.lineTo(-1, -19);
    context.stroke();
    context.fillStyle = "#ff8299";
    context.beginPath();
    context.arc(-1, -20, 2.2, 0, Math.PI * 2);
    context.fill();
    if (enemy.state === "chase" || enemy.state === "investigate") {
      context.fillStyle = "#fff1bd";
      context.font = "700 15px Trebuchet MS, sans-serif";
      context.textAlign = "center";
      context.fillText(enemy.state === "chase" ? "!" : "?", 0, -31);
    }
    context.restore();
  }

  function drawReefPlatform(platform, index) {
    const top = platform.y;
    const height = 22;
    const stone = context.createLinearGradient(0, top, 0, top + height);
    stone.addColorStop(0, "#75b5a4");
    stone.addColorStop(0.28, "#477d7a");
    stone.addColorStop(1, "#244e61");

    context.save();
    context.shadowColor = "rgba(1, 23, 40, 0.45)";
    context.shadowBlur = 13;
    context.shadowOffsetY = 7;
    context.fillStyle = stone;
    context.beginPath();
    context.moveTo(platform.x + 8, top + 5);
    context.quadraticCurveTo(platform.x + 13, top - 4, platform.x + 30, top + 1);
    context.lineTo(platform.x + platform.width - 24, top + 1);
    context.quadraticCurveTo(platform.x + platform.width - 8, top - 3, platform.x + platform.width - 3, top + 8);
    context.lineTo(platform.x + platform.width - 8, top + height - 4);
    context.quadraticCurveTo(platform.x + platform.width / 2, top + height + 5, platform.x + 5, top + height - 3);
    context.closePath();
    context.fill();
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;

    context.strokeStyle = "rgba(204, 255, 221, 0.78)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(platform.x + 16, top + 3);
    context.lineTo(platform.x + platform.width - 18, top + 3);
    context.stroke();

    context.fillStyle = index % 2 ? "#b5f0cf" : "#ffd78e";
    for (let mark = 0; mark < 4; mark += 1) {
      const x = platform.x + 34 + mark * ((platform.width - 68) / 3);
      context.globalAlpha = 0.6;
      context.beginPath();
      context.arc(x, top + 8, 1.5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawLadder(ladder, color = "#d5b879") {
    const railGap = 11;
    context.save();
    context.strokeStyle = color;
    context.lineWidth = 4;
    context.lineCap = "round";
    context.shadowColor = color;
    context.shadowBlur = 6;
    context.beginPath();
    context.moveTo(ladder.x - railGap, ladder.top);
    context.lineTo(ladder.x - railGap, ladder.bottom);
    context.moveTo(ladder.x + railGap, ladder.top);
    context.lineTo(ladder.x + railGap, ladder.bottom);
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = "#ddfbff";
    context.lineWidth = 2;
    for (let y = ladder.top + 10; y < ladder.bottom; y += 14) {
      context.beginPath();
      context.moveTo(ladder.x - railGap + 1, y);
      context.lineTo(ladder.x + railGap - 1, y);
      context.stroke();
    }
    context.restore();
  }

  function drawEntrance(x, y) {
    context.save();
    context.translate(x, y);
    context.strokeStyle = "#7de8d4";
    context.lineWidth = 4;
    context.shadowColor = "#6ce9d5";
    context.shadowBlur = 15;
    context.beginPath();
    context.arc(0, 0, 24, Math.PI * 0.88, Math.PI * 2.12);
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = "rgba(30, 147, 151, 0.22)";
    context.beginPath();
    context.ellipse(0, 0, 17, 26, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.textAlign = "center";
    context.fillStyle = "#d9fff1";
    context.font = "700 9px Trebuchet MS, sans-serif";
    context.fillText("ENTRANCE", 0, -34);
    context.restore();
  }

  function drawExit(x, y, open) {
    context.save();
    context.translate(x, y);
    const gateColor = open ? "#9bffe0" : "#ffc777";
    context.strokeStyle = gateColor;
    context.lineWidth = 5;
    context.shadowColor = gateColor;
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(0, -2, 24, Math.PI, Math.PI * 2);
    context.lineTo(24, 4);
    context.moveTo(-24, -2);
    context.lineTo(-24, 4);
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = open ? "rgba(97, 255, 215, 0.3)" : "rgba(255, 195, 115, 0.22)";
    context.beginPath();
    context.ellipse(0, 1, 17, 21, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.textAlign = "center";
    context.fillStyle = gateColor;
    context.font = "700 10px Trebuchet MS, sans-serif";
    context.fillText(open ? "EXIT OPEN" : "EXIT", 0, -34);
    context.restore();
  }

  function drawAbacusPuzzle(puzzle) {
    const width = abacusBoard.width;
    const height = abacusBoard.height;
    const left = puzzle.x - width / 2;
    const frame = context.createLinearGradient(left, puzzle.y, left + width, puzzle.y + height);
    frame.addColorStop(0, "#e1bd80");
    frame.addColorStop(0.48, "#a87551");
    frame.addColorStop(1, "#654b48");

    const celebration = !reducedMotion && puzzle.solved && puzzle.solvedAt !== null
      ? Math.max(0, 1 - (elapsed - puzzle.solvedAt) / 1.25)
      : 0;
    context.save();
    if (celebration > 0) {
      const centerY = puzzle.y + height / 2;
      context.translate(puzzle.x, centerY);
      context.scale(1 + celebration * 0.045, 1 + celebration * 0.045);
      context.translate(-puzzle.x, -centerY);
    }
    context.shadowColor = puzzle.solved ? "#87ffda" : "#142f43";
    context.shadowBlur = puzzle.solved ? 17 + celebration * 16 : 10;
    context.fillStyle = frame;
    context.beginPath();
    context.roundRect(left, puzzle.y, width, height, 8);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = puzzle.id === activePuzzleId ? "#fff0b0" : "#f1d9a8";
    context.lineWidth = puzzle.id === activePuzzleId ? 3 : 1.5;
    context.stroke();

    context.fillStyle = "#173c4c";
    context.beginPath();
    context.roundRect(left + 8, puzzle.y + 8, width - 16, height - 16, 5);
    context.fill();

    context.textAlign = "center";
    context.fillStyle = puzzle.solved ? "#9dffdc" : "#ffe7ad";
    context.font = "700 9px Trebuchet MS, sans-serif";
    context.fillText(`ANCIENT ABACUS ${puzzle.id + 1}`, puzzle.x, puzzle.y + 19);
    context.fillStyle = "#f4e3ba";
    context.font = "700 11px Trebuchet MS, sans-serif";
    const sum = puzzle.addends.reduce((total, addend) => total + addend, 0);
    context.fillText(`${puzzle.addends[0]} + ${puzzle.addends[1]} = ${sum}`, puzzle.x, puzzle.y + 34);
    context.fillStyle = "#a9e8d9";
    context.font = "700 9px Trebuchet MS, sans-serif";
    const displayValue = String(abacusValue(puzzle)).padStart(puzzle.columns.length, "0");
    context.fillText(`CURRENT VALUE  ${displayValue}`, puzzle.x, puzzle.y + 47);

    const columnNames = ["TENS", "ONES"];
    const beamY = puzzle.y + 76;
    puzzle.columns.forEach((digit, columnIndex) => {
      const columnX = puzzle.x + (columnIndex - (puzzle.columns.length - 1) / 2) * 70;
      const selected = columnIndex === puzzle.selectedColumn && puzzle.id === activePuzzleId;
      if (selected) {
        context.fillStyle = "rgba(255, 227, 155, 0.13)";
        context.beginPath();
        context.roundRect(columnX - 27, puzzle.y + 51, 54, 84, 6);
        context.fill();
      }

      context.fillStyle = selected ? "#fff0b0" : "#b9d8c8";
      context.font = "700 8px Trebuchet MS, sans-serif";
      context.fillText(columnNames[columnIndex], columnX, puzzle.y + 61);

      context.strokeStyle = "#a4c6ac";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(columnX, puzzle.y + 63);
      context.lineTo(columnX, puzzle.y + 136);
      context.stroke();

      context.strokeStyle = "#dbbd81";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(columnX - 25, beamY);
      context.lineTo(columnX + 25, beamY);
      context.stroke();

      const heavenActive = digit >= 5;
      drawAbacusBead(columnX, heavenActive ? beamY - 6 : puzzle.y + 68, heavenActive ? "#ffb976" : "#75d9cf");

      const earthActive = digit % 5;
      for (let beadIndex = 0; beadIndex < 4; beadIndex += 1) {
        const active = beadIndex < earthActive;
        const beadY = active
          ? beamY + 8 + beadIndex * 9
          : beamY + 39 + (beadIndex - earthActive) * 6;
        drawAbacusBead(columnX, beadY, active ? "#ffb976" : "#75d9cf");
      }
    });

    context.fillStyle = "#efffe4";
    context.font = "700 8px Trebuchet MS, sans-serif";
    context.fillText(puzzle.solved ? "SUM VERIFIED" : "UP / DOWN  ·  MOVE BEADS", puzzle.x, puzzle.y + 137);
    context.restore();
  }

  function drawAbacusBead(x, y, color) {
    const gradient = context.createRadialGradient(x - 2, y - 3, 1, x, y, 7);
    gradient.addColorStop(0, "#fff1bd");
    gradient.addColorStop(0.38, color);
    gradient.addColorStop(1, "#397c83");
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, 5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#fff3c7";
    context.lineWidth = 0.8;
    context.stroke();
  }

  function drawSunbeams() {
    context.save();
    context.beginPath();
    context.rect(0, 0, world.width, world.height);
    context.clip();

    context.fillStyle = sunbeamGlow;
    context.fillRect(0, 0, world.width, world.height);

    for (let ray = 0; ray < 6; ray += 1) {
      const drift = Math.sin(elapsed * 0.32 + ray * 1.6) * 25;
      const x = 70 + ray * 175 + drift;
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x + 24, 0);
      context.lineTo(x + 150 + ray * 8, 460);
      context.lineTo(x - 100 + ray * 5, 460);
      context.closePath();
      context.fillStyle = `rgba(176, 255, 227, ${0.025 + (Math.sin(elapsed * 0.55 + ray) + 1) * 0.012})`;
      context.fill();
    }

    context.globalAlpha = 0.1;
    context.strokeStyle = "#c5fff0";
    context.lineWidth = 1;
    for (let line = 0; line < 7; line += 1) {
      const y = 110 + line * 42;
      context.beginPath();
      for (let x = 0; x <= world.width; x += 16) {
        const wave = Math.sin(x * 0.018 + elapsed * 0.7 + line) * 4;
        if (x === 0) context.moveTo(x, y + wave);
        else context.lineTo(x, y + wave);
      }
      context.stroke();
    }
    context.restore();
  }

  function drawDistantReef() {
    context.save();
    context.fillStyle = "rgba(14, 77, 91, 0.48)";
    context.beginPath();
    context.moveTo(0, 448);
    context.quadraticCurveTo(110, 406, 220, 444);
    context.quadraticCurveTo(340, 470, 450, 432);
    context.quadraticCurveTo(560, 400, 690, 444);
    context.quadraticCurveTo(820, 468, 960, 422);
    context.lineTo(960, 510);
    context.lineTo(0, 510);
    context.closePath();
    context.fill();

    const silhouettes = [
      [160, 453, 1.4, "#278b89"],
      [310, 460, 0.9, "#2c9c91"],
      [650, 453, 1.25, "#268c89"],
      [820, 450, 1.5, "#318e8b"],
    ];
    silhouettes.forEach(([x, y, scale, color]) => drawCoral(x, y, scale, color, false));
    context.restore();
  }

  function drawSeafloor() {
    const sand = context.createLinearGradient(0, 465, 0, world.height);
    sand.addColorStop(0, "#b47b60");
    sand.addColorStop(0.38, "#795b57");
    sand.addColorStop(1, "#314553");
    context.fillStyle = sand;
    context.beginPath();
    context.moveTo(0, 492);
    context.bezierCurveTo(170, 463, 270, 507, 420, 491);
    context.bezierCurveTo(620, 468, 740, 519, 960, 480);
    context.lineTo(world.width, world.height);
    context.lineTo(0, world.height);
    context.closePath();
    context.fill();

    context.save();
    context.globalAlpha = 0.25;
    context.fillStyle = "#f3ca91";
    for (let grain = 0; grain < 48; grain += 1) {
      const x = (grain * 197 + 31) % world.width;
      const y = 497 + ((grain * 31) % 42);
      context.beginPath();
      context.ellipse(x, y, 2 + grain % 3, 1, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawMotes() {
    motes.forEach((mote) => {
      const alpha = 0.12 + (Math.sin(elapsed * 1.2 + mote.phase) + 1) * 0.16;
      context.beginPath();
      context.arc(mote.x + Math.sin(elapsed * 0.3 + mote.phase) * 5, mote.y, mote.size, 0, Math.PI * 2);
      context.fillStyle = `rgba(221, 255, 226, ${alpha})`;
      context.fill();
    });
  }

  function drawRock(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    const rock = context.createLinearGradient(-34, -35, 28, 8);
    rock.addColorStop(0, "#78908a");
    rock.addColorStop(0.38, "#425e66");
    rock.addColorStop(1, "#243f50");
    context.fillStyle = rock;
    context.beginPath();
    context.moveTo(-36, 0);
    context.quadraticCurveTo(-48, -19, -28, -34);
    context.quadraticCurveTo(-15, -47, 1, -35);
    context.quadraticCurveTo(20, -44, 30, -23);
    context.quadraticCurveTo(48, -6, 34, 3);
    context.closePath();
    context.fill();
    context.globalAlpha = 0.28;
    context.fillStyle = "#bed0a1";
    context.beginPath();
    context.ellipse(-11, -30, 12, 4, -0.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawCoral(x, y, scale, color, glowing = true) {
    context.save();
    const sway = Math.sin(elapsed * 1.1 + x * 0.02) * 2;
    context.translate(x + sway, y);
    context.scale(scale, scale);
    context.strokeStyle = color;
    context.shadowColor = color;
    context.shadowBlur = glowing ? 16 : 0;
    context.globalAlpha = glowing ? 1 : 0.42;
    context.lineWidth = glowing ? 8 : 10;
    context.lineCap = "round";
    const branches = [
      [0, 0, -4, -39, -3, -75],
      [-1, -15, -24, -35, -31, -67],
      [-3, -34, -15, -56, -16, -91],
      [-2, -44, 16, -57, 26, -88],
      [-2, -24, 18, -40, 38, -57],
      [1, -54, 2, -73, 1, -99],
    ];
    branches.forEach(([startX, startY, controlX, controlY, endX, endY]) => {
      context.beginPath();
      context.moveTo(startX, startY);
      context.quadraticCurveTo(controlX, controlY, endX, endY);
      context.stroke();
      context.beginPath();
      context.arc(endX, endY, 4, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    });

    context.shadowBlur = 0;
    if (glowing) {
      context.globalAlpha = 0.62;
      context.strokeStyle = "#fff2dc";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(-2, -12);
      context.quadraticCurveTo(-3, -40, -4, -64);
      context.moveTo(-5, -30);
      context.quadraticCurveTo(-20, -45, -25, -60);
      context.moveTo(4, -45);
      context.quadraticCurveTo(17, -56, 22, -74);
      context.stroke();
    }
    context.restore();
  }

  function drawAnemone(x, y, size, color, tentacleCount) {
    context.save();
    context.translate(x, y);
    context.strokeStyle = color;
    context.shadowColor = color;
    context.shadowBlur = 15;
    context.lineWidth = 3;
    context.lineCap = "round";
    for (let strand = 0; strand < tentacleCount; strand += 1) {
      const angle = Math.PI + (strand / (tentacleCount - 1)) * Math.PI;
      const sway = Math.sin(elapsed * 2 + strand) * 3;
      const endX = Math.cos(angle) * size + sway;
      const endY = Math.sin(angle) * size;
      context.beginPath();
      context.moveTo(0, 0);
      context.quadraticCurveTo(endX * 0.4 + sway, endY * 0.6, endX, endY);
      context.stroke();
    }
    context.beginPath();
    context.arc(0, 0, 4, 0, Math.PI * 2);
    context.fillStyle = "#fff2c2";
    context.fill();
    context.restore();
  }

  function drawSeaweed(x, y, scale, phase) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    for (let strand = 0; strand < 5; strand += 1) {
      const baseX = strand * 10 - 18;
      const height = 50 + (strand % 3) * 12;
      const sway = Math.sin(elapsed * 1.5 + phase + strand * 0.7) * (8 + strand * 1.5);
      const green = strand % 2 ? "#49b98f" : "#72d69f";
      context.strokeStyle = green;
      context.lineWidth = 5 + strand % 2;
      context.lineCap = "round";
      context.shadowColor = "#42dbb0";
      context.shadowBlur = 7;
      context.beginPath();
      context.moveTo(baseX, 0);
      context.quadraticCurveTo(baseX - sway, -height * 0.45, baseX + sway, -height);
      context.stroke();

      for (let leaf = 1; leaf <= 3; leaf += 1) {
        const leafY = -height * (leaf / 4);
        const leafX = baseX + sway * (leaf / 4);
        const direction = leaf % 2 ? -1 : 1;
        context.beginPath();
        context.ellipse(leafX + direction * 8, leafY - 5, 10, 3.5, direction * -0.45, 0, Math.PI * 2);
        context.fillStyle = green;
        context.fill();
      }
    }
    context.restore();
  }

  function drawExplorer() {
    const swimming = movementState === "swimming";
    const walking = movementState === "walking";
    const climbing = movementState === "climbing";
    const crouching = movementState === "crouching" || player.isHidden;
    const stride = Math.sin(elapsed * (walking ? 11 : 7));
    const bob = movementState === "idle" ? Math.sin(elapsed * 2.4) * 2 : swimming ? Math.sin(elapsed * 8) * 1.5 : 0;

    context.save();
    context.translate(player.x, player.y + bob + (crouching ? 4 : 0));
    context.scale(facing * 1.35, 1.35);
    if (player.isHidden) context.globalAlpha = 0.22;
    if (swimming) context.rotate(Math.PI / 2 * facing + (keys.has("arrowup") || keys.has("w") ? -0.22 : 0));
    if (crouching) context.rotate(0.3);

    const suit = context.createLinearGradient(-10, -12, 12, 18);
    suit.addColorStop(0, "#ffbd79");
    suit.addColorStop(0.48, "#f18a60");
    suit.addColorStop(1, "#bd5d58");

    const drawLimb = (points, width) => {
      context.beginPath();
      context.moveTo(points[0], points[1]);
      context.quadraticCurveTo(points[2], points[3], points[4], points[5]);
      context.strokeStyle = "#c96c58";
      context.lineWidth = width + 2;
      context.lineCap = "round";
      context.stroke();
      context.strokeStyle = suit;
      context.lineWidth = width;
      context.stroke();
    };

    const drawBoot = (x, y, angle) => {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.fillStyle = "#145168";
      context.beginPath();
      context.moveTo(-2, -4);
      context.lineTo(9, -5);
      context.lineTo(17, 0);
      context.lineTo(9, 5);
      context.lineTo(-2, 4);
      context.closePath();
      context.fill();
      context.strokeStyle = "#79e5d5";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(2, 0);
      context.lineTo(12, 0);
      context.stroke();
      context.restore();
    };

    let leftLeg;
    let rightLeg;
    if (climbing) {
      leftLeg = [-2, 11, -11, 18, -14, 25];
      rightLeg = [3, 11, 12, 17, 11, 23];
    } else if (crouching) {
      leftLeg = [-3, 11, -10, 15, -13, 19];
      rightLeg = [3, 11, 11, 14, 10, 19];
    } else if (walking) {
      leftLeg = [-3, 11, -4 + stride * 3, 18, -7 + stride * 4, 24];
      rightLeg = [3, 11, 4 - stride * 3, 18, 7 - stride * 4, 24];
    } else if (swimming) {
      leftLeg = [-2, 10, -8 + stride * 5, 15, -13 + stride * 8, 18];
      rightLeg = [3, 10, 9 - stride * 5, 15, 14 - stride * 8, 18];
    } else {
      leftLeg = [-3, 11, -6, 18, -6, 23];
      rightLeg = [3, 11, 7, 18, 7, 23];
    }

    drawLimb(leftLeg, 6);
    drawLimb(rightLeg, 6);
    drawBoot(leftLeg[4], leftLeg[5], swimming ? -0.35 + stride * 0.18 : -0.16);
    drawBoot(rightLeg[4], rightLeg[5], swimming ? 0.25 - stride * 0.18 : 0.14);

    context.fillStyle = "#174b5d";
    context.beginPath();
    context.roundRect(-20, -14, 11, 27, 4);
    context.fill();
    context.fillStyle = "#4db5b0";
    context.beginPath();
    context.roundRect(-18, -11, 7, 15, 3);
    context.fill();
    context.strokeStyle = "#b8eee1";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-14.5, -12);
    context.lineTo(-14.5, 11);
    context.stroke();

    if (climbing) {
      drawLimb([-2, -5, -9, -17, -6, -27 + Math.sin(elapsed * 7) * 2], 5);
      drawLimb([5, -5, 13, -17, 12, -24 - Math.sin(elapsed * 7) * 2], 5);
    } else if (swimming) {
      drawLimb([2, -5, 12 + stride * 4, -10, 18 + stride * 6, -4], 5);
      drawLimb([-4, -5, -12 - stride * 4, -10, -18 - stride * 6, -3], 5);
    } else if (crouching) {
      drawLimb([3, -5, 11, 1, 15, 6], 5);
      drawLimb([-4, -5, -12, 0, -14, 6], 5);
    } else if (walking) {
      drawLimb([3, -5, 10 + stride * 3, 1, 13 + stride * 4, 8], 5);
      drawLimb([-4, -5, -10 - stride * 3, 1, -12 - stride * 4, 7], 5);
    } else {
      drawLimb([3, -5, 11, -1, 12, 6], 5);
      drawLimb([-4, -5, -11, -1, -10, 5], 5);
    }

    context.fillStyle = suit;
    context.beginPath();
    context.moveTo(-7, -9);
    context.quadraticCurveTo(-1, -14, 8, -8);
    context.lineTo(10, 10);
    context.quadraticCurveTo(2, 16, -7, 10);
    context.closePath();
    context.fill();
    context.strokeStyle = "#ffcf8d";
    context.lineWidth = 1.3;
    context.stroke();

    context.fillStyle = "#123e56";
    context.beginPath();
    context.roundRect(-5, -7, 12, 17, 3);
    context.fill();
    context.fillStyle = "#79e5d5";
    context.beginPath();
    context.roundRect(-3, -5, 8, 8, 2);
    context.fill();
    context.fillStyle = "#ffe49a";
    context.beginPath();
    context.arc(1, 5, 1.7, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#ffb663";
    context.beginPath();
    context.roundRect(-2, -5, 6, 4, 2);
    context.fill();

    const helmet = context.createRadialGradient(8, -17, 1, 7, -16, 13);
    helmet.addColorStop(0, "#fff0c1");
    helmet.addColorStop(0.3, "#e5f7df");
    helmet.addColorStop(0.7, "#7bd9d1");
    helmet.addColorStop(1, "#276b82");
    context.shadowColor = "#79e8dc";
    context.shadowBlur = 9;
    context.fillStyle = "#143f56";
    context.beginPath();
    context.arc(7, -16, 12, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = helmet;
    context.beginPath();
    context.arc(7, -16, 9.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f4b77e";
    context.beginPath();
    context.arc(10, -15, 5.2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#173e50";
    context.beginPath();
    context.arc(12, -16, 1, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.8)";
    context.beginPath();
    context.ellipse(3, -20, 2.6, 1.2, -0.6, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#ffe69d";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(7, -16, 11, -1.05, 0.8);
    context.stroke();

    if (swimming || climbing) {
      const bubbleY = -26 - ((elapsed * 20) % 12);
      context.globalAlpha = 0.75;
      context.strokeStyle = "#d8fff7";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(-3, bubbleY, 2.3, 0, Math.PI * 2);
      context.arc(2, bubbleY - 5, 1.3, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }

  function draw() {
    drawBackground();
    if (isGuidedLevel()) {
      levels[selectedLevel].puzzles.forEach(drawAbacusPuzzle);
    }
    (levels[selectedLevel].enemies || []).forEach(drawRoboticFish);
    drawGlowParticles();
    drawExplorer();
  }

  function frame(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
    lastTime = timestamp;
    if (!paused) {
      if (!finished && !timeExpired) hazardTime += deltaTime;
      if (!reducedMotion) elapsed += deltaTime;
      update(deltaTime);
      updateGlowParticles(deltaTime);
    }
    draw();
    window.requestAnimationFrame(frame);
  }

  document.querySelector("#play-button").addEventListener("click", () => {
    initializeAudio();
    if (openingStorySeen) showLevelIntro();
    else showOpeningStory();
  });
  storyContinueButton.addEventListener("click", () => {
    playGameSound("page");
    if (storyBeatIndex < openingStory.length - 1) {
      storyBeatIndex += 1;
      renderStoryBeat();
    } else {
      showLevelIntro();
    }
  });
  storySkipButton.addEventListener("click", showLevelIntro);
  levelIntroStartButton.addEventListener("click", () => {
    const replayingCompletedDive = savedProgress.completedLevels.includes(selectedLevel)
      && isSavedLevelComplete(selectedLevel);
    startGame(!replayingCompletedDive);
  });
  pauseButton.addEventListener("click", showPauseMenu);
  resumeButton.addEventListener("click", resumeGame);
  pauseRestartButton.addEventListener("click", restartCurrentLevel);
  pauseMenuButton.addEventListener("click", returnToMenu);
  outcomePrimaryButton.addEventListener("click", () => {
    if (timeExpired || selectedLevel === levels.length - 1) restartCurrentLevel();
    else advanceToNextLevel();
  });
  outcomeReplayButton.addEventListener("click", restartCurrentLevel);
  outcomeMenuButton.addEventListener("click", returnToMenu);
  document.querySelector("#menu-button").addEventListener("click", returnToMenu);
  document.querySelectorAll(".level-card").forEach((card) => {
    card.addEventListener("click", () => chooseLevel(Number(card.dataset.level)));
  });
  document.querySelectorAll("[data-dialog]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(`#${button.dataset.dialog}`).showModal();
    });
  });
  document.querySelectorAll(".dialog-close, .dialog-done").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });
  reduceMotionToggle.addEventListener("change", () => {
    reducedMotion = reduceMotionToggle.checked;
    document.body.classList.toggle("reduce-motion", reducedMotion);
    if (reducedMotion) glowParticles.length = 0;
  });
  audioEnabledToggle.addEventListener("change", () => {
    audioEnabled = audioEnabledToggle.checked;
    if (audioEnabled) {
      initializeAudio();
    } else {
      stopAmbientMusic();
      audioStatus.textContent = "Music and sound effects are off.";
    }
  });

  window.addEventListener("keydown", (event) => {
    if (!document.body.classList.contains("is-playing")) return;
    const key = event.key.toLowerCase();
    if (paused) {
      if (key === "tab") {
        trapOverlayFocus(pauseScreen, event);
        return;
      }
      if (key === "escape" || key === "p") {
        event.preventDefault();
        resumeGame();
      } else if (key === "r" && !event.repeat) {
        event.preventDefault();
        restartCurrentLevel();
      }
      return;
    }
    if (key === "p" || (key === "escape" && activePuzzleId === null)) {
      event.preventDefault();
      showPauseMenu();
      return;
    }
    if (key === "r") {
      event.preventDefault();
      if (!event.repeat) restartCurrentLevel();
      return;
    }
    if (finished || timeExpired) {
      if (key === "tab") trapOverlayFocus(outcomeScreen, event);
      return;
    }
    if (activePuzzleId !== null) {
      if (key === "arrowleft") adjustAbacusColumn(-1);
      else if (key === "arrowright") adjustAbacusColumn(1);
      else if (key === "arrowup") adjustAbacus(1);
      else if (key === "arrowdown") adjustAbacus(-1);
      else if (key === "e" || key === "enter") {
        event.preventDefault();
        if (!event.repeat) submitAbacus();
      } else if (key === "escape") {
        activePuzzleId = null;
        keys.clear();
        updateInteractionPrompt();
      }
      event.preventDefault();
      return;
    }
    if (["e", "h", "r"].includes(key)) {
      event.preventDefault();
      if (event.repeat) return;
      if (key === "e") interact();
      if (key === "h") toggleHide();
      return;
    }
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
      event.preventDefault();
    }
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", resizeCanvas);
  restartButton.addEventListener("click", restartCurrentLevel);

  resizeCanvas();
  applySavedLevelProgress(selectedLevel);
  refreshProgressMenu();
  updateHud();
  updateStealthStatus();
  updateInteractionPrompt();
  window.requestAnimationFrame(frame);
})();
