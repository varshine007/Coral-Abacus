(() => {
  const canvas = document.querySelector("#game");
  const context = canvas.getContext("2d");
  const pearlCount = document.querySelector("#pearl-count");
  const objective = document.querySelector("#objective");
  const restartButton = document.querySelector("#restart");
  const interactionPrompt = document.querySelector("#interaction-prompt");
  const mainMenu = document.querySelector("#main-menu");
  const gameHeader = document.querySelector(".game-header");
  const gameHud = document.querySelector("#game-hud");
  const gameFooter = document.querySelector(".game-footer");
  const reduceMotionToggle = document.querySelector("#reduce-motion");

  const world = { width: 960, height: 540 };
  const keys = new Set();
  const player = { x: 120, y: 270, radius: 17, speed: 220, isHidden: false };
  const seaweedBeds = [
    { x: 35, y: 505, scale: 1.2, phase: 0.2 },
    { x: 394, y: 506, scale: 1.12, phase: 1.8 },
    { x: 535, y: 510, scale: 0.9, phase: 3.2 },
    { x: 932, y: 506, scale: 1.35, phase: 0.8 },
  ];
  const levels = [
    { title: "Sunlit shallows", pearls: [[310, 180], [600, 350], [820, 190]] },
    { title: "Twilight garden", pearls: [[260, 145], [515, 300], [785, 195]] },
    { title: "Moonlit cove", pearls: [[190, 350], [500, 165], [790, 340]] },
  ];
  let selectedLevel = 0;
  const pearls = levels[selectedLevel].pearls.map(([x, y]) => ({ x, y, collected: false }));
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
  let reducedMotion = false;
  let movementState = "idle";
  let facing = 1;

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = world.width * pixelRatio;
    canvas.height = world.height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function resetGame() {
    player.x = 120;
    player.y = 270;
    player.isHidden = false;
    movementState = "idle";
    facing = 1;
    pearls.splice(
      0,
      pearls.length,
      ...levels[selectedLevel].pearls.map(([x, y]) => ({ x, y, collected: false })),
    );
    finished = false;
    updateHud();
    updateInteractionPrompt();
  }

  function updateHud() {
    const collected = pearls.filter((pearl) => pearl.collected).length;
    pearlCount.textContent = `${collected} / ${pearls.length} pearls`;
    objective.textContent = finished
      ? "The reef is glowing again. Lovely swimming!"
      : `${levels[selectedLevel].title}: find the three hidden pearls.`;
  }

  function nearestPearl() {
    let nearest = null;
    let nearestDistance = Infinity;
    pearls.forEach((pearl) => {
      if (pearl.collected) return;
      const distance = Math.hypot(player.x - pearl.x, player.y - pearl.y);
      if (distance < nearestDistance) {
        nearest = pearl;
        nearestDistance = distance;
      }
    });
    return nearest ? { pearl: nearest, distance: nearestDistance } : null;
  }

  function updateInteractionPrompt() {
    if (interactionPrompt.hidden) return;
    const nearby = nearestPearl();
    let message;
    if (player.isHidden) {
      message = "Hidden in the reef · press H to come out";
    } else if (finished) {
      message = "Reef restored · press R to dive again";
    } else if (nearby && nearby.distance < 52) {
      message = "E · collect the glowing pearl";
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

  function interact() {
    if (player.isHidden || finished) return;
    const nearby = nearestPearl();
    if (!nearby || nearby.distance >= 52) return;
    nearby.pearl.collected = true;
    if (pearls.every((pearl) => pearl.collected)) finished = true;
    updateHud();
    updateInteractionPrompt();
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
    updateInteractionPrompt();
  }

  function chooseLevel(index) {
    if (!Number.isInteger(index) || !levels[index]) return;
    selectedLevel = index;
    document.querySelectorAll(".level-card").forEach((card, cardIndex) => {
      const selected = cardIndex === selectedLevel;
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
    });
    resetGame();
  }

  function startGame() {
    keys.clear();
    interactionPrompt.hidden = false;
    resetGame();
    mainMenu.hidden = true;
    gameHeader.hidden = false;
    gameHud.hidden = false;
    gameFooter.hidden = false;
    document.body.classList.add("is-playing");
  }

  function returnToMenu() {
    keys.clear();
    interactionPrompt.hidden = true;
    mainMenu.hidden = false;
    gameHeader.hidden = true;
    gameHud.hidden = true;
    gameFooter.hidden = true;
    document.body.classList.remove("is-playing");
  }

  function isNearKelp() {
    return seaweedBeds.some((bed) =>
      Math.abs(player.x - bed.x) < 34 && player.y > bed.y - 150 && player.y < bed.y + 8,
    );
  }

  function isNearCover() {
    return player.y >= world.height - 155
      && hidingPlaces.some((place) => Math.hypot(player.x - place.x, player.y - place.y) < 100);
  }

  function update(deltaTime) {
    if (finished) return;

    let horizontal = 0;
    let vertical = 0;
    if (keys.has("arrowleft") || keys.has("a")) horizontal -= 1;
    if (keys.has("arrowright") || keys.has("d")) horizontal += 1;
    if (keys.has("arrowup") || keys.has("w")) vertical -= 1;
    if (keys.has("arrowdown") || keys.has("s")) vertical += 1;

    if (horizontal !== 0) facing = Math.sign(horizontal);
    const stayingHidden = player.isHidden && horizontal === 0 && vertical === 0;
    if (player.isHidden && !stayingHidden) player.isHidden = false;
    const nearSeafloor = player.y >= world.height - 110;
    const crouching = nearSeafloor && vertical > 0;
    const climbing = vertical < 0 && isNearKelp();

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
      movementState = nearSeafloor && horizontal !== 0 && vertical === 0
        ? "walking"
        : horizontal !== 0 || vertical !== 0
          ? "swimming"
          : "idle";
    }

    player.x = Math.max(player.radius, Math.min(world.width - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(world.height - 42, player.y));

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
    updateInteractionPrompt();
  }

  function drawBackground() {
    const water = context.createLinearGradient(0, 0, 0, world.height);
    water.addColorStop(0, "#31a8b5");
    water.addColorStop(0.24, "#147e9b");
    water.addColorStop(0.68, "#075477");
    water.addColorStop(1, "#062f4b");
    context.fillStyle = water;
    context.fillRect(0, 0, world.width, world.height);

    drawSunbeams();
    drawDistantReef();
    drawSeafloor();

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
    drawRock(22, 516, 1.5);
    drawRock(176, 525, 0.92);
    drawRock(680, 522, 1.05);
    drawRock(940, 520, 1.55);
    seaweedBeds.forEach((bed) => drawSeaweed(bed.x, bed.y, bed.scale, bed.phase));
    coralBeds.forEach((coral) => drawCoral(coral.x, coral.y, coral.scale, coral.color));
    drawAnemone(346, 508, 15, "#50ead8", 8);
    drawAnemone(623, 513, 18, "#ff75b5", 9);
  }

  function drawSunbeams() {
    context.save();
    context.beginPath();
    context.rect(0, 0, world.width, world.height);
    context.clip();

    const glow = context.createRadialGradient(490, -35, 12, 490, 30, 520);
    glow.addColorStop(0, "rgba(207, 255, 224, 0.36)");
    glow.addColorStop(0.4, "rgba(120, 232, 220, 0.13)");
    glow.addColorStop(1, "rgba(120, 232, 220, 0)");
    context.fillStyle = glow;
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

  function drawPearl(pearl) {
    if (pearl.collected) return;
    const shimmer = 1 + Math.sin(elapsed * 3 + pearl.x) * 0.08;
    context.save();
    context.translate(pearl.x, pearl.y);
    context.scale(shimmer, shimmer);
    context.shadowColor = "#fff0b0";
    context.shadowBlur = 20;
    context.beginPath();
    context.arc(0, 0, 11, 0, Math.PI * 2);
    context.fillStyle = "#fff0b0";
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(-3, -4, 3, 0, Math.PI * 2);
    context.fillStyle = "#ffffff";
    context.fill();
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
    pearls.forEach(drawPearl);
    drawExplorer();

    if (finished) {
      context.fillStyle = "rgba(3, 32, 54, 0.55)";
      context.fillRect(0, 0, world.width, world.height);
      context.textAlign = "center";
      context.fillStyle = "#fff0b0";
      context.font = "700 36px Trebuchet MS, sans-serif";
      context.fillText("Reef restored!", world.width / 2, world.height / 2);
      context.fillStyle = "#e9fbff";
      context.font = "18px Trebuchet MS, sans-serif";
      context.fillText("Press Start over to swim again", world.width / 2, world.height / 2 + 34);
    }
  }

  function frame(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
    lastTime = timestamp;
    if (!reducedMotion) elapsed += deltaTime;
    update(deltaTime);
    draw();
    window.requestAnimationFrame(frame);
  }

  document.querySelector("#play-button").addEventListener("click", startGame);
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
  });

  window.addEventListener("keydown", (event) => {
    if (!document.body.classList.contains("is-playing")) return;
    const key = event.key.toLowerCase();
    if (["e", "h", "r"].includes(key)) {
      event.preventDefault();
      if (event.repeat) return;
      if (key === "e") interact();
      if (key === "h") toggleHide();
      if (key === "r") resetGame();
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
  restartButton.addEventListener("click", resetGame);

  resizeCanvas();
  updateHud();
  window.requestAnimationFrame(frame);
})();
