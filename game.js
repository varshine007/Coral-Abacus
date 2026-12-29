(() => {
  const canvas = document.querySelector("#game");
  const context = canvas.getContext("2d");
  const pearlCount = document.querySelector("#pearl-count");
  const objective = document.querySelector("#objective");
  const restartButton = document.querySelector("#restart");

  const world = { width: 960, height: 540 };
  const keys = new Set();
  const player = { x: 120, y: 270, radius: 17, speed: 220 };
  const pearls = [
    { x: 310, y: 180, collected: false },
    { x: 600, y: 350, collected: false },
    { x: 820, y: 190, collected: false },
  ];
  const bubbles = Array.from({ length: 28 }, (_, index) => ({
    x: (index * 173 + 57) % world.width,
    y: (index * 97 + 31) % world.height,
    radius: 2 + (index % 4) * 1.5,
    speed: 12 + (index % 5) * 5,
    drift: Math.sin(index * 2) * 8,
  }));

  let lastTime = 0;
  let elapsed = 0;
  let finished = false;

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = world.width * pixelRatio;
    canvas.height = world.height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function resetGame() {
    player.x = 120;
    player.y = 270;
    pearls.forEach((pearl) => {
      pearl.collected = false;
    });
    finished = false;
    updateHud();
  }

  function updateHud() {
    const collected = pearls.filter((pearl) => pearl.collected).length;
    pearlCount.textContent = `${collected} / ${pearls.length} pearls`;
    objective.textContent = finished
      ? "The reef is glowing again. Lovely swimming!"
      : "Find the three pearls hidden in the reef.";
  }

  function update(deltaTime) {
    if (finished) return;

    let horizontal = 0;
    let vertical = 0;
    if (keys.has("arrowleft") || keys.has("a")) horizontal -= 1;
    if (keys.has("arrowright") || keys.has("d")) horizontal += 1;
    if (keys.has("arrowup") || keys.has("w")) vertical -= 1;
    if (keys.has("arrowdown") || keys.has("s")) vertical += 1;

    const magnitude = Math.hypot(horizontal, vertical) || 1;
    player.x += (horizontal / magnitude) * player.speed * deltaTime;
    player.y += (vertical / magnitude) * player.speed * deltaTime;
    player.x = Math.max(player.radius, Math.min(world.width - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(world.height - 42, player.y));

    pearls.forEach((pearl) => {
      if (!pearl.collected && Math.hypot(player.x - pearl.x, player.y - pearl.y) < 30) {
        pearl.collected = true;
        if (pearls.every((item) => item.collected)) finished = true;
        updateHud();
      }
    });

    bubbles.forEach((bubble) => {
      bubble.y -= bubble.speed * deltaTime;
      bubble.x += Math.sin(elapsed + bubble.y / 35) * bubble.drift * deltaTime;
      if (bubble.y < -bubble.radius) {
        bubble.y = world.height + bubble.radius;
        bubble.x = Math.random() * world.width;
      }
    });
  }

  function drawBackground() {
    const water = context.createLinearGradient(0, 0, 0, world.height);
    water.addColorStop(0, "#08789a");
    water.addColorStop(0.55, "#075477");
    water.addColorStop(1, "#073552");
    context.fillStyle = water;
    context.fillRect(0, 0, world.width, world.height);

    const light = context.createRadialGradient(420, -40, 10, 420, 40, 500);
    light.addColorStop(0, "rgba(151, 244, 224, 0.28)");
    light.addColorStop(1, "rgba(151, 244, 224, 0)");
    context.fillStyle = light;
    context.fillRect(0, 0, world.width, world.height);

    bubbles.forEach((bubble) => {
      context.beginPath();
      context.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(202, 247, 243, 0.22)";
      context.fill();
      context.strokeStyle = "rgba(222, 255, 250, 0.38)";
      context.stroke();
    });

    context.fillStyle = "#143e50";
    context.beginPath();
    context.moveTo(0, 490);
    context.quadraticCurveTo(180, 465, 350, 500);
    context.quadraticCurveTo(610, 535, 960, 480);
    context.lineTo(960, 540);
    context.lineTo(0, 540);
    context.fill();
    drawCoral(80, 494, 1, "#f18b86");
    drawCoral(760, 500, 1.25, "#ffb36b");
    drawCoral(900, 488, 0.75, "#c487cf");
    drawSeaweed(440, 500);
  }

  function drawCoral(x, y, scale, color) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.strokeStyle = color;
    context.lineWidth = 9;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -42);
    context.moveTo(0, -18);
    context.lineTo(-18, -36);
    context.moveTo(0, -26);
    context.lineTo(19, -46);
    context.moveTo(-18, -36);
    context.lineTo(-18, -49);
    context.moveTo(19, -46);
    context.lineTo(19, -58);
    context.stroke();
    context.restore();
  }

  function drawSeaweed(x, y) {
    context.save();
    context.strokeStyle = "#56b58e";
    context.lineWidth = 8;
    context.lineCap = "round";
    for (let strand = 0; strand < 4; strand += 1) {
      const baseX = x + strand * 14;
      context.beginPath();
      context.moveTo(baseX, y);
      context.quadraticCurveTo(baseX - 18, y - 28, baseX + 4, y - 58 - strand * 4);
      context.stroke();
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

  function drawPlayer() {
    const facing = keys.has("arrowleft") || keys.has("a") ? -1 : 1;
    context.save();
    context.translate(player.x, player.y + Math.sin(elapsed * 4) * 3);
    context.scale(facing, 1);

    context.fillStyle = "#f4a66f";
    context.beginPath();
    context.moveTo(-14, 0);
    context.lineTo(-29, -11);
    context.lineTo(-27, 11);
    context.closePath();
    context.fill();

    context.fillStyle = "#73dfcf";
    context.beginPath();
    context.ellipse(0, 0, 21, 14, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#b5fff0";
    context.beginPath();
    context.ellipse(7, -5, 6, 4, -0.4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#123e56";
    context.beginPath();
    context.arc(12, -1, 2.4, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#c8fff3";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-4, 12);
    context.quadraticCurveTo(3, 23, 12, 14);
    context.stroke();
    context.restore();
  }

  function draw() {
    drawBackground();
    pearls.forEach(drawPearl);
    drawPlayer();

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
    elapsed += deltaTime;
    update(deltaTime);
    draw();
    window.requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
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
