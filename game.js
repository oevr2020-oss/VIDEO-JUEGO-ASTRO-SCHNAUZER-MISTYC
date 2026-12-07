(function (global) {
  "use strict";

  const WIDTH = 640;
  const HEIGHT = 360;
  const GRAVITY = 1280;
  const MAX_FALL = 620;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  // UI Elements
  const hudHearts = document.getElementById("hud-hearts");
  const hudStars = document.getElementById("hud-stars");
  const hudScore = document.getElementById("hud-score");
  const hudWorld = document.getElementById("hud-world");
  const hudBuff = document.getElementById("hud-buff");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayLevel = document.getElementById("overlay-level");
  const overlayEnd = document.getElementById("overlay-end");

  const levelClearTitle = document.getElementById("level-clear-title");
  const levelClearStats = document.getElementById("level-clear-stats");
  const endBadge = document.getElementById("end-badge");
  const endTitle = document.getElementById("end-title");
  const endSummary = document.getElementById("end-summary");

  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const btnRestartPause = document.getElementById("btn-restart-pause");
  const btnNextLevel = document.getElementById("btn-next-level");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnPause = document.getElementById("btn-pause");
  const btnMusic = document.getElementById("btn-music");
  const btnSfx = document.getElementById("btn-sfx");

  // Input state
  const keys = {};
  const mouse = {
    x: WIDTH * 0.65,
    y: HEIGHT * 0.45,
    down: false,
    inside: false
  };

  // Global Game State
  const state = {
    mode: "TITLE", // TITLE, PLAYING, PAUSED, LEVEL_CLEAR, GAME_OVER, VICTORY
    levelIndex: 0,
    score: 0,
    starsCollectedTotal: 0,
    starsInLevel: 0,
    starsCollectedInLevel: 0,
    hearts: 3,
    maxHearts: 3,
    cameraX: 0,
    time: 0,
    bannerTimer: 0,
    shakeTimer: 0,
    meteorTimer: 2,
    cometTimer: 3,
    bgStars: []
  };

  for (let i = 0; i < 85; i++) {
    state.bgStars.push({
      x: Math.random() * WIDTH,
      y: Math.random() * (HEIGHT - 90),
      size: Math.random() < 0.25 ? 2 : 1,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.1 + Math.random() * 0.25
    });
  }

  let level = null;
  let player = null;
  let dog = null;
  let bullets = [];
  let enemyShots = [];
  let hazards = []; // meteors & comets
  let enemies = [];
  let stars = [];
  let fairies = [];
  let runeBlocks = [];
  let particles = [];
  let popups = [];
  let shockwaves = [];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function aabb(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function showOverlay(target) {
    [overlayTitle, overlayPause, overlayLevel, overlayEnd].forEach((el) => {
      el.classList.remove("active");
    });
    if (target) target.classList.add("active");
  }

  function spawnPopup(x, y, text, color = "#ffe259") {
    popups.push({
      x,
      y,
      text,
      color,
      life: 0.9,
      maxLife: 0.9
    });
  }

  function spawnParticles(x, y, color, count = 10, speed = 130) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        size: Math.random() < 0.4 ? 4 : 3,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7
      });
    }
  }

  function loadLevel(idx) {
    const template = window.AstroLevels.LEVELS[idx];
    level = template;
    state.levelIndex = idx;
    state.cameraX = 0;
    state.bannerTimer = 3.2;
    state.meteorTimer = Math.max(3.6, template.meteorInterval);
    state.cometTimer = Math.max(5.0, template.cometInterval);
    state.starsCollectedInLevel = 0;

    player = {
      x: 72,
      y: window.AstroLevels.GROUND_Y - 36,
      w: 24,
      h: 34,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      dropTimer: 0,
      invulnTimer: 0,
      fairyBuffTimer: 0,
      shootCooldown: 0,
      animTimer: 0,
      aimAngle: 0,
      muzzleFlash: 0
    };

    dog = {
      x: 34,
      y: window.AstroLevels.GROUND_Y - 26,
      w: 28,
      h: 24,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      animTimer: 0,
      barkTimer: 0,
      barkCooldown: 0,
      jetpack: false
    };

    bullets = [];
    enemyShots = [];
    hazards = [];
    particles = [];
    popups = [];
    shockwaves = [];

    stars = template.stars.map((s) => ({
      x: s.x,
      y: s.y,
      baseY: s.y,
      w: 22,
      h: 22,
      collected: false,
      bobOffset: Math.random() * Math.PI * 2,
      vy: 0,
      popped: false
    }));

    state.starsInLevel = stars.length;

    fairies = template.fairies.map((f) => ({
      x: f.x,
      y: f.y,
      baseY: f.y,
      w: 26,
      h: 26,
      collected: false,
      phase: Math.random() * Math.PI * 2
    }));

    runeBlocks = template.runeBlocks.map((b) => ({
      x: b.x,
      y: b.y,
      w: 32,
      h: 32,
      reward: b.reward,
      used: false,
      bumpOffset: 0
    }));

    enemies = template.enemies.map((e) => {
      if (e.type === "lion") {
        return {
          type: "lion",
          x: e.x,
          y: e.y,
          w: 34,
          h: 28,
          vx: 62 + idx * 14,
          minX: e.minX,
          maxX: e.maxX,
          hp: 2 + Math.floor(idx / 2),
          maxHp: 2 + Math.floor(idx / 2),
          facing: 1,
          hitFlash: 0,
          stunTimer: 0,
          alive: true
        };
      }
      if (e.type === "eagle") {
        return {
          type: "eagle",
          x: e.x,
          y: e.y,
          baseY: e.y,
          w: 34,
          h: 24,
          vx: 76 + idx * 14,
          minX: e.minX,
          maxX: e.maxX,
          hp: 2,
          maxHp: 2,
          facing: 1,
          phase: Math.random() * Math.PI * 2,
          hitFlash: 0,
          stunTimer: 0,
          alive: true
        };
      }
      // Dragon
      const isBoss = Boolean(e.isBoss);
      const scale = isBoss ? 1.65 : 1;
      return {
        type: "dragon",
        isBoss,
        scale,
        x: e.x,
        y: e.y,
        baseY: e.y,
        w: Math.round(42 * scale),
        h: Math.round(32 * scale),
        vx: isBoss ? 88 : 66 + idx * 10,
        minX: e.minX,
        maxX: e.maxX,
        hp: isBoss ? 16 : 4 + idx,
        maxHp: isBoss ? 16 : 4 + idx,
        facing: -1,
        phase: Math.random() * Math.PI * 2,
        fireTimer: isBoss ? 1.4 : 2.2,
        hitFlash: 0,
        stunTimer: 0,
        alive: true
      };
    });

    updateHUD();
  }

  function startNewGame() {
    window.AstroAudio.init();
    window.AstroAudio.startMusic();
    state.score = 0;
    state.starsCollectedTotal = 0;
    state.hearts = state.maxHearts;
    loadLevel(0);
    state.mode = "PLAYING";
    showOverlay(null);
    canvas.focus({ preventScroll: true });
  }

  function updateHUD() {
    let heartsStr = "";
    for (let i = 0; i < state.maxHearts; i++) {
      heartsStr += i < state.hearts ? "❤️" : "🖤";
    }
    hudHearts.textContent = heartsStr;
    hudStars.textContent = `★ ${state.starsCollectedInLevel} / ${state.starsInLevel}`;
    hudScore.textContent = String(state.score).padStart(6, "0");
    hudWorld.textContent = level ? level.code : "1-1 RUNAS";

    if (player && player.fairyBuffTimer > 0) {
      hudBuff.textContent = `HADA ${Math.ceil(player.fairyBuffTimer)}s`;
    } else {
      hudBuff.textContent = "NINGUNA";
    }
  }

  function getSolidRects(includeMysticForEntity) {
    const rects = [];
    for (const seg of level.groundSegments) {
      rects.push({ x: seg.x, y: window.AstroLevels.GROUND_Y, w: seg.w, h: 60, oneWay: false });
    }
    for (const pil of level.pillars) {
      rects.push({ x: pil.x, y: pil.y, w: pil.w, h: pil.h, oneWay: false });
    }
    for (const rb of runeBlocks) {
      rects.push({ x: rb.x, y: rb.y, w: rb.w, h: rb.h, oneWay: false, runeRef: rb });
    }
    for (const plat of level.platforms) {
      if (plat.type === "brick") {
        rects.push({ x: plat.x, y: plat.y, w: plat.w, h: plat.h, oneWay: false });
      } else if (includeMysticForEntity) {
        rects.push({ x: plat.x, y: plat.y, w: plat.w, h: plat.h, oneWay: true });
      }
    }
    return rects;
  }

  function triggerRuneBlock(rb) {
    if (rb.used) return;
    rb.used = true;
    rb.bumpOffset = -8;
    window.AstroAudio.powerup();

    if (rb.reward === "fairy") {
      fairies.push({
        x: rb.x + 3,
        y: rb.y - 34,
        baseY: rb.y - 34,
        w: 26,
        h: 26,
        collected: false,
        phase: 0
      });
      spawnParticles(rb.x + 16, rb.y - 10, "#ff70c6", 14, 110);
      spawnPopup(rb.x + 16, rb.y - 14, "¡HADA!", "#ff70c6");
    } else {
      for (let i = -1; i <= 1; i++) {
        stars.push({
          x: rb.x + 5 + i * 22,
          y: rb.y - 28,
          baseY: rb.y - 28,
          w: 22,
          h: 22,
          collected: false,
          bobOffset: i,
          vy: -170,
          popped: true
        });
      }
      state.starsInLevel = stars.length;
      spawnParticles(rb.x + 16, rb.y - 8, "#ffe259", 12, 110);
      spawnPopup(rb.x + 16, rb.y - 12, "+ESTRELLAS", "#ffe259");
    }
    updateHUD();
  }

  function fireSpacePistol() {
    if (player.shootCooldown > 0) return;

    const worldMouseX = mouse.x + state.cameraX;
    const worldMouseY = mouse.y;
    const gunOriginX = player.x + player.w / 2 + player.facing * 8;
    const gunOriginY = player.y + 16;

    const dx = worldMouseX - gunOriginX;
    const dy = worldMouseY - gunOriginY;
    const angle = Math.atan2(dy, dx);
    player.aimAngle = angle;
    player.facing = dx >= 0 ? 1 : -1;

    const speed = player.fairyBuffTimer > 0 ? 590 : 490;
    const tipX = gunOriginX + Math.cos(angle) * 14;
    const tipY = gunOriginY + Math.sin(angle) * 14;

    bullets.push({
      x: tipX - 4,
      y: tipY - 4,
      w: 10,
      h: 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.1,
      empowered: player.fairyBuffTimer > 0
    });

    player.shootCooldown = player.fairyBuffTimer > 0 ? 0.13 : 0.24;
    player.muzzleFlash = 0.08;
    window.AstroAudio.shoot();
    spawnParticles(tipX, tipY, player.fairyBuffTimer > 0 ? "#ff70c6" : "#4deeea", 4, 80);
  }

  function triggerDogBark(auto = false) {
    if (dog.barkCooldown > 0) return;
    dog.barkTimer = 0.35;
    dog.barkCooldown = auto ? 4.5 : 2.4;
    window.AstroAudio.bark();
    spawnPopup(dog.x + dog.w / 2, dog.y - 8, "¡GUAU!", "#4deeea");

    const cx = dog.x + dog.w / 2;
    const cy = dog.y + dog.h / 2;
    shockwaves.push({ x: cx, y: cy, radius: 10, maxRadius: 96, life: 0.32, maxLife: 0.32 });

    // Stun & push nearby enemies, shatter very close meteors
    for (const e of enemies) {
      if (!e.alive) continue;
      const dist = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy);
      if (dist < 105) {
        e.stunTimer = 1.4;
        e.hitFlash = 0.2;
        if (!e.isBoss) {
          e.x += (e.x >= cx ? 1 : -1) * 16;
        }
      }
    }
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      const dist = Math.hypot(h.x + h.w / 2 - cx, h.y + h.h / 2 - cy);
      if (dist < 105) {
        spawnParticles(h.x + h.w / 2, h.y + h.h / 2, "#4deeea", 12, 140);
        state.score += 100;
        hazards.splice(i, 1);
      }
    }
  }

  function damagePlayer() {
    if (player.invulnTimer > 0) return;
    if (player.fairyBuffTimer > 0) {
      // El aura de hada absorbe un golpe y estalla en chispas
      player.fairyBuffTimer = 0;
      player.invulnTimer = 1.2;
      state.shakeTimer = 0.18;
      window.AstroAudio.hit();
      spawnParticles(player.x + player.w / 2, player.y + player.h / 2, "#ff70c6", 18, 160);
      spawnPopup(player.x + 12, player.y - 8, "¡ESCUDO!", "#ff70c6");
      updateHUD();
      return;
    }

    state.hearts -= 1;
    player.invulnTimer = 1.6;
    player.vy = -260;
    state.shakeTimer = 0.25;
    window.AstroAudio.hurt();
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, "#e83b4e", 16, 150);
    updateHUD();

    if (state.hearts <= 0) {
      endGame(false);
    }
  }

  function endGame(victory) {
    state.mode = victory ? "VICTORY" : "GAME_OVER";
    window.AstroAudio.stopMusic();
    if (victory) {
      window.AstroAudio.portal();
      endBadge.textContent = "✦ ODISEA COMPLETADA ✦";
      endTitle.textContent = "¡VICTORIA CÓSMICA!";
      endSummary.innerHTML =
        `¡Tú y tu fiel <strong>Schnauzer espacial</strong> conquistaron los tres planetas ancestrales, derrotaron al Rey Dragón y reunieron <strong>${state.starsCollectedTotal} estrellas</strong>!<br><br>Puntuación final: <strong>${state.score} pts</strong>`;
    } else {
      endBadge.textContent = "✦ EXPEDICIÓN INTERRUMPIDA ✦";
      endTitle.textContent = "GAME OVER";
      endSummary.innerHTML =
        `Los peligros ancestrales detuvieron tu avance en <strong>${level.name}</strong>.<br>Estrellas recolectadas: <strong>${state.starsCollectedTotal}</strong> · Puntuación: <strong>${state.score} pts</strong>`;
    }
    showOverlay(overlayEnd);
  }

  function completeLevel() {
    window.AstroAudio.portal();
    state.score += 500 + state.hearts * 150;
    updateHUD();

    if (state.levelIndex >= window.AstroLevels.LEVELS.length - 1) {
      endGame(true);
      return;
    }

    state.mode = "LEVEL_CLEAR";
    levelClearTitle.textContent = `¡${level.code} COMPLETADO!`;
    levelClearStats.innerHTML =
      `Estrellas en el planeta: <strong>${state.starsCollectedInLevel} / ${state.starsInLevel}</strong><br>` +
      `Puntuación acumulada: <strong>${state.score} pts</strong><br>` +
      `Prepárate para viajar al siguiente planeta ancestral.`;
    showOverlay(overlayLevel);
  }

  function spawnMeteorOrComet(kind) {
    const isComet = kind === "comet";
    const spawnX = clamp(
      state.cameraX + 120 + Math.random() * (WIDTH + 160),
      80,
      level.width - 60
    );
    hazards.push({
      kind,
      x: spawnX,
      y: -30,
      w: 24,
      h: 24,
      vx: isComet ? -190 - Math.random() * 70 : -65 - Math.random() * 55,
      vy: isComet ? 155 + Math.random() * 50 : 190 + Math.random() * 60,
      trailTimer: 0
    });
  }

  function updatePlayer(dt) {
    // Horizontal movement (ArrowLeft / ArrowRight primary, A/D bonus)
    const left = keys["ArrowLeft"] || keys["KeyA"] || keys["a"] || keys["A"];
    const right = keys["ArrowRight"] || keys["KeyD"] || keys["d"] || keys["D"];
    const up = keys["ArrowUp"] || keys["KeyW"] || keys["w"] || keys["W"] || keys["Space"] || keys[" "];
    const down = keys["ArrowDown"] || keys["KeyS"] || keys["s"] || keys["S"];

    const accel = 1650;
    const maxSpeed = player.fairyBuffTimer > 0 ? 255 : 225;

    if (left && !right) {
      player.vx -= accel * dt;
      if (!mouse.inside) player.facing = -1;
    } else if (right && !left) {
      player.vx += accel * dt;
      if (!mouse.inside) player.facing = 1;
    } else {
      // Friction
      player.vx *= Math.pow(0.0005, dt);
      if (Math.abs(player.vx) < 8) player.vx = 0;
    }
    player.vx = clamp(player.vx, -maxSpeed, maxSpeed);

    // Coyote & jump buffer
    if (player.onGround) {
      player.coyoteTimer = 0.1;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (player.jumpBuffer > 0) {
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    }

    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.vy = -495;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      window.AstroAudio.jump();
      spawnParticles(player.x + player.w / 2, player.y + player.h, "#c7d2e8", 6, 70);
    }

    // Variable jump height Mario-style
    if (!up && player.vy < -170) {
      player.vy *= Math.pow(0.06, dt);
    }

    if (down && player.onGround) {
      player.dropTimer = 0.18;
    } else if (player.dropTimer > 0) {
      player.dropTimer -= dt;
    }

    player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);

    const solids = getSolidRects(player.dropTimer <= 0);

    // Move X & resolve
    player.x += player.vx * dt;
    player.x = clamp(player.x, 0, level.width - player.w);
    for (const s of solids) {
      if (s.oneWay) continue;
      if (aabb(player, s)) {
        if (player.vx > 0) {
          player.x = s.x - player.w;
          player.vx = 0;
        } else if (player.vx < 0) {
          player.x = s.x + s.w;
          player.vx = 0;
        }
      }
    }

    // Move Y & resolve
    const prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    player.onGround = false;

    for (const s of solids) {
      if (s.oneWay) {
        if (player.vy >= 0 && prevBottom <= s.y + 6 && aabb(player, s)) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
        }
      } else if (aabb(player, s)) {
        if (player.vy > 0) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0) {
          player.y = s.y + s.h;
          player.vy = 0;
          if (s.runeRef) {
            triggerRuneBlock(s.runeRef);
          }
        }
      }
    }

    // Pitfall check
    if (player.y > HEIGHT + 40) {
      state.hearts -= 1;
      window.AstroAudio.hurt();
      updateHUD();
      if (state.hearts <= 0) {
        endGame(false);
        return;
      }
      // Respawn on nearest safe ground segment behind/at player
      let safeSeg = level.groundSegments[0];
      for (const seg of level.groundSegments) {
        if (seg.x <= player.x) safeSeg = seg;
      }
      player.x = clamp(safeSeg.x + 32, 20, level.width - 60);
      player.y = window.AstroLevels.GROUND_Y - 60;
      player.vx = 0;
      player.vy = 0;
      player.invulnTimer = 1.6;
      dog.x = player.x - 24;
      dog.y = player.y;
    }

    // Timers & aiming
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.fairyBuffTimer > 0) {
      player.fairyBuffTimer = Math.max(0, player.fairyBuffTimer - dt);
      if (Math.floor((player.fairyBuffTimer + dt)) !== Math.floor(player.fairyBuffTimer)) {
        updateHUD();
      }
    }
    if (player.shootCooldown > 0) player.shootCooldown -= dt;
    if (player.muzzleFlash > 0) player.muzzleFlash -= dt;

    // Update aim angle toward mouse
    const worldMouseX = mouse.x + state.cameraX;
    const worldMouseY = mouse.y;
    const gunX = player.x + player.w / 2;
    const gunY = player.y + 16;
    player.aimAngle = Math.atan2(worldMouseY - gunY, worldMouseX - gunX);
    if (mouse.inside) {
      player.facing = worldMouseX >= gunX ? 1 : -1;
    }

    if (mouse.down) {
      fireSpacePistol();
    }

    if (Math.abs(player.vx) > 20 && player.onGround) {
      player.animTimer += dt * 9;
    }
  }

  function updateDog(dt) {
    // El Schnauzer sigue al astronauta y ayuda a recoger estrellas cercanas
    let targetX = player.x - player.facing * 38;
    let targetY = player.y;

    // Buscar estrella muy cercana para ir por ella
    let nearestStar = null;
    let minStarDist = 115;
    for (const s of stars) {
      if (s.collected) continue;
      const d = Math.hypot(s.x - dog.x, s.y - dog.y);
      if (d < minStarDist && Math.abs(s.y - player.y) < 75) {
        minStarDist = d;
        nearestStar = s;
      }
    }
    if (nearestStar) {
      targetX = nearestStar.x;
      targetY = nearestStar.y;
    }

    const dx = targetX - dog.x;
    const distToPlayer = Math.hypot(player.x - dog.x, player.y - dog.y);

    if (distToPlayer > 260) {
      // Jetpack de rescate para no quedarse atrás
      dog.jetpack = true;
      dog.vx = (player.x - dog.x) * 4.5;
      dog.vy = (player.y - dog.y) * 4.5;
      dog.x += dog.vx * dt;
      dog.y += dog.vy * dt;
      dog.facing = player.x >= dog.x ? 1 : -1;
      if (Math.random() < 0.4) {
        spawnParticles(dog.x + dog.w / 2, dog.y + dog.h, "#4deeea", 1, 50);
      }
    } else {
      dog.jetpack = false;
      if (Math.abs(dx) > 10) {
        dog.vx = clamp(dx * 4.8, -220, 220);
        dog.facing = dx >= 0 ? 1 : -1;
      } else {
        dog.vx *= 0.7;
      }

      // Saltar si el objetivo está más arriba o hay hueco delante
      if (dog.onGround && (targetY < dog.y - 24 || (!player.onGround && player.vy < -180 && distToPlayer > 48))) {
        dog.vy = -445;
        dog.onGround = false;
      }

      dog.vy = Math.min(MAX_FALL, dog.vy + GRAVITY * dt);
      dog.x += dog.vx * dt;
      dog.y += dog.vy * dt;
      dog.onGround = false;

      const solids = getSolidRects(true);
      for (const s of solids) {
        if (s.oneWay) {
          if (dog.vy >= 0 && dog.y + dog.h - dog.vy * dt <= s.y + 8 && aabb(dog, s)) {
            dog.y = s.y - dog.h;
            dog.vy = 0;
            dog.onGround = true;
          }
        } else if (aabb(dog, s)) {
          if (dog.vy > 0 && dog.y + dog.h - dog.vy * dt <= s.y + 10) {
            dog.y = s.y - dog.h;
            dog.vy = 0;
            dog.onGround = true;
          } else if (dog.vx > 0) {
            dog.x = s.x - dog.w;
            if (dog.onGround) {
              dog.vy = -400;
              dog.onGround = false;
            }
          } else if (dog.vx < 0) {
            dog.x = s.x + s.w;
            if (dog.onGround) {
              dog.vy = -400;
              dog.onGround = false;
            }
          }
        }
      }

      if (dog.y > HEIGHT + 20) {
        dog.x = player.x - player.facing * 24;
        dog.y = player.y - 20;
        dog.vy = 0;
      }
    }

    if (dog.barkTimer > 0) dog.barkTimer -= dt;
    if (dog.barkCooldown > 0) dog.barkCooldown -= dt;
    if (Math.abs(dog.vx) > 20) dog.animTimer += dt * 11;

    // Ladrido automático protector si una amenaza está muy cerca del astronauta
    if (dog.barkCooldown <= 0) {
      for (const e of enemies) {
        if (e.alive && Math.hypot(e.x - player.x, e.y - player.y) < 78) {
          triggerDogBark(true);
          break;
        }
      }
    }
  }

  function updateWorld(dt) {
    state.time += dt;
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.shakeTimer > 0) state.shakeTimer -= dt;

    // Camera smoothly tracks astronaut
    const targetCam = clamp(player.x - WIDTH * 0.36, 0, level.width - WIDTH);
    state.cameraX += (targetCam - state.cameraX) * Math.min(1, dt * 7.5);

    // Animate rune block bumps
    for (const rb of runeBlocks) {
      if (rb.bumpOffset < 0) {
        rb.bumpOffset = Math.min(0, rb.bumpOffset + 45 * dt);
      }
    }

    // Spawn falling Meteors & Comets
    state.meteorTimer -= dt;
    if (state.meteorTimer <= 0) {
      spawnMeteorOrComet("meteor");
      state.meteorTimer = level.meteorInterval * (0.75 + Math.random() * 0.55);
    }

    state.cometTimer -= dt;
    if (state.cometTimer <= 0) {
      spawnMeteorOrComet("comet");
      state.cometTimer = level.cometInterval * (0.75 + Math.random() * 0.55);
    }

    // Update Stars & collection (both Astronaut and Schnauzer collect stars!)
    for (const s of stars) {
      if (s.collected) continue;
      if (s.popped) {
        s.vy += 450 * dt;
        s.y += s.vy * dt;
        if (s.y >= s.baseY) {
          s.y = s.baseY;
          s.popped = false;
        }
      } else {
        s.y = s.baseY + Math.sin(state.time * 4 + s.bobOffset) * 4;
      }

      if (aabb(player, s) || aabb(dog, s)) {
        s.collected = true;
        state.starsCollectedInLevel += 1;
        state.starsCollectedTotal += 1;
        state.score += 100;
        window.AstroAudio.star();
        spawnParticles(s.x + 11, s.y + 11, "#ffe259", 9, 110);
        spawnPopup(s.x + 11, s.y, "+100", "#ffe259");
        updateHUD();
      }
    }

    // Update Fairies (Hadas)
    for (const f of fairies) {
      if (f.collected) continue;
      f.y = f.baseY + Math.sin(state.time * 3.2 + f.phase) * 9;
      if (Math.random() < 0.22) {
        spawnParticles(f.x + 13, f.y + 13, "#ff70c6", 1, 35);
      }
      if (aabb(player, f)) {
        f.collected = true;
        window.AstroAudio.fairy();
        player.fairyBuffTimer = 11;
        if (state.hearts < state.maxHearts) {
          state.hearts += 1;
          spawnPopup(f.x + 12, f.y - 6, "+1 ❤️ BENDICIÓN", "#ff70c6");
        } else {
          state.score += 300;
          spawnPopup(f.x + 12, f.y - 6, "+300 BENDICIÓN", "#ff70c6");
        }
        state.score += 200;
        spawnParticles(f.x + 13, f.y + 13, "#ff70c6", 20, 150);
        updateHUD();
      }
    }

    // Update Player Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.x < state.cameraX - 40 || b.x > state.cameraX + WIDTH + 60 || b.y < -40 || b.y > HEIGHT + 40) {
        bullets.splice(i, 1);
        continue;
      }

      // Check collision against solid blocks/pillars
      let hitSolid = false;
      for (const seg of level.groundSegments) {
        if (aabb(b, { x: seg.x, y: window.AstroLevels.GROUND_Y, w: seg.w, h: 60 })) {
          hitSolid = true;
          break;
        }
      }
      if (!hitSolid) {
        for (const pil of level.pillars) {
          if (aabb(b, pil)) {
            hitSolid = true;
            break;
          }
        }
      }
      if (hitSolid) {
        spawnParticles(b.x + 4, b.y + 4, "#4deeea", 5, 80);
        bullets.splice(i, 1);
        continue;
      }

      // Check collision against Meteors & Comets
      let consumed = false;
      for (let j = hazards.length - 1; j >= 0; j--) {
        const h = hazards[j];
        if (aabb(b, h)) {
          const isComet = h.kind === "comet";
          window.AstroAudio.explosion();
          spawnParticles(h.x + h.w / 2, h.y + h.h / 2, isComet ? "#4deeea" : "#ff6b35", 16, 170);
          const pts = isComet ? 250 : 150;
          state.score += pts;
          spawnPopup(h.x + 12, h.y, `+${pts}`, isComet ? "#4deeea" : "#ff6b35");

          if (isComet) {
            // Destruir un cometa suelta una estrella extra!
            stars.push({
              x: h.x,
              y: Math.min(h.y, window.AstroLevels.GROUND_Y - 32),
              baseY: Math.min(h.y, window.AstroLevels.GROUND_Y - 32),
              w: 22,
              h: 22,
              collected: false,
              bobOffset: 0,
              vy: -90,
              popped: true
            });
            state.starsInLevel = stars.length;
          }

          hazards.splice(j, 1);
          bullets.splice(i, 1);
          updateHUD();
          consumed = true;
          break;
        }
      }
      if (consumed) continue;

      // Check collision against Enemies (Leones, Águilas, Dragones)
      for (const e of enemies) {
        if (!e.alive) continue;
        if (aabb(b, e)) {
          e.hp -= b.empowered ? 2 : 1;
          e.hitFlash = 0.14;
          bullets.splice(i, 1);
          spawnParticles(b.x + 4, b.y + 4, "#ffe259", 6, 100);
          if (e.hp <= 0) {
            defeatEnemy(e);
          } else {
            window.AstroAudio.hit();
          }
          break;
        }
      }
    }

    // Update Hazards (Meteors & Comets)
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.trailTimer -= dt;
      if (h.trailTimer <= 0) {
        h.trailTimer = 0.04;
        spawnParticles(
          h.x + h.w / 2,
          h.y + h.h / 2,
          h.kind === "comet" ? "#4deeea" : "#ff6b35",
          1,
          30
        );
      }

      if (aabb(player, h)) {
        spawnParticles(h.x + h.w / 2, h.y + h.h / 2, "#ff6b35", 14, 150);
        hazards.splice(i, 1);
        damagePlayer();
        continue;
      }

      if (h.y + h.h >= window.AstroLevels.GROUND_Y) {
        // Check if over a ground segment
        let onSeg = false;
        for (const seg of level.groundSegments) {
          if (h.x + h.w > seg.x && h.x < seg.x + seg.w) {
            onSeg = true;
            break;
          }
        }
        if (onSeg) {
          spawnParticles(h.x + h.w / 2, window.AstroLevels.GROUND_Y - 4, "#ff6b35", 8, 90);
          hazards.splice(i, 1);
          continue;
        }
      }

      if (h.y > HEIGHT + 40 || h.x < state.cameraX - 150) {
        hazards.splice(i, 1);
      }
    }

    // Update Enemies (Leones, Águilas, Dragones)
    for (const e of enemies) {
      if (!e.alive) continue;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        continue;
      }

      if (e.type === "lion") {
        const nearPlayer = Math.abs(player.x - e.x) < 160 && Math.abs(player.y - e.y) < 60;
        const speedMul = nearPlayer ? 1.45 : 1;
        e.x += e.vx * speedMul * dt;
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x + e.w >= e.maxX) {
          e.x = e.maxX - e.w;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else if (e.type === "eagle") {
        e.x += e.vx * dt;
        e.y = e.baseY + Math.sin(state.time * 3.4 + e.phase) * 26;
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x + e.w >= e.maxX) {
          e.x = e.maxX - e.w;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else if (e.type === "dragon") {
        e.x += e.vx * dt;
        e.y = e.baseY + Math.sin(state.time * 2.5 + e.phase) * (e.isBoss ? 34 : 20);
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        } else if (e.x + e.w >= e.maxX) {
          e.x = e.maxX - e.w;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = player.x >= e.x ? 1 : -1;

        // Fireballs if player is within range
        e.fireTimer -= dt;
        const dist = Math.abs(player.x - e.x);
        if (e.fireTimer <= 0 && dist < 440) {
          e.fireTimer = e.isBoss ? 1.55 : 2.5;
          const originX = e.x + e.w / 2;
          const originY = e.y + e.h * 0.45;
          const baseAng = Math.atan2(player.y + 14 - originY, player.x + 12 - originX);
          const angles = e.isBoss ? [baseAng - 0.2, baseAng, baseAng + 0.2] : [baseAng];
          for (const ang of angles) {
            enemyShots.push({
              x: originX,
              y: originY,
              w: 10,
              h: 10,
              vx: Math.cos(ang) * 210,
              vy: Math.sin(ang) * 210,
              life: 2.5
            });
          }
        }
      }

      // Player collision with enemy (Stomp from above Mario-style OR take damage)
      if (aabb(player, e)) {
        const playerPrevBottom = player.y + player.h - player.vy * dt;
        if (player.vy > 0 && playerPrevBottom <= e.y + 14 && !e.isBoss) {
          player.vy = -340;
          e.hp -= 2;
          e.hitFlash = 0.16;
          window.AstroAudio.stomp();
          if (e.hp <= 0) {
            defeatEnemy(e);
          } else {
            spawnParticles(e.x + e.w / 2, e.y, "#ffe259", 8, 90);
          }
        } else {
          damagePlayer();
        }
      }
    }

    // Update Dragon Fireballs
    for (let i = enemyShots.length - 1; i >= 0; i--) {
      const f = enemyShots[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.life -= dt;
      if (Math.random() < 0.45) {
        spawnParticles(f.x + 5, f.y + 5, "#ff6b35", 1, 25);
      }
      if (aabb(player, f)) {
        enemyShots.splice(i, 1);
        damagePlayer();
        continue;
      }
      if (f.life <= 0 || f.y > HEIGHT) {
        enemyShots.splice(i, 1);
      }
    }

    // Update Particles, Popups & Shockwaves
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 36 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      sw.radius = sw.maxRadius * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    // Check Portal (End of Planet)
    const portalRect = { x: level.portalX, y: level.portalY, w: 40, h: 64 };
    const bossAlive = enemies.some((e) => e.isBoss && e.alive);
    if (!bossAlive && aabb(player, portalRect)) {
      completeLevel();
    }
  }

  function defeatEnemy(e) {
    e.alive = false;
    window.AstroAudio.explosion();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    spawnParticles(cx, cy, e.type === "dragon" ? "#3be088" : "#ffe259", e.isBoss ? 38 : 16, 180);

    const pts = e.isBoss ? 1500 : e.type === "dragon" ? 400 : e.type === "eagle" ? 250 : 200;
    state.score += pts;
    spawnPopup(cx, e.y, `+${pts}`, "#ffe259");

    if (e.isBoss) {
      // Lluvia de estrellas al derrotar al Rey Dragón
      for (let i = -3; i <= 3; i++) {
        stars.push({
          x: cx + i * 26,
          y: window.AstroLevels.GROUND_Y - 40,
          baseY: window.AstroLevels.GROUND_Y - 40,
          w: 22,
          h: 22,
          collected: false,
          bobOffset: i,
          vy: -160 - Math.abs(i) * 18,
          popped: true
        });
      }
      state.starsInLevel = stars.length;
    }
    updateHUD();
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, level.skyTop);
    grad.addColorStop(1, level.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Twinkling cosmos stars
    for (const st of state.bgStars) {
      const sx = ((st.x - state.cameraX * st.speed) % WIDTH + WIDTH) % WIDTH;
      const alpha = 0.45 + 0.55 * Math.sin(state.time * 2.5 + st.twinkle);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(sx), Math.round(st.y), st.size, st.size);
    }

    // Mystical giant planet with ring in parallax
    const px = Math.round(490 - state.cameraX * 0.06);
    const py = 74;
    ctx.save();
    ctx.fillStyle = level.planetColor;
    ctx.beginPath();
    ctx.arc(px, py, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.arc(px - 10, py - 8, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = level.planetRing;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(px, py + 4, 62, 13, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Distant ancestral temples & obelisks (parallax)
    ctx.fillStyle = level.ruinColor;
    const parallaxStep = 240;
    const offset = -(state.cameraX * 0.25) % parallaxStep;
    for (let x = offset - parallaxStep; x < WIDTH + parallaxStep; x += parallaxStep) {
      // Stepped pyramid silhouette
      ctx.fillRect(Math.round(x + 30), 272, 100, 44);
      ctx.fillRect(Math.round(x + 48), 248, 64, 24);
      ctx.fillRect(Math.round(x + 66), 228, 28, 20);
      // Ancient obelisk
      ctx.fillRect(Math.round(x + 170), 230, 18, 86);
      ctx.fillRect(Math.round(x + 174), 220, 10, 10);
    }
  }

  function drawWorld() {
    const cam = state.cameraX;
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }
    ctx.translate(-Math.round(cam), 0);

    // Ground segments
    for (const seg of level.groundSegments) {
      if (seg.x + seg.w < cam - 20 || seg.x > cam + WIDTH + 20) continue;
      ctx.fillStyle = level.groundBodyColor;
      ctx.fillRect(seg.x, window.AstroLevels.GROUND_Y, seg.w, 60);

      // Stone brick grid lines
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      for (let gx = seg.x; gx < seg.x + seg.w; gx += 24) {
        ctx.fillRect(gx, window.AstroLevels.GROUND_Y + 10, 2, 50);
      }
      ctx.fillRect(seg.x, window.AstroLevels.GROUND_Y + 28, seg.w, 2);

      // Mystical top turf
      ctx.fillStyle = level.groundTopColor;
      ctx.fillRect(seg.x, window.AstroLevels.GROUND_Y, seg.w, 9);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(seg.x, window.AstroLevels.GROUND_Y, seg.w, 2);
    }

    // Ancient Pillars (Pipe equivalents)
    for (const pil of level.pillars) {
      if (pil.x + pil.w < cam - 20 || pil.x > cam + WIDTH + 20) continue;
      ctx.fillStyle = "#3a325c";
      ctx.fillRect(pil.x, pil.y, pil.w, pil.h);
      ctx.fillStyle = "#5c4d8f";
      ctx.fillRect(pil.x - 3, pil.y, pil.w + 6, 10);
      ctx.fillStyle = "#4deeea";
      ctx.fillRect(pil.x + pil.w / 2 - 2, pil.y + 16, 4, pil.h - 24);
    }

    // Platforms
    for (const plat of level.platforms) {
      if (plat.x + plat.w < cam - 20 || plat.x > cam + WIDTH + 20) continue;
      if (plat.type === "brick") {
        ctx.fillStyle = level.brickColor;
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = "#191026";
        ctx.lineWidth = 2;
        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, 3);
      } else {
        // Floating Mystic Rune Bridge
        ctx.fillStyle = "#291c4a";
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "#4deeea";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
        ctx.fillStyle = "#ffe259";
        for (let rx = plat.x + 10; rx < plat.x + plat.w - 8; rx += 18) {
          ctx.fillRect(rx, plat.y + 8, 6, 4);
        }
      }
    }

    // "?" Rune Blocks
    const Spr = window.AstroSprites.sprites;
    for (const rb of runeBlocks) {
      if (rb.x + rb.w < cam - 20 || rb.x > cam + WIDTH + 20) continue;
      const img = rb.used ? Spr.runeUsed : Spr.runeBlock;
      ctx.drawImage(img, rb.x, Math.round(rb.y + rb.bumpOffset));
    }

    // Portal Ancestral (End of Level)
    const bossAlive = enemies.some((e) => e.isBoss && e.alive);
    const px = level.portalX;
    const py = level.portalY;
    ctx.save();
    ctx.fillStyle = "#322359";
    ctx.fillRect(px - 4, py - 4, 48, 68);
    ctx.fillStyle = bossAlive ? "#5e2b3f" : "#4deeea";
    ctx.fillRect(px + 4, py + 4, 32, 56);
    if (!bossAlive) {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 6);
      ctx.fillStyle = `rgba(255, 226, 89, ${pulse.toFixed(2)})`;
      ctx.fillRect(px + 10, py + 12, 20, 42);
    }
    ctx.fillStyle = "#ffe259";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText(bossAlive ? "SELLO" : "PORTAL", px + 20, py - 10);
    ctx.restore();

    // Stars
    const starImg = Math.floor(state.time * 6) % 2 === 0 ? Spr.star1 : Spr.star2;
    for (const s of stars) {
      if (s.collected) continue;
      ctx.drawImage(starImg, Math.round(s.x), Math.round(s.y));
    }

    // Fairies (Hadas)
    const fairyImg = Math.floor(state.time * 10) % 2 === 0 ? Spr.fairy1 : Spr.fairy2;
    for (const f of fairies) {
      if (f.collected) continue;
      ctx.save();
      ctx.fillStyle = "rgba(255, 112, 198, 0.22)";
      ctx.beginPath();
      ctx.arc(f.x + 13, f.y + 13, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(fairyImg, Math.round(f.x), Math.round(f.y));
      ctx.restore();
    }

    // Enemies (Leones, Águilas, Dragones)
    for (const e of enemies) {
      if (!e.alive) continue;
      if (e.x + e.w < cam - 60 || e.x > cam + WIDTH + 60) continue;

      let img;
      const anim = Math.floor(state.time * 7) % 2 === 0;
      if (e.type === "lion") {
        img = anim ? Spr.lion1 : Spr.lion2;
      } else if (e.type === "eagle") {
        img = anim ? Spr.eagle1 : Spr.eagle2;
      } else {
        img = anim ? Spr.dragon1 : Spr.dragon2;
      }

      if (e.hitFlash > 0) {
        ctx.save();
        ctx.globalAlpha = 0.55;
      }
      window.AstroSprites.drawFlipped(
        ctx,
        img,
        e.x,
        e.y,
        e.type === "dragon" ? e.facing < 0 : e.facing < 0,
        e.scale || 1
      );
      if (e.hitFlash > 0) ctx.restore();

      if (e.stunTimer > 0) {
        ctx.fillStyle = "#4deeea";
        ctx.font = "bold 10px monospace";
        ctx.fillText("★", e.x + e.w / 2 - 4, e.y - 6);
      }

      // Boss HP bar
      if (e.isBoss) {
        const barW = 70;
        const bx = e.x + e.w / 2 - barW / 2;
        const by = e.y - 12;
        ctx.fillStyle = "#140c24";
        ctx.fillRect(bx - 1, by - 1, barW + 2, 7);
        ctx.fillStyle = "#e83b4e";
        ctx.fillRect(bx, by, Math.round(barW * (e.hp / e.maxHp)), 5);
      }
    }

    // Hazards (Meteoros & Cometas)
    for (const h of hazards) {
      const img = h.kind === "comet" ? Spr.comet : Spr.meteor;
      ctx.drawImage(img, Math.round(h.x), Math.round(h.y));
    }

    // Schnauzer Dog ("Max")
    let dogImg = Spr.dogIdle;
    if (Math.abs(dog.vx) > 25) {
      dogImg = Math.floor(dog.animTimer) % 2 === 0 ? Spr.dogRun1 : Spr.dogRun2;
    }
    window.AstroSprites.drawFlipped(ctx, dogImg, dog.x - 2, dog.y - 2, dog.facing < 0);

    // Astronaut Player
    const blink = player.invulnTimer > 0 && Math.floor(state.time * 20) % 2 === 0;
    if (!blink) {
      if (player.fairyBuffTimer > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 112, 198, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(player.x + player.w / 2, player.y + player.h / 2, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      let astroImg = Spr.astroIdle;
      if (!player.onGround) {
        astroImg = Spr.astroJump;
      } else if (Math.abs(player.vx) > 20) {
        astroImg = Math.floor(player.animTimer) % 2 === 0 ? Spr.astroWalk1 : Spr.astroWalk2;
      }

      window.AstroSprites.drawFlipped(ctx, astroImg, player.x - 2, player.y - 2, player.facing < 0);

      // Space Pistol aimed toward cursor
      ctx.save();
      ctx.translate(Math.round(player.x + player.w / 2 + player.facing * 4), Math.round(player.y + 16));
      ctx.rotate(player.aimAngle);
      ctx.fillStyle = "#c7d2e8";
      ctx.fillRect(0, -3, 12, 5);
      ctx.fillStyle = player.fairyBuffTimer > 0 ? "#ff70c6" : "#4deeea";
      ctx.fillRect(8, -2, 6, 3);
      ctx.fillStyle = "#454c61";
      ctx.fillRect(1, 1, 4, 5);
      if (player.muzzleFlash > 0) {
        ctx.fillStyle = "#ffe259";
        ctx.fillRect(14, -4, 6, 7);
      }
      ctx.restore();
    }

    // Bullets
    for (const b of bullets) {
      ctx.fillStyle = b.empowered ? "#ff70c6" : "#4deeea";
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(Math.round(b.x + 3), Math.round(b.y + 3), 4, 4);
    }

    // Dragon Fireballs
    for (const f of enemyShots) {
      ctx.fillStyle = "#ff6b35";
      ctx.beginPath();
      ctx.arc(f.x + 5, f.y + 5, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe259";
      ctx.beginPath();
      ctx.arc(f.x + 5, f.y + 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shockwaves (Schnauzer Bark)
    for (const sw of shockwaves) {
      ctx.save();
      ctx.strokeStyle = `rgba(77, 238, 234, ${(sw.life / sw.maxLife).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Floating Popups
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    for (const pop of popups) {
      ctx.fillStyle = "#000";
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }

    ctx.restore();
  }

  function drawOverlayUI() {
    // Planet intro banner
    if (state.bannerTimer > 0 && level) {
      const alpha = Math.min(1, state.bannerTimer);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(13, 9, 29, 0.85)";
      ctx.fillRect(WIDTH / 2 - 210, 26, 420, 48);
      ctx.strokeStyle = "#e5b84b";
      ctx.lineWidth = 2;
      ctx.strokeRect(WIDTH / 2 - 210, 26, 420, 48);

      ctx.fillStyle = "#ffe259";
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText(level.name, WIDTH / 2, 46);

      ctx.fillStyle = "#4deeea";
      ctx.font = "11px monospace";
      ctx.fillText(level.subtitle, WIDTH / 2, 63);
      ctx.restore();
    }

    // Boss warning bar if boss active & visible
    const boss = enemies.find((e) => e.isBoss && e.alive && e.x - state.cameraX < WIDTH + 40);
    if (boss) {
      ctx.save();
      ctx.fillStyle = "rgba(20, 8, 30, 0.85)";
      ctx.fillRect(WIDTH / 2 - 140, HEIGHT - 28, 280, 18);
      ctx.fillStyle = "#e83b4e";
      ctx.fillRect(WIDTH / 2 - 136, HEIGHT - 24, Math.round(272 * (boss.hp / boss.maxHp)), 10);
      ctx.fillStyle = "#ffe259";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("REY DRAGÓN ANCESTRAL", WIDTH / 2, HEIGHT - 16);
      ctx.restore();
    }

    // Retro aiming reticle
    if (mouse.inside && state.mode === "PLAYING") {
      const mx = Math.round(mouse.x);
      const my = Math.round(mouse.y);
      ctx.save();
      ctx.strokeStyle = player && player.fairyBuffTimer > 0 ? "#ff70c6" : "#4deeea";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffe259";
      ctx.fillRect(mx - 1, my - 1, 2, 2);
      ctx.restore();
    }

    // Focus hint if browser pane lost keyboard focus during gameplay
    if (state.mode === "PLAYING" && !document.hasFocus()) {
      ctx.save();
      ctx.fillStyle = "rgba(13, 9, 29, 0.86)";
      ctx.fillRect(WIDTH / 2 - 175, HEIGHT - 34, 350, 22);
      ctx.strokeStyle = "#4deeea";
      ctx.lineWidth = 1;
      ctx.strokeRect(WIDTH / 2 - 175, HEIGHT - 34, 350, 22);
      ctx.fillStyle = "#ffe259";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText("HAZ CLIC EN EL JUEGO PARA ACTIVAR EL TECLADO", WIDTH / 2, HEIGHT - 20);
      ctx.restore();
    }
  }

  let lastTime = 0;
  function loop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.035, (ts - lastTime) / 1000);
    lastTime = ts;

    if (state.mode === "PLAYING") {
      updatePlayer(dt);
      if (state.mode === "PLAYING") {
        updateDog(dt);
        updateWorld(dt);
      }
    }

    if (level) {
      drawBackground();
      drawWorld();
      drawOverlayUI();
    }

    requestAnimationFrame(loop);
  }

  // Event Listeners
  function handleKeyDown(e) {
    const code = e.code || "";
    const key = e.key || "";

    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", " "].includes(code) ||
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)
    ) {
      e.preventDefault();
    }

    if (code) keys[code] = true;
    if (key) keys[key] = true;

    if (state.mode === "PLAYING") {
      if (
        code === "ArrowUp" || code === "KeyW" || code === "Space" ||
        key === "ArrowUp" || key === "w" || key === "W" || key === " "
      ) {
        player.jumpBuffer = 0.12;
      }
      if (code === "KeyB" || key === "b" || key === "B") {
        triggerDogBark(false);
      }
      if (code === "KeyP" || code === "Escape" || key === "p" || key === "P" || key === "Escape") {
        state.mode = "PAUSED";
        showOverlay(overlayPause);
      }
    } else if (state.mode === "PAUSED") {
      if (code === "KeyP" || code === "Escape" || key === "p" || key === "P" || key === "Escape") {
        state.mode = "PLAYING";
        showOverlay(null);
        canvas.focus({ preventScroll: true });
      }
    } else if ((code === "Enter" || code === "Space" || key === "Enter" || key === " ") && !e.repeat) {
      e.preventDefault();
      if (state.mode === "TITLE" || state.mode === "GAME_OVER" || state.mode === "VICTORY") {
        startNewGame();
      } else if (state.mode === "LEVEL_CLEAR") {
        loadLevel(state.levelIndex + 1);
        state.mode = "PLAYING";
        showOverlay(null);
        canvas.focus({ preventScroll: true });
      }
    }
  }

  function handleKeyUp(e) {
    if (e.code) keys[e.code] = false;
    if (e.key) keys[e.key] = false;
  }

  window.addEventListener("keydown", handleKeyDown, { passive: false });
  window.addEventListener("keyup", handleKeyUp);

  window.addEventListener("blur", () => {
    for (const k in keys) keys[k] = false;
    mouse.down = false;
  });

  function updateMouseCoords(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouse.x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    mouse.y = ((e.clientY - rect.top) / rect.height) * HEIGHT;
  }

  canvas.addEventListener("pointermove", (e) => {
    mouse.inside = true;
    updateMouseCoords(e);
  });

  canvas.addEventListener("pointerleave", () => {
    mouse.inside = false;
    mouse.down = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button === 0 || e.pointerType === "touch") {
      canvas.focus({ preventScroll: true });
      updateMouseCoords(e);
      mouse.inside = true;
      mouse.down = true;
      if (state.mode === "PLAYING") {
        fireSpacePistol();
      }
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (e.button === 0 || e.pointerType === "touch") {
      mouse.down = false;
    }
  });

  btnStart.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startNewGame();
  });
  btnPlayAgain.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startNewGame();
  });
  btnRestartPause.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startNewGame();
  });

  btnResume.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (state.mode === "PAUSED") {
      state.mode = "PLAYING";
      showOverlay(null);
      canvas.focus({ preventScroll: true });
    }
  });

  btnPause.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (state.mode === "PLAYING") {
      state.mode = "PAUSED";
      showOverlay(overlayPause);
    } else if (state.mode === "PAUSED") {
      state.mode = "PLAYING";
      showOverlay(null);
      canvas.focus({ preventScroll: true });
    }
  });

  btnNextLevel.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (state.mode === "LEVEL_CLEAR") {
      loadLevel(state.levelIndex + 1);
      state.mode = "PLAYING";
      showOverlay(null);
      canvas.focus({ preventScroll: true });
    }
  });

  btnMusic.addEventListener("click", (e) => {
    e.currentTarget.blur();
    const next = !window.AstroAudio.musicEnabled;
    window.AstroAudio.setMusic(next);
    btnMusic.textContent = next ? "🎵 MÚSICA: ON" : "🎵 MÚSICA: OFF";
    if (state.mode === "PLAYING") canvas.focus({ preventScroll: true });
  });

  btnSfx.addEventListener("click", (e) => {
    e.currentTarget.blur();
    const next = !window.AstroAudio.sfxEnabled;
    window.AstroAudio.setSfx(next);
    btnSfx.textContent = next ? "🔊 SFX: ON" : "🔊 SFX: OFF";
    if (state.mode === "PLAYING") canvas.focus({ preventScroll: true });
  });

  // Boot
  window.AstroSprites.init();
  loadLevel(0);
  requestAnimationFrame(loop);
})(window);
