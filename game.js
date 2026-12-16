(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const homeScoreEl = document.getElementById("homeScore");
  const awayScoreEl = document.getElementById("awayScore");
  const timeEl = document.getElementById("matchTime");
  const periodEl = document.getElementById("period");
  const startScreen = document.getElementById("startScreen");
  const pauseScreen = document.getElementById("pauseScreen");
  const endScreen = document.getElementById("endScreen");
  const resultText = document.getElementById("resultText");
  const goalBanner = document.getElementById("goalBanner");
  const soundButton = document.getElementById("soundButton");
  const controlledPlayerEl = document.getElementById("controlledPlayer");
  const staminaValueEl = document.getElementById("staminaValue");
  const staminaMeter = document.getElementById("staminaMeter");
  const staminaFill = document.getElementById("staminaFill");
  const shotChargeMeter = document.getElementById("shotChargeMeter");
  const shotChargeFill = document.getElementById("shotChargeFill");
  const sprintButton = document.getElementById("sprintButton");
  const debugButton = document.getElementById("debugButton");
  const debugTerminal = document.getElementById("debugTerminal");
  const debugStatus = document.getElementById("debugStatus");
  const debugLog = document.getElementById("debugLog");
  const debugForm = document.getElementById("debugForm");
  const debugInput = document.getElementById("debugInput");
  const modeSelect = document.getElementById("modeSelect");
  const difficultySelect = document.getElementById("difficultySelect");

  const W = canvas.width;
  const H = canvas.height;
  const goalTop = H * 0.34;
  const goalBottom = H * 0.66;
  const keys = new Set();
  const formationSelect = document.getElementById("formationSelect");
  let touchMove = { x: 0, y: 0 };
  let touchSprint = false;
  let running = false;
  let paused = false;
  let ended = false;
  let matchEnding = false;
  let gameMode = "classic";
  let difficulty = "normal";
  let formation = "4-3-1-2";
  let homeScore = 0;
  let awayScore = 0;
  let elapsed = 0;
  let lastTime = 0;
  let goalCooldown = 0;
  let tackleCooldown = 0;
  let aiShotCooldown = 0;
  let aiPassCooldown = 0;
  let animationTime = 0;
  let audioContext = null;
  let soundEnabled = true;
  let goalBannerTimer = 0;
  let matchEndTimer = 0;
  let passHoldTimer = null;
  let passWasThrough = false;
  let shotCharging = false;
  let shotChargeStart = 0;
  let lastMove = { x: 1, y: 0 };
  let ballPossessor = null;

  const home = [
    { x: 75, y: 270, baseX: 75, baseY: 270, role: "goalkeeper", number: 1, stamina: 100 },
    { x: 205, y: 90, baseX: 205, baseY: 90, role: "defender", number: 2, stamina: 100 },
    { x: 205, y: 210, baseX: 205, baseY: 210, role: "defender", number: 4, stamina: 100 },
    { x: 205, y: 330, baseX: 205, baseY: 330, role: "defender", number: 5, stamina: 100 },
    { x: 205, y: 450, baseX: 205, baseY: 450, role: "defender", number: 3, stamina: 100 },
    { x: 405, y: 95, baseX: 405, baseY: 95, role: "midfielder", number: 7, stamina: 100 },
    { x: 405, y: 270, baseX: 405, baseY: 270, role: "midfielder", number: 6, stamina: 100 },
    { x: 405, y: 445, baseX: 405, baseY: 445, role: "midfielder", number: 8, stamina: 100 },
    { x: 480, y: 270, baseX: 480, baseY: 270, role: "attacking-midfielder", number: 10, stamina: 100 },
    { x: 700, y: 205, baseX: 700, baseY: 205, role: "striker", number: 9, stamina: 100 },
    { x: 700, y: 335, baseX: 700, baseY: 335, role: "striker", number: 11, stamina: 100 }
  ];

  const away = [
    { x: 885, y: 270, baseX: 885, baseY: 270, role: "goalkeeper", number: 1 },
    { x: 755, y: 90, baseX: 755, baseY: 90, role: "defender", number: 2 },
    { x: 755, y: 210, baseX: 755, baseY: 210, role: "defender", number: 3 },
    { x: 755, y: 330, baseX: 755, baseY: 330, role: "defender", number: 4 },
    { x: 755, y: 450, baseX: 755, baseY: 450, role: "defender", number: 5 },
    { x: 555, y: 95, baseX: 555, baseY: 95, role: "midfielder", number: 7 },
    { x: 555, y: 270, baseX: 555, baseY: 270, role: "midfielder", number: 6 },
    { x: 555, y: 445, baseX: 555, baseY: 445, role: "midfielder", number: 8 },
    { x: 480, y: 270, baseX: 480, baseY: 270, role: "attacking-midfielder", number: 10 },
    { x: 260, y: 205, baseX: 260, baseY: 205, role: "striker", number: 9 },
    { x: 260, y: 335, baseX: 260, baseY: 335, role: "striker", number: 11 }
  ];

  const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, radius: 10 };
  const homeKickoffPlayer = home.find((p) => p.number === 10);
  const awayStriker = away.find((p) => p.role === "striker");
  const roleLabels = {
    goalkeeper: "GK",
    defender: "DEF",
    midfielder: "MID",
    "attacking-midfielder": "AM",
    striker: "ST"
  };
  const formationLayouts = {
    "4-3-1-2": [
      [205, 90, "defender"], [205, 210, "defender"], [205, 330, "defender"], [205, 450, "defender"],
      [405, 95, "midfielder"], [405, 270, "midfielder"], [405, 445, "midfielder"],
      [480, 270, "attacking-midfielder"], [700, 205, "striker"], [700, 335, "striker"]
    ],
    "4-3-3": [
      [205, 90, "defender"], [205, 210, "defender"], [205, 330, "defender"], [205, 450, "defender"],
      [390, 95, "midfielder"], [405, 270, "midfielder"], [390, 445, "midfielder"],
      [690, 105, "striker"], [720, 270, "striker"], [690, 435, "striker"]
    ],
    "4-2-3-1": [
      [205, 90, "defender"], [205, 210, "defender"], [205, 330, "defender"], [205, 450, "defender"],
      [365, 210, "midfielder"], [365, 330, "midfielder"],
      [540, 100, "attacking-midfielder"], [560, 270, "attacking-midfielder"],
      [720, 270, "striker"], [540, 440, "attacking-midfielder"]
    ],
    "4-4-2": [
      [205, 90, "defender"], [205, 210, "defender"], [205, 330, "defender"], [205, 450, "defender"],
      [420, 90, "midfielder"], [420, 210, "midfielder"], [420, 330, "midfielder"],
      [420, 450, "midfielder"], [680, 205, "striker"], [680, 335, "striker"]
    ]
  };
  let player = homeKickoffPlayer;
  const aiSettings = {
    easy: { attackSpeed: 105, defendSpeed: 78, shotDistance: 235, shotSpeed: 410, shotCooldown: 2.4 },
    normal: { attackSpeed: 145, defendSpeed: 105, shotDistance: 330, shotSpeed: 490, shotCooldown: 1.7 },
    hard: { attackSpeed: 180, defendSpeed: 135, shotDistance: 420, shotSpeed: 560, shotCooldown: 1.1 }
  };

  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function initializeAudio() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended") audioContext.resume();
  }

  function playTone(frequency, duration, delay = 0, waveform = "sine") {
    if (!soundEnabled || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + delay;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.08, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function playSound(effect) {
    const sounds = {
      whistle: [[880, 0.22, 0, "triangle"], [660, 0.25, 0.2, "triangle"]],
      pass: [[260, 0.07, 0, "triangle"]],
      shot: [[150, 0.13, 0, "triangle"], [90, 0.1, 0.04, "sine"]],
      tackle: [[110, 0.09, 0, "square"]],
      goal: [[523, 0.2, 0, "triangle"], [659, 0.2, 0.18, "triangle"], [784, 0.36, 0.36, "triangle"]]
    };
    (sounds[effect] || []).forEach(([frequency, duration, delay, waveform]) =>
      playTone(frequency, duration, delay, waveform));
  }

  function showGoalCelebration(team) {
    goalBanner.textContent = team === "home" ? "LIME FC SCORES!" : "NIGHT FC SCORES!";
    goalBanner.classList.add("show");
    window.clearTimeout(goalBannerTimer);
    goalBannerTimer = window.setTimeout(() => goalBanner.classList.remove("show"), 1800);
    playSound("goal");
  }

  function updateSoundButton() {
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.setAttribute("aria-label", soundEnabled ? "Turn sounds off" : "Turn sounds on");
  }

  function updatePlayerHud() {
    const stamina = Math.round(player.stamina);
    controlledPlayerEl.textContent = `#${player.number} ${roleLabels[player.role]}`;
    staminaValueEl.textContent = `${stamina}%`;
    staminaMeter.setAttribute("aria-valuenow", String(stamina));
    staminaMeter.classList.toggle("low", stamina <= 25);
    staminaFill.style.width = `${stamina}%`;
    sprintButton.setAttribute("aria-pressed", String(touchSprint));
    const shotCharge = shotCharging ? clamp((Date.now() - shotChargeStart) / 900, 0, 1) : 0;
    shotChargeMeter.classList.toggle("hidden", !shotCharging);
    shotChargeMeter.setAttribute("aria-valuenow", String(Math.round(shotCharge * 100)));
    shotChargeFill.style.width = `${shotCharge * 100}%`;
  }

  function setTouchSprint(active) {
    touchSprint = active;
    sprintButton.setAttribute("aria-pressed", String(active));
  }

  function getDebugStatus() {
    const matchStatus = ended ? "FULL TIME"
      : matchEnding ? "GOAL CELEBRATION"
        : paused ? "PAUSED"
          : running ? "IN PLAY" : "READY";
    const possession = ballPossessor
      ? `${home.includes(ballPossessor) ? "LIME FC" : "NIGHT FC"} #${ballPossessor.number}`
      : "LOOSE";
    return [
      `STATE      ${matchStatus}`,
      `MODE       ${gameMode} / ${difficulty}`,
      `FORMATION  ${formation}`,
      `SQUADS     ${home.length}v${away.length}`,
      `CONTROL    #${player.number} ${player.role}`,
      `STAMINA    ${Math.round(player.stamina)}%`,
      `SCORE      LIME ${homeScore} - ${awayScore} NIGHT`,
      `BALL       x ${ball.x.toFixed(1)}  y ${ball.y.toFixed(1)}`,
      `VELOCITY   x ${ball.vx.toFixed(1)}  y ${ball.vy.toFixed(1)}`,
      `POSSESSION ${possession}`
    ].join("\n");
  }

  function appendDebugLine(message) {
    const line = document.createElement("div");
    line.textContent = message;
    debugLog.append(line);
    while (debugLog.childElementCount > 60) debugLog.firstElementChild.remove();
    debugLog.scrollTop = debugLog.scrollHeight;
  }

  function setDebugTerminalOpen(open) {
    debugTerminal.classList.toggle("hidden", !open);
    debugButton.setAttribute("aria-expanded", String(open));
    if (open) {
      debugStatus.textContent = getDebugStatus();
      debugInput.focus();
    } else {
      debugButton.focus();
    }
  }

  function handleDebugCommand(command) {
    appendDebugLine(`uf27> ${command}`);
    switch (command.trim().toLowerCase()) {
      case "help":
        appendDebugLine("Commands: help, status, clear");
        break;
      case "status":
        appendDebugLine(getDebugStatus());
        break;
      case "clear":
        debugLog.replaceChildren();
        appendDebugLine("Terminal cleared.");
        break;
      default:
        appendDebugLine(`Unknown command: ${command}. Type help for available commands.`);
    }
  }

  function resetPositions(kickoffToHome = true) {
    home.forEach((p) => { p.x = p.baseX; p.y = p.baseY; p.facingX = 1; p.facingY = 0; });
    away.forEach((p) => { p.x = p.baseX; p.y = p.baseY; p.facingX = -1; p.facingY = 0; });
    ball.x = W / 2;
    ball.y = H / 2;
    ball.vx = 0;
    ball.vy = 0;
    ballPossessor = kickoffToHome ? player : awayStriker;
    aiShotCooldown = 1;
    aiPassCooldown = 1.5;
  }

  function applyFormation(team, selectedFormation, isHome) {
    const layout = formationLayouts[selectedFormation];
    if (!layout) throw new Error(`Unknown formation: ${selectedFormation}`);
    const fieldPlayers = team.filter((p) => p.role !== "goalkeeper");
    fieldPlayers.forEach((p, index) => {
      const [x, y, role] = layout[index];
      p.baseX = isHome ? x : W - x;
      p.baseY = y;
      p.role = role;
    });
  }

  function startMatch() {
    initializeAudio();
    window.clearTimeout(goalBannerTimer);
    window.clearTimeout(matchEndTimer);
    window.clearTimeout(passHoldTimer);
    passHoldTimer = null;
    passWasThrough = false;
    shotCharging = false;
    goalBanner.classList.remove("show");
    gameMode = modeSelect.value;
    difficulty = difficultySelect.value;
    formation = formationSelect.value;
    applyFormation(home, formation, true);
    applyFormation(away, "4-3-1-2", false);
    homeScore = 0;
    awayScore = 0;
    elapsed = 0;
    goalCooldown = 0;
    tackleCooldown = 0;
    matchEnding = false;
    ended = false;
    paused = false;
    running = true;
    home.forEach((p) => { p.stamina = 100; });
    setTouchSprint(false);
    homeScoreEl.textContent = "0";
    awayScoreEl.textContent = "0";
    periodEl.textContent = gameMode === "classic" ? "1ST HALF" : "GOLDEN GOAL";
    timeEl.textContent = "90:00";
    startScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    endScreen.classList.add("hidden");
    player = homeKickoffPlayer;
    resetPositions(true);
    playSound("whistle");
  }

  function togglePause() {
    if (!running || ended || matchEnding) return;
    paused = !paused;
    pauseScreen.classList.toggle("hidden", !paused);
  }

  function switchPlayer() {
    if (!running || paused || ended || matchEnding) return;
    const fieldPlayers = home
      .filter((p) => p.role !== "goalkeeper")
      .sort((a, b) => distance(a, ball) - distance(b, ball));
    const currentIndex = fieldPlayers.indexOf(player);
    player = fieldPlayers[(currentIndex + 1) % fieldPlayers.length];
  }

  function passBall(through = false) {
    if (!running || paused || ended || matchEnding) return;
    const source = ballPossessor && home.includes(ballPossessor) ? ballPossessor : null;
    if (!source) return;
    const options = home.filter((p) => p.role !== "goalkeeper" && p !== source);
    const target = player !== source ? player : options.reduce((best, p) => {
      const score = (candidate) => distance(source, candidate) + (candidate.x < source.x ? 90 : 0);
      return score(p) < score(best) ? p : best;
    }, options[0]);
    if (!target) return;
    const forwardRun = through ? Math.max(75, (W - target.x) * 0.2) : 0;
    const targetX = clamp(target.x + forwardRun, 35, W - 35);
    const targetY = clamp(target.y + (through ? (target.facingY ?? 0) * 24 : 0), 35, H - 35);
    const dx = targetX - source.x;
    const dy = targetY - source.y;
    const length = Math.hypot(dx, dy) || 1;
    const speed = through ? 510 : 405;
    ball.vx = dx / length * speed;
    ball.vy = dy / length * speed;
    ballPossessor = null;
    playSound("pass");
  }

  function beginPassInput() {
    window.clearTimeout(passHoldTimer);
    passWasThrough = false;
    passHoldTimer = window.setTimeout(() => {
      passWasThrough = true;
      passBall(true);
    }, 350);
  }

  function endPassInput() {
    window.clearTimeout(passHoldTimer);
    passHoldTimer = null;
    if (!passWasThrough) passBall();
    passWasThrough = false;
  }

  function cancelPassInput() {
    window.clearTimeout(passHoldTimer);
    passHoldTimer = null;
    passWasThrough = false;
  }

  function beginShotCharge() {
    if (!running || paused || ended || matchEnding || !ballPossessor || !home.includes(ballPossessor)) return;
    shotCharging = true;
    shotChargeStart = Date.now();
  }

  function releaseShotCharge() {
    if (!shotCharging) return;
    const charge = clamp((Date.now() - shotChargeStart) / 900, 0, 1);
    shotCharging = false;
    shootBall(charge);
  }

  function shootBall(charge = 0) {
    if (!running || paused || ended || matchEnding) return;
    const source = ballPossessor && home.includes(ballPossessor) ? ballPossessor : null;
    if (!source) return;
    const dx = W - source.x;
    const sourceDirectionY = source === player ? lastMove.y : (source.facingY ?? 0);
    const dy = H / 2 - source.y + sourceDirectionY * 75;
    const length = Math.hypot(dx, dy) || 1;
    const power = clamp(470 + (W - source.x) * 0.12, 470, 560) + clamp(charge, 0, 1) * 150;
    ball.vx = dx / length * power;
    ball.vy = dy / length * power;
    ballPossessor = null;
    playSound("shot");
  }

  function tackle() {
    if (!running || paused || ended || matchEnding || tackleCooldown > 0) return;
    tackleCooldown = 0.9;

    const defenders = away.filter((p) => p.role !== "goalkeeper");
    const target = defenders.reduce((closest, candidate) =>
      distance(player, candidate) < distance(player, closest) ? candidate : closest, defenders[0]);
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const length = Math.hypot(dx, dy) || 1;
    if (length > 125) return;

    player.x = clamp(player.x + dx / length * 26, 35, W - 35);
    player.y = clamp(player.y + dy / length * 26, 35, H - 35);
    if (distance(player, target) <= 48) {
      ballPossessor = player;
      ball.vx = 0;
      ball.vy = 0;
      playSound("tackle");
    } else if (length <= 95) {
      ballPossessor = null;
      ball.vx = 190;
      ball.vy = (player.y - target.y) * 2;
      playSound("tackle");
    }
  }

  function score(team) {
    if (goalCooldown > 0) return;
    goalCooldown = 2;
    if (team === "home") {
      homeScore += 1;
      homeScoreEl.textContent = String(homeScore);
      resetPositions(false);
      showGoalCelebration("home");
    } else {
      awayScore += 1;
      awayScoreEl.textContent = String(awayScore);
      resetPositions(true);
      showGoalCelebration("away");
    }
    if (gameMode === "golden-goal") {
      matchEnding = true;
      matchEndTimer = window.setTimeout(finishMatch, 1800);
    }
  }

  function updatePlayer(dt) {
    const goalkeeper = home[0];
    goalkeeper.y += (clamp(ball.y, goalTop + 35, goalBottom - 35) - goalkeeper.y) * dt * 2.5;
    if (ballPossessor === goalkeeper) {
      ballPossessor = null;
      ball.vx = 360;
      ball.vy = (H / 2 - goalkeeper.y) * 1.1;
    }

    let dx = 0;
    let dy = 0;
    if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) dx -= 1;
    if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) dx += 1;
    if (keys.has("ArrowUp") || keys.has("w") || keys.has("W")) dy -= 1;
    if (keys.has("ArrowDown") || keys.has("s") || keys.has("S")) dy += 1;
    dx += touchMove.x;
    dy += touchMove.y;
    const length = Math.hypot(dx, dy);
    if (length > 0) {
      dx /= Math.max(1, length);
      dy /= Math.max(1, length);
      lastMove = { x: dx, y: dy };
      player.facingX = dx;
      player.facingY = dy;
      const sprinting = (keys.has("Shift") || touchSprint) && player.stamina > 0;
      const carryingBall = ballPossessor === player;
      const speed = carryingBall
        ? (sprinting ? 255 : 170)
        : (sprinting ? 290 : 210);
      player.x = clamp(player.x + dx * speed * dt, 35, W - 35);
      player.y = clamp(player.y + dy * speed * dt, 35, H - 35);
      if (sprinting) player.stamina = Math.max(0, player.stamina - 34 * dt);
      else player.stamina = Math.min(100, player.stamina + 19 * dt);
    } else {
      player.stamina = Math.min(100, player.stamina + 19 * dt);
    }

    const teammates = home.filter((p) => p.role !== "goalkeeper" && p !== player);
    teammates.forEach((p) => {
      p.stamina = Math.min(100, p.stamina + 10 * dt);
    });
    const homeHasPossession = ballPossessor && home.includes(ballPossessor);
    const shouldPress = !ballPossessor || away.includes(ballPossessor);
    const chaser = shouldPress
      ? teammates.reduce((closest, candidate) =>
        distance(candidate, ball) < distance(closest, ball) ? candidate : closest, teammates[0])
      : null;

    teammates.forEach((p) => {
      if (p === player) return;
      let targetX;
      let targetY;
      let speed = 140;
      if (ballPossessor === p) {
        targetX = Math.min(W - 70, p.x + 110);
        targetY = p.y + (H / 2 - p.y) * 0.25;
        speed = 110;
      } else if (p === chaser) {
        targetX = ball.x;
        targetY = ball.y;
        speed = 165;
      } else {
        const attackSpace = homeHasPossession ? Math.max(0, ball.x - W * 0.4) : 0;
        const forwardRun = p.role === "striker" ? attackSpace * 0.16
          : p.role === "attacking-midfielder" ? attackSpace * 0.1 : 0;
        targetX = p.baseX + (player.x - W / 2) * 0.1 + forwardRun;
        targetY = p.baseY + (ball.y - H / 2) * (p.role === "defender" ? 0.07 : 0.12);
      }
      const moveX = targetX - p.x;
      const moveY = targetY - p.y;
      const moveLength = Math.hypot(moveX, moveY);
      if (moveLength > 0) {
        const step = Math.min(moveLength, speed * dt);
        p.facingX = moveX / moveLength;
        p.facingY = moveY / moveLength;
        p.x += p.facingX * step;
        p.y += p.facingY * step;
      }
    });
  }

  function updateAI(dt) {
    const homeHasPossession = ballPossessor && home.includes(ballPossessor);
    const awayHasPossession = ballPossessor && away.includes(ballPossessor);
    const fieldPlayers = away.filter((p) => p.role !== "goalkeeper");
    const settings = aiSettings[difficulty];
    const pressingDefender = !ballPossessor || homeHasPossession
      ? fieldPlayers.reduce((closest, candidate) =>
        distance(candidate, ball) < distance(closest, ball) ? candidate : closest, fieldPlayers[0])
      : null;

    away.forEach((p) => {
      if (p.role === "goalkeeper") {
        if (ballPossessor === p && aiShotCooldown <= 0) {
          ballPossessor = null;
          ball.vx = -settings.shotSpeed * 0.75;
          ball.vy = (H / 2 - p.y) * 1.1;
          aiShotCooldown = settings.shotCooldown;
        }
        p.y += (clamp(ball.y, goalTop + 35, goalBottom - 35) - p.y) * dt * 2.5;
        return;
      }
      let targetX = p.baseX;
      let targetY = p.baseY;
      if (ballPossessor === p) {
        targetX = Math.max(75, p.x - (p.role === "striker" ? 150 : 95));
        targetY = p.y + (H / 2 - p.y) * 0.25;
      } else if (p === awayStriker) {
        if (awayHasPossession) {
          targetX = Math.max(75, ball.x - 130);
          targetY = ball.y + (H / 2 - ball.y) * 0.15;
        } else {
          targetX = ball.x;
          targetY = ball.y;
        }
      } else if (p === pressingDefender) {
        targetX = ball.x;
        targetY = ball.y;
      } else if (homeHasPossession || !awayHasPossession) {
        const retreat = Math.max(0, ball.x - W * 0.42);
        targetX = Math.max(85, p.baseX - retreat * 0.14);
        targetY = p.baseY + (ball.y - H / 2) * 0.1;
      } else {
        const supportRun = p.role === "midfielder" || p.role === "attacking-midfielder" ? 30 : 0;
        targetX = Math.max(85, p.baseX - supportRun);
        targetY = p.baseY + (ball.y - H / 2) * 0.08;
      }
      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const speed = p.role === "striker" || p.role === "attacking-midfielder"
        ? settings.attackSpeed : settings.defendSpeed;
      const length = Math.hypot(dx, dy) || 1;
      if (length > 1) {
        p.facingX = dx / length;
        p.facingY = dy / length;
      }
      p.x += dx / length * Math.min(length, speed * dt);
      p.y += dy / length * Math.min(length, speed * dt);
    });

    const attacker = away.find((p) => p === ballPossessor && p.role !== "goalkeeper");
    const canShoot = attacker
      && (attacker.role === "striker" || attacker.role === "attacking-midfielder")
      && attacker.x < settings.shotDistance;
    if (canShoot && aiShotCooldown <= 0) {
      const dx = -attacker.x;
      const dy = H / 2 - attacker.y;
      const length = Math.hypot(dx, dy) || 1;
      ballPossessor = null;
      ball.vx = dx / length * settings.shotSpeed;
      ball.vy = dy / length * settings.shotSpeed;
      attacker.facingX = dx / length;
      attacker.facingY = dy / length;
      aiShotCooldown = settings.shotCooldown;
    } else if (attacker && aiPassCooldown <= 0) {
      const homeFieldPlayers = home.filter((p) => p.role !== "goalkeeper");
      const underPressure = homeFieldPlayers.some((p) => distance(p, attacker) < 105);
      if (underPressure) {
        const receiver = fieldPlayers
          .filter((p) => p !== attacker)
          .map((p) => {
            const forwardDistance = attacker.x - p.x;
            const passDistance = distance(attacker, p);
            const space = Math.min(...homeFieldPlayers.map((opponent) => distance(opponent, p)));
            return { player: p, forwardDistance, passDistance, space };
          })
          .filter((option) => option.forwardDistance > 20
            && option.passDistance >= 50
            && option.passDistance <= 280
            && option.space > 28)
          .sort((a, b) => {
            const value = (option) => option.forwardDistance * 0.6
              + Math.min(option.space, 120) * 0.4 - option.passDistance * 0.15;
            return value(b) - value(a);
          })[0];

        if (receiver) {
          const dx = receiver.player.x - attacker.x;
          const dy = receiver.player.y - attacker.y;
          const length = Math.hypot(dx, dy) || 1;
          ball.vx = dx / length * 390;
          ball.vy = dy / length * 390;
          ballPossessor = null;
          aiPassCooldown = 1.8;
          playSound("pass");
        }
      }
    }
  }

  function updateBall(dt) {
    if (ballPossessor) {
      const directionX = ballPossessor.facingX ?? (home.includes(ballPossessor) ? 1 : -1);
      const directionY = ballPossessor.facingY ?? 0;
      ball.x = ballPossessor.x + directionX * 23;
      ball.y = ballPossessor.y + directionY * 18;
      ball.vx = 0;
      ball.vy = 0;
    } else {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.vx *= Math.pow(0.992, dt * 60);
      ball.vy *= Math.pow(0.992, dt * 60);
    }

    if (ball.y < 24 || ball.y > H - 24) {
      ball.y = clamp(ball.y, 24, H - 24);
      ball.vy *= -0.72;
    }

    if (ball.x < 24) {
      if (ball.y > goalTop && ball.y < goalBottom) score("away");
      else {
        ball.x = 24;
        ball.vx *= -0.72;
      }
    }
    if (ball.x > W - 24) {
      if (ball.y > goalTop && ball.y < goalBottom) score("home");
      else {
        ball.x = W - 24;
        ball.vx *= -0.72;
      }
    }

    if (!ballPossessor) {
      const nearbyPlayers = [...home, ...away]
        .map((p) => ({ player: p, distance: distance(p, ball) }))
        .filter((entry) => entry.distance < 25)
        .sort((a, b) => a.distance - b.distance);
      if (nearbyPlayers.length) {
        ballPossessor = nearbyPlayers[0].player;
        ball.vx = 0;
        ball.vy = 0;
      }
    }
  }

  function update(dt) {
    if (!running || paused || ended || matchEnding) return;
    animationTime += dt;
    elapsed += dt;
    goalCooldown = Math.max(0, goalCooldown - dt);
    tackleCooldown = Math.max(0, tackleCooldown - dt);
    aiShotCooldown = Math.max(0, aiShotCooldown - dt);
    aiPassCooldown = Math.max(0, aiPassCooldown - dt);

    if (gameMode === "golden-goal") {
      periodEl.textContent = "GOLDEN GOAL";
      timeEl.textContent = "∞";
    } else {
      const secondsLeft = Math.max(0, 90 - elapsed * 3);
      if (elapsed >= 15) periodEl.textContent = "2ND HALF";
      if (elapsed >= 30) {
        finishMatch();
        return;
      }
      const displaySeconds = Math.ceil(secondsLeft);
      const mins = Math.floor(displaySeconds / 60);
      const secs = displaySeconds % 60;
      timeEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    updatePlayer(dt);
    updateAI(dt);
    updateBall(dt);
  }

  function finishMatch() {
    window.clearTimeout(matchEndTimer);
    running = false;
    matchEnding = false;
    ended = true;
    playSound("whistle");
    resultText.textContent = homeScore > awayScore ? "LIME FC WINS"
      : awayScore > homeScore ? "NIGHT FC WINS" : "DRAW";
    endScreen.classList.remove("hidden");
  }

  function drawPitch() {
    const grass = ctx.createLinearGradient(0, 0, W, H);
    grass.addColorStop(0, "#347b43");
    grass.addColorStop(1, "#245f35");
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 120) {
      ctx.fillStyle = x % 240 === 0 ? "rgba(255,255,255,.045)" : "rgba(0,0,0,.035)";
      ctx.fillRect(x, 0, 60, H);
    }

    ctx.strokeStyle = "rgba(255,255,255,.16)";
    ctx.lineWidth = 1;
    for (let y = 0; y <= H; y += 18) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,.32)";
    ctx.lineWidth = 1.5;
    for (let x = 5; x < 30; x += 8) {
      ctx.beginPath(); ctx.moveTo(x, goalTop); ctx.lineTo(x, goalBottom); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - x, goalTop); ctx.lineTo(W - x, goalBottom); ctx.stroke();
    }
    for (let y = goalTop + 10; y < goalBottom; y += 10) {
      ctx.beginPath(); ctx.moveTo(3, y); ctx.lineTo(30, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - 30, y); ctx.lineTo(W - 3, y); ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,.78)";
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.beginPath();
    ctx.moveTo(W / 2, 30);
    ctx.lineTo(W / 2, H - 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeRect(30, H * 0.18, 150, H * 0.64);
    ctx.strokeRect(W - 180, H * 0.18, 150, H * 0.64);
    ctx.strokeRect(30, goalTop, -30, goalBottom - goalTop);
    ctx.strokeRect(W - 30, goalTop, 30, goalBottom - goalTop);

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(180, H / 2, 42, -1.04, 1.04);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W - 180, H / 2, 42, Math.PI - 1.04, Math.PI + 1.04);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.9)";
    [120, W - 120].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, H / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, goalTop); ctx.lineTo(30, goalBottom);
    ctx.moveTo(W - 30, goalTop); ctx.lineTo(W - 30, goalBottom);
    ctx.stroke();

    ctx.lineWidth = 2;
    [[30, 30, 0, Math.PI / 2], [W - 30, 30, Math.PI / 2, Math.PI],
      [30, H - 30, -Math.PI / 2, 0], [W - 30, H - 30, Math.PI, Math.PI * 1.5]]
      .forEach(([x, y, start, end]) => {
        ctx.beginPath();
        ctx.arc(x, y, 10, start, end);
        ctx.stroke();
      });

    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer(p, isHome) {
    const movedX = p.lastDrawX === undefined ? 0 : p.x - p.lastDrawX;
    const movedY = p.lastDrawY === undefined ? 0 : p.y - p.lastDrawY;
    const moving = Math.hypot(movedX, movedY) > 0.12;
    if (moving) {
      const speed = Math.hypot(movedX, movedY);
      p.facingX = movedX / speed;
      p.facingY = movedY / speed;
    }
    p.lastDrawX = p.x;
    p.lastDrawY = p.y;
    const facingX = p.facingX ?? (isHome ? 1 : -1);
    const facingY = p.facingY ?? 0;
    const phase = animationTime * 15 + p.number * 0.8;
    const stride = moving ? Math.sin(phase) * 3 : 0;
    const bob = moving ? Math.abs(Math.cos(phase)) * 1.2 : Math.sin(animationTime * 2 + p.number) * 0.25;
    const isGoalkeeper = p.role === "goalkeeper";
    const kit = isHome
      ? { shirt: isGoalkeeper ? "#ff963f" : "#d7ff45", shorts: "#24320f", trim: "#8caf22" }
      : { shirt: isGoalkeeper ? "#e68bd0" : "#e9edf3", shorts: "#253752", trim: "#77818a" };
    const skinTones = ["#8b5a3c", "#b97850", "#d1946d", "#704833"];
    const skin = skinTones[(p.number + (isHome ? 0 : 1)) % skinTones.length];
    const facingAngle = Math.atan2(facingX, -facingY);

    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13, 9, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fill();

    if (p === player) {
      const pulse = 17 + Math.sin(animationTime * 4) * 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(215,255,69,.72)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(p.x, p.y - bob);
    ctx.rotate(facingAngle);
    ctx.lineCap = "round";
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = isHome ? "#24320f" : "#253752";
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.lineTo(-4 + stride, 12);
    ctx.moveTo(3, 5);
    ctx.lineTo(4 - stride, 12);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ece6d4";
    ctx.beginPath();
    ctx.moveTo(-4 + stride, 12);
    ctx.lineTo(-5 + stride, 14);
    ctx.moveTo(4 - stride, 12);
    ctx.lineTo(5 - stride, 14);
    ctx.stroke();

    ctx.fillStyle = kit.shorts;
    ctx.fillRect(-5, 3, 10, 5);
    ctx.fillStyle = kit.shirt;
    ctx.beginPath();
    ctx.ellipse(0, -2, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = kit.trim;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = skin;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(-8, 0 + stride * 0.35);
    ctx.moveTo(5, -5);
    ctx.lineTo(8, 0 - stride * 0.35);
    ctx.stroke();
    if (isGoalkeeper) {
      ctx.fillStyle = "#f4e24f";
      ctx.beginPath();
      ctx.arc(-8, 0 + stride * 0.35, 2, 0, Math.PI * 2);
      ctx.arc(8, 0 - stride * 0.35, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#30241e";
    ctx.beginPath();
    ctx.arc(0, -13.2, 3.7, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isHome ? "#17200f" : "#253752";
    ctx.font = "900 6px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(p.number), 0, -1);
    ctx.restore();
  }

  function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y + 3, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#f5f7ef";
    ctx.fill();
    ctx.strokeStyle = "#5b645f";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(animationTime * 5);
    ctx.beginPath();
    ctx.arc(0, 0, 5, -0.8, 0.8);
    ctx.strokeStyle = "#5b645f";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#202a24";
    ctx.fill();
    ctx.restore();
  }

  function render() {
    drawPitch();
    away.forEach((p) => drawPlayer(p, false));
    home.forEach((p) => drawPlayer(p, true));
    drawBall();
    updatePlayerHud();
    if (!debugTerminal.classList.contains("hidden")) {
      debugStatus.textContent = getDebugStatus();
    }
  }

  function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.033);
    lastTime = timestamp;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  document.getElementById("startButton").addEventListener("click", startMatch);
  document.getElementById("restartButton").addEventListener("click", startMatch);
  document.getElementById("resumeButton").addEventListener("click", togglePause);
  document.getElementById("pauseButton").addEventListener("click", togglePause);
  debugButton.addEventListener("click", () =>
    setDebugTerminalOpen(debugTerminal.classList.contains("hidden")));
  document.getElementById("closeDebugButton").addEventListener("click", () => setDebugTerminalOpen(false));
  debugForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = debugInput.value.trim();
    if (command) handleDebugCommand(command);
    debugInput.value = "";
  });
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundButton();
    if (soundEnabled) {
      initializeAudio();
      playSound("whistle");
    }
  });
  const passButton = document.getElementById("passButton");
  passButton.addEventListener("pointerdown", (event) => {
    passButton.setPointerCapture(event.pointerId);
    beginPassInput();
  });
  passButton.addEventListener("pointerup", endPassInput);
  passButton.addEventListener("pointercancel", cancelPassInput);
  passButton.addEventListener("lostpointercapture", cancelPassInput);
  document.getElementById("switchButton").addEventListener("pointerdown", switchPlayer);
  document.getElementById("tackleButton").addEventListener("pointerdown", tackle);
  const shootButton = document.getElementById("shootButton");
  shootButton.addEventListener("pointerdown", (event) => {
    shootButton.setPointerCapture(event.pointerId);
    beginShotCharge();
  });
  shootButton.addEventListener("pointerup", releaseShotCharge);
  shootButton.addEventListener("pointercancel", () => { shotCharging = false; });
  sprintButton.addEventListener("pointerdown", (event) => {
    sprintButton.setPointerCapture(event.pointerId);
    setTouchSprint(true);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) =>
    sprintButton.addEventListener(eventName, () => setTouchSprint(false)));

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !debugTerminal.classList.contains("hidden")) {
      setDebugTerminalOpen(false);
      return;
    }
    if (event.target instanceof HTMLInputElement
      || event.target instanceof HTMLTextAreaElement
      || event.target instanceof HTMLSelectElement) return;
    if (event.code === "Backquote") {
      event.preventDefault();
      setDebugTerminalOpen(debugTerminal.classList.contains("hidden"));
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
    }
    keys.add(event.key);
    if (event.key.toLowerCase() === "p") togglePause();
    if (event.key.toLowerCase() === "q" && !event.repeat) switchPlayer();
    if (event.key.toLowerCase() === "x") passBall();
    if (event.key.toLowerCase() === "v") passBall(true);
    if (event.key.toLowerCase() === "c" && !event.repeat) beginShotCharge();
    if (event.key.toLowerCase() === "z" && !event.repeat) tackle();
  });
  window.addEventListener("keyup", (event) => {
    keys.delete(event.key);
    if (event.key.toLowerCase() === "c") releaseShotCharge();
  });
  window.addEventListener("blur", () => {
    keys.clear();
    touchMove = { x: 0, y: 0 };
    setTouchSprint(false);
    cancelPassInput();
    shotCharging = false;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && running && !paused && !ended) togglePause();
  });

  const joystick = document.getElementById("joystick");
  const knob = document.getElementById("joystickKnob");
  function moveJoystick(event) {
    const rect = joystick.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    const radius = rect.width * 0.34;
    const length = Math.hypot(x, y) || 1;
    const scale = length > radius ? radius / length : 1;
    const knobX = x * scale;
    const knobY = y * scale;
    knob.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
    touchMove = { x: knobX / radius, y: knobY / radius };
  }
  joystick.addEventListener("pointerdown", (event) => {
    joystick.setPointerCapture(event.pointerId);
    moveJoystick(event);
  });
  joystick.addEventListener("pointermove", (event) => {
    if (joystick.hasPointerCapture(event.pointerId)) moveJoystick(event);
  });
  function releaseJoystick(event) {
    if (joystick.hasPointerCapture(event.pointerId)) joystick.releasePointerCapture(event.pointerId);
    knob.style.transform = "translate(-50%, -50%)";
    touchMove = { x: 0, y: 0 };
  }
  joystick.addEventListener("pointerup", releaseJoystick);
  joystick.addEventListener("pointercancel", releaseJoystick);

  resetPositions(true);
  render();
  requestAnimationFrame(loop);
})();
