(function () {
  "use strict";

  var data = window.SITE_DATA;
  var cryptoGate = window.PHACK_CRYPTO;

  var profile = data.profile;
  var projects = data.projects;

  var activeProjectIdx = 0;

  var LOCK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="4" y="11" width="16" height="10" rx="2"></rect>' +
    '<path d="M8 11V7a4 4 0 0 1 8 0v4"></path>' +
    '</svg>';

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderProjectImg(project, eager) {
    var src = project.drawerHero || project.thumb;
    return (
      '<img src="' + escapeAttr(src) + '" alt="' + escapeAttr(project.title) + '"' +
      (eager ? '' : ' loading="lazy"') + '>'
    );
  }

  function renderThumbImg(project, eager) {
    return (
      '<img src="' + escapeAttr(project.thumb) + '" alt="' + escapeAttr(project.title) + '"' +
      (eager ? '' : ' loading="lazy"') + '>'
    );
  }

  // Populate profile email
  document.querySelectorAll("[data-email]").forEach(function (el) {
    el.textContent = profile.email;
  });

  // Email rubber stamp copy
  function wireCopy(btnId) {
    var btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener("click", function () {
      window.copyEmail(profile.email, function () {
        btn.classList.remove("stamped");
        void btn.offsetWidth;
        btn.classList.add("stamped");
        setTimeout(function () { btn.classList.remove("stamped"); }, 1200);
      });
    });
  }
  wireCopy("emailTop");
  wireCopy("emailBottom");

  if (window.SITE_NIGHT) {
    window.SITE_NIGHT.init(document.getElementById("nightToggle"));
  }

  // Scroll progress hairline
  var progressBar = document.getElementById("scrollProgress");
  window.addEventListener("scroll", function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = Math.min(100, Math.max(0, pct)) + "%";
  }, { passive: true });

  // Render Option 6 — 3-Column Museum Contact Sheet (Full Color)
  var plateIndex = document.getElementById("plateIndex");

  function renderIndex() {
    plateIndex.innerHTML = "";

    projects.forEach(function (project, idx) {
      var globalIdx = idx + 1;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "plate-card";
      btn.dataset.projectSlug = project.slug;

      var lockBadge = project.locked
        ? '<span class="plate-lock" title="Private archive">' + LOCK_SVG + '</span>'
        : '';

      btn.innerHTML =
        '<span class="sheet-top">' +
        '<span class="sheet-top-left">' +
        '<span class="plate-num">' + String(globalIdx).padStart(2, "0") + '</span>' +
        '<span class="sheet-studio">' + escapeAttr(project.studio) + '</span>' +
        '</span>' +
        '<span class="plate-year">' + escapeAttr(project.year) + '</span>' +
        '</span>' +
        '<span class="media-mat">' +
        '<span class="card-media">' + renderThumbImg(project, idx < 6) + '</span>' +
        '</span>' +
        '<span class="plate-title">' + escapeAttr(project.title) + lockBadge + '</span>';

      btn.addEventListener("click", function () {
        openDrawer(idx);
      });

      plateIndex.appendChild(btn);
      setTimeout(function () { btn.classList.add("visible"); }, idx * 28);
    });
  }

  // Case-study drawer
  var backdrop = document.getElementById("drawerBackdrop");
  var drawerMedia = document.getElementById("drawerMedia");
  var drawerTitle = document.getElementById("drawerTitle");
  var drawerStudio = document.getElementById("drawerStudio");
  var drawerCode = document.getElementById("drawerCode");
  var drawerSpecs = document.getElementById("drawerSpecs");
  var drawerSummary = document.getElementById("drawerSummary");
  var drawerDetails = document.getElementById("drawerDetails");
  var drawerList = document.getElementById("drawerList");
  var drawerHighlightsWrap = document.getElementById("drawerHighlightsWrap");
  var drawerAction = document.getElementById("drawerAction");

  function renderDrawerAction(project) {
    drawerAction.innerHTML = "";

    if (!project.locked) {
      var link = document.createElement("a");
      link.className = "drawer-open-page";
      link.href = project.url;
      link.textContent = project.fullPageLabel || "Open Full Page →";
      drawerAction.appendChild(link);
      return;
    }

    var box = document.createElement("div");
    box.className = "drawer-lock-box";
    var savedPass = cryptoGate ? cryptoGate.getSavedPassphrase(project.slug) : "";

    box.innerHTML =
      '<p class="drawer-lock-note">' + escapeAttr(project.privateNote || "This work is private. Enter the passphrase to unlock and open the full page.") + '</p>' +
      '<form class="drawer-lock-form" id="drawerLockForm">' +
      '<input type="password" class="drawer-lock-input" id="drawerLockInput" placeholder="Enter passphrase" autocomplete="off" required>' +
      '<button type="submit" class="drawer-lock-submit" id="drawerLockSubmit" aria-label="Unlock and open">→</button>' +
      '</form>' +
      '<p class="drawer-lock-status" id="drawerLockStatus" role="status" aria-live="polite"></p>' +
      (savedPass
        ? '<a class="drawer-open-page drawer-lock-unlocked" href="' + escapeAttr(project.url) + '">Open Full Page →</a>'
        : '');

    drawerAction.appendChild(box);

    var form = box.querySelector("#drawerLockForm");
    var input = box.querySelector("#drawerLockInput");
    var submitBtn = box.querySelector("#drawerLockSubmit");
    var status = box.querySelector("#drawerLockStatus");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var passphrase = input.value;
      if (!passphrase) return;

      if (!cryptoGate) {
        status.textContent = "Encryption module unavailable.";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "…";
      status.textContent = "";

      cryptoGate.verifyGate(project.slug, passphrase)
        .then(function () {
          cryptoGate.savePassphrase(project.slug, passphrase);
          status.textContent = "Unlocked — opening page…";
          window.location.href = project.url;
        })
        .catch(function (err) {
          submitBtn.disabled = false;
          submitBtn.textContent = "→";
          box.classList.remove("shake");
          void box.offsetWidth;
          box.classList.add("shake");
          if (err && err.message === "INSECURE_CONTEXT") {
            status.textContent = "Passphrase unlocking requires HTTPS or localhost.";
          } else if (err && err.message === "NO_PAYLOAD") {
            status.textContent = "No encrypted payload found for this project yet.";
          } else {
            status.textContent = "Incorrect passphrase — try again.";
          }
          input.select();
        });
    });
  }

  function openDrawer(listIdx) {
    activeProjectIdx = listIdx;
    var project = projects[listIdx];
    var globalIdx = listIdx + 1;

    drawerCode.textContent = "PLATE " + String(globalIdx).padStart(2, "0") + " — " + project.category.toUpperCase();
    drawerMedia.dataset.projectSlug = project.slug;
    drawerMedia.innerHTML = renderProjectImg(project, true);
    drawerStudio.textContent = project.studio + " • " + project.year;
    drawerTitle.textContent = project.title;
    drawerSpecs.innerHTML =
      '<div><span class="spec-label">Role</span><span class="spec-value">' + escapeAttr(project.role) + '</span></div>' +
      '<div><span class="spec-label">Platform</span><span class="spec-value">' + escapeAttr(project.platform) + '</span></div>' +
      '<div><span class="spec-label">Year</span><span class="spec-value">' + escapeAttr(project.year) + '</span></div>';
    drawerSummary.textContent = project.drawerSummary;
    drawerDetails.textContent = project.drawerDetails;

    if (project.highlights && project.highlights.length) {
      drawerHighlightsWrap.style.display = "";
      drawerList.innerHTML = project.highlights.map(function (h) { return "<li>" + escapeAttr(h) + "</li>"; }).join("");
    } else {
      drawerHighlightsWrap.style.display = "none";
      drawerList.innerHTML = "";
    }

    renderDrawerAction(project);

    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) closeDrawer();
  });
  document.getElementById("drawerPrev").addEventListener("click", function () {
    openDrawer((activeProjectIdx - 1 + projects.length) % projects.length);
  });
  document.getElementById("drawerNext").addEventListener("click", function () {
    openDrawer((activeProjectIdx + 1) % projects.length);
  });
  window.addEventListener("keydown", function (e) {
    if (!backdrop.classList.contains("open")) return;
    if (e.key === "Escape") closeDrawer();
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowLeft") openDrawer((activeProjectIdx - 1 + projects.length) % projects.length);
    if (e.key === "ArrowRight") openDrawer((activeProjectIdx + 1) % projects.length);
  });

  // Animated looping role titles (display -> strike through -> slide down -> next slides in)
  function initAboutRoleLoop() {
    var stage = document.getElementById("aboutRoleStage");
    var list = document.getElementById("aboutRoles");
    if (!stage || !list) return;

    var roles = Array.prototype.map.call(list.querySelectorAll("li"), function (li) {
      return li.textContent.trim();
    }).filter(Boolean);
    if (!roles.length) return;

    stage.classList.add("is-animated");

    var roleIdx = 0;
    var phase = "show"; // "show" | "struck"
    var paused = false;
    var timer = null;
    var currentSlot = null;

    function createSlot(text) {
      var slot = document.createElement("span");
      slot.className = "role-slot";
      slot.innerHTML = '<span class="role-word">' + escapeAttr(text) + '</span>';
      return slot;
    }

    currentSlot = createSlot(roles[roleIdx]);
    currentSlot.classList.add("is-in");
    stage.appendChild(currentSlot);

    function scheduleNext() {
      clearTimeout(timer);
      if (paused || document.hidden) return;
      var wait = phase === "show" ? 600 : 400;
      timer = setTimeout(advance, wait);
    }

    function advance() {
      clearTimeout(timer);
      if (phase === "show") {
        phase = "struck";
        if (currentSlot) currentSlot.classList.add("is-struck");
        scheduleNext();
        return;
      }

      // Slide outgoing crossed-out title down while next slides in from above
      phase = "show";
      roleIdx = (roleIdx + 1) % roles.length;
      var outgoing = currentSlot;
      var incoming = createSlot(roles[roleIdx]);
      stage.appendChild(incoming);
      void incoming.offsetWidth; // trigger transition from translateY(-105%)

      if (outgoing) {
        outgoing.classList.remove("is-in");
        outgoing.classList.add("is-out");
        setTimeout(function () {
          if (outgoing.parentNode === stage) stage.removeChild(outgoing);
        }, 520);
      }

      incoming.classList.add("is-in");
      currentSlot = incoming;
      scheduleNext();
    }

    stage.addEventListener("pointerenter", function () {
      paused = true;
      clearTimeout(timer);
    });
    stage.addEventListener("pointerleave", function () {
      paused = false;
      scheduleNext();
    });
    stage.addEventListener("click", function () {
      advance();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearTimeout(timer);
      } else {
        scheduleNext();
      }
    });

    scheduleNext();
  }

  // Hidden triple-click Easter egg on "Patrick Hackett"
  // Starry Night mode -> click anywhere for a comet
  // Daylight mode     -> click anywhere for a confetti burst
  function initPlayfulClickEgg() {
    var heroName = document.getElementById("heroName");
    var drawerEl = document.getElementById("drawer");
    if (!heroName) return;

    var eggUnlocked = false;
    var clickCount = 0;
    var lastClickTime = 0;

    var canvas = null;
    var ctx = null;
    var width = 0;
    var height = 0;
    var rafId = 0;
    var lastFrame = 0;

    var comets = [];
    var ufos = [];
    var sparks = [];
    var confetti = [];

    var COMET_PALETTES = [
      { core: "255, 250, 232", inner: "255, 218, 150", outer: "160, 198, 255", spark: ["255, 234, 186", "255, 210, 140"] }, // warm gold
      { core: "240, 250, 255", inner: "152, 214, 255", outer: "110, 156, 255", spark: ["196, 232, 255", "146, 200, 255"] }, // ice blue
      { core: "238, 255, 248", inner: "142, 238, 204", outer: "84, 186, 178", spark: ["184, 252, 224", "130, 222, 208"] },  // ionized mint
      { core: "255, 242, 240", inner: "255, 178, 166", outer: "212, 128, 168", spark: ["255, 204, 194", "240, 156, 184"] }, // soft coral-rose
      { core: "248, 242, 255", inner: "204, 176, 255", outer: "136, 142, 248", spark: ["222, 204, 255", "184, 168, 255"] }, // pale violet
      { core: "255, 255, 255", inner: "220, 228, 242", outer: "152, 168, 204", spark: ["240, 245, 255", "202, 214, 238"] }  // silver-white
    ];

    // Smart-random 1-in-40 UFO scheduler (shuffle-bag cycle + min spacing + active guard)
    var UFO_CYCLE = 40;
    var UFO_MIN_GAP = 14;
    var cometClickInCycle = 0;
    var ufoTriggeredThisCycle = false;
    var ufoSlot = 10 + Math.floor(Math.random() * (UFO_CYCLE - 10));
    var lastUfoSlot = -UFO_MIN_GAP;

    function advanceUfoCycle() {
      cometClickInCycle += 1;
      if (cometClickInCycle >= UFO_CYCLE) {
        if (ufoTriggeredThisCycle) {
          var prevGap = (UFO_CYCLE - 1) - lastUfoSlot;
          var minSlot = Math.max(0, UFO_MIN_GAP - prevGap);
          cometClickInCycle = 0;
          ufoTriggeredThisCycle = false;
          ufoSlot = minSlot + Math.floor(Math.random() * (UFO_CYCLE - minSlot));
        } else {
          // Deferred because a UFO was still active; trigger as soon as it clears
          cometClickInCycle = UFO_CYCLE - 1;
          ufoSlot = 0;
        }
      }
    }

    function shouldSpawnUfo() {
      if (!ufoTriggeredThisCycle && cometClickInCycle >= ufoSlot && ufos.length === 0) {
        ufoTriggeredThisCycle = true;
        lastUfoSlot = cometClickInCycle;
        advanceUfoCycle();
        return true;
      }
      advanceUfoCycle();
      return false;
    }

    var CONFETTI_COLORS = [
      "#d94226",
      "#e5a93c",
      "#2f6f8f",
      "#3d8b6e",
      "#181816",
      "#d46b8c"
    ];

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ensureCanvas() {
      if (canvas) return;
      canvas = document.createElement("canvas");
      canvas.className = "fx-canvas";
      canvas.id = "fxCanvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      ctx = canvas.getContext("2d");
      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);
    }

    function ensureLoop() {
      if (rafId) return;
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function spawnSpark(x, y, vx, vy, color, size, life) {
      sparks.push({
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        color: color,
        size: size,
        age: 0,
        life: life,
        phase: Math.random() * Math.PI * 2
      });
    }

    function spawnComet(x, y) {
      ensureCanvas();

      // Full 360° launch angle with subtle curved drift
      var angle = Math.random() * Math.PI * 2;
      var turnRate = (Math.random() - 0.5) * 0.34;
      var speed = 240 + Math.random() * 580; // 240..820 px/s
      var vx = Math.cos(angle) * speed;
      var vy = Math.sin(angle) * speed;

      // Size weighted slightly toward medium-small with occasional bright bolides
      var sizeRoll = Math.pow(Math.random(), 1.35);
      var headSize = 1.4 + sizeRoll * 3.4; // 1.4..4.8 px
      var life = 0.55 + Math.random() * 1.8; // 0.55..2.35 s
      var maxTrailPts = Math.round(14 + (life / 2.35) * 20); // 14..34 points
      var palette = COMET_PALETTES[Math.floor(Math.random() * COMET_PALETTES.length)];

      comets.push({
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        speed: speed,
        angle: angle,
        turnRate: turnRate,
        age: 0,
        life: life,
        headSize: headSize,
        palette: palette,
        trail: [{ x: x, y: y }],
        maxTrailPts: maxTrailPts,
        sparkTimer: 0
      });

      // Scale origin spark count with comet size (8..24)
      var sparkCount = Math.round(8 + sizeRoll * 16);
      for (var i = 0; i < sparkCount; i++) {
        var spAngle = Math.random() * Math.PI * 2;
        var sp = 28 + Math.random() * (95 + headSize * 18);
        var spColor = palette.spark[Math.random() < 0.65 ? 0 : 1];
        spawnSpark(
          x,
          y,
          Math.cos(spAngle) * sp + vx * 0.12,
          Math.sin(spAngle) * sp + vy * 0.12,
          spColor,
          0.7 + Math.random() * (0.9 + sizeRoll * 0.9),
          0.38 + Math.random() * 0.62
        );
      }

      ensureLoop();
    }

    function spawnUfo(x, y) {
      ensureCanvas();

      var dir = Math.random() < 0.5 ? 1 : -1;
      var cruiseSpeed = 240 + Math.random() * 110;
      var vyBase = (Math.random() - 0.5) * 90;
      var scale = 0.9 + Math.random() * 0.35;
      var warpAngle = (Math.random() - 0.5) * 0.28; // slight upward/downward zip

      ufos.push({
        x: x,
        y: y,
        dir: dir,
        vx: 0,
        vy: 0,
        cruiseSpeed: cruiseSpeed,
        vyBase: vyBase,
        scale: scale,
        bobPhase: Math.random() * Math.PI * 2,
        warpAngle: warpAngle,
        age: 0,
        life: 2.85,
        sparkTimer: 0
      });

      // Playful celebratory ring of mint/cyan stardust sparks on arrival
      var ringCount = 16;
      for (var i = 0; i < ringCount; i++) {
        var a = (i / ringCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        var sp = 68 + Math.random() * 44;
        spawnSpark(
          x,
          y,
          Math.cos(a) * sp,
          Math.sin(a) * sp,
          Math.random() < 0.6 ? "154, 240, 224" : "255, 228, 168",
          1.1 + Math.random() * 1.1,
          0.5 + Math.random() * 0.35
        );
      }

      ensureLoop();
    }

    function spawnConfetti(x, y) {
      ensureCanvas();

      var count = 30;
      for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 130 + Math.random() * 340;
        var kindRoll = Math.random();
        var kind = kindRoll < 0.48 ? "rect" : (kindRoll < 0.8 ? "ribbon" : "dot");
        var color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];

        confetti.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (110 + Math.random() * 120),
          gravity: 520 + Math.random() * 200,
          drag: 0.962 + Math.random() * 0.018,
          w: kind === "ribbon" ? (3 + Math.random() * 2) : (kind === "dot" ? (4.5 + Math.random() * 2.5) : (6 + Math.random() * 5)),
          h: kind === "ribbon" ? (11 + Math.random() * 6) : (kind === "dot" ? 0 : (4 + Math.random() * 3.5)),
          kind: kind,
          color: color,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 6 + Math.random() * 8,
          age: 0,
          life: 1.05 + Math.random() * 0.65
        });
      }

      ensureLoop();
    }

    function triggerAt(x, y) {
      if (document.body.classList.contains("night-mode")) {
        if (shouldSpawnUfo()) {
          spawnUfo(x, y);
        } else {
          spawnComet(x, y);
        }
      } else {
        spawnConfetti(x, y);
      }
    }

    function drawUfo(u, now) {
      var age = u.age;
      var s = u.scale;
      var popScale = age < 0.35
        ? (0.15 + 0.85 * (1 - Math.pow(1 - age / 0.35, 3)))
        : 1;
      var fade = age > 2.45 ? Math.max(0, 1 - (age - 2.45) / 0.4) : 1;
      var tilt = Math.max(-0.28, Math.min(0.28, (u.vy / 380) * 0.32 + u.dir * (age > 1.85 ? 0.12 : 0.04)));

      // Warp-out streak in Phase 3
      if (age > 1.85) {
        var warpT = Math.min(1, (age - 1.85) / 0.65);
        var speedMag = Math.hypot(u.vx, u.vy) || 1;
        var nx = u.vx / speedMag;
        var ny = u.vy / speedMag;
        var streakLen = 36 + warpT * 180;
        var sx = u.x - nx * streakLen;
        var sy = u.y - ny * streakLen;
        ctx.save();
        var wGrad = ctx.createLinearGradient(u.x, u.y, sx, sy);
        wGrad.addColorStop(0, "rgba(182, 248, 238, " + (0.72 * fade).toFixed(3) + ")");
        wGrad.addColorStop(0.5, "rgba(128, 218, 255, " + (0.3 * fade).toFixed(3) + ")");
        wGrad.addColorStop(1, "rgba(128, 218, 255, 0)");
        ctx.strokeStyle = wGrad;
        ctx.lineCap = "round";
        ctx.lineWidth = (9 - warpT * 3) * s;
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(u.x, u.y);
      ctx.rotate(tilt);
      ctx.scale(s * popScale, s * popScale);

      // Brief translucent cyan beam shimmer pulse during hover
      if (age < 0.72) {
        var beamPulse = Math.sin((age / 0.72) * Math.PI);
        var beamGrad = ctx.createLinearGradient(0, 4, 0, 38);
        beamGrad.addColorStop(0, "rgba(154, 240, 224, " + (0.36 * beamPulse).toFixed(3) + ")");
        beamGrad.addColorStop(1, "rgba(154, 240, 224, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(-7, 4);
        ctx.lineTo(7, 4);
        ctx.lineTo(18, 38);
        ctx.lineTo(-18, 38);
        ctx.closePath();
        ctx.fill();
      }

      // Faint engine / tractor glow ellipse beneath saucer
      var engineGrad = ctx.createRadialGradient(0, 5, 1, 0, 6, 16);
      engineGrad.addColorStop(0, "rgba(154, 240, 224, 0.5)");
      engineGrad.addColorStop(1, "rgba(154, 240, 224, 0)");
      ctx.fillStyle = engineGrad;
      ctx.beginPath();
      ctx.ellipse(0, 6, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Translucent cyan glass dome
      var domeGrad = ctx.createRadialGradient(-3, -9, 1, 0, -4, 13);
      domeGrad.addColorStop(0, "rgba(220, 255, 248, 0.92)");
      domeGrad.addColorStop(0.55, "rgba(154, 240, 224, 0.72)");
      domeGrad.addColorStop(1, "rgba(74, 168, 176, 0.65)");
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.ellipse(0, -3.5, 10.5, 8.2, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();

      // Crisp specular arc on dome
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(-1.8, -4.5, 6.2, Math.PI * 1.12, Math.PI * 1.52);
      ctx.stroke();

      // Brushed metallic elliptical hull
      var hullGrad = ctx.createLinearGradient(0, -5, 0, 6);
      hullGrad.addColorStop(0, "#cfd8e8");
      hullGrad.addColorStop(0.52, "#9ca8bf");
      hullGrad.addColorStop(1, "#7d8aa3");
      ctx.fillStyle = hullGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fine rim highlight
      ctx.strokeStyle = "rgba(244, 248, 255, 0.65)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, -0.4, 20.5, 5.4, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();

      // 5 chasing rim lights across equator
      var lightColors = ["255, 216, 128", "154, 240, 224", "255, 152, 138", "148, 204, 255", "255, 216, 128"];
      for (var l = 0; l < 5; l++) {
        var lx = -13 + l * 6.5;
        var ly = 2.6 - Math.abs(l - 2) * 0.45;
        var pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.011 - l * 1.15));
        ctx.fillStyle = "rgba(" + lightColors[l] + ", " + pulse.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(lx, ly, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function tick(now) {
      var dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;

      ctx.clearRect(0, 0, width, height);

      // Update & draw comets
      for (var i = comets.length - 1; i >= 0; i--) {
        var c = comets[i];
        c.age += dt;
        c.angle += c.turnRate * dt;
        c.vx = Math.cos(c.angle) * c.speed;
        c.vy = Math.sin(c.angle) * c.speed;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.sparkTimer += dt;

        c.trail.push({ x: c.x, y: c.y });
        if (c.trail.length > c.maxTrailPts) {
          c.trail.shift();
        }

        var progress = c.age / c.life;
        if (
          progress >= 1 ||
          c.x < -340 || c.x > width + 340 ||
          c.y < -340 || c.y > height + 340
        ) {
          comets.splice(i, 1);
          continue;
        }

        // Occasional trailing stardust ember
        if (c.sparkTimer >= 0.045) {
          c.sparkTimer = 0;
          var tColor = c.palette.spark[Math.random() < 0.6 ? 0 : 1];
          spawnSpark(
            c.x + (Math.random() - 0.5) * 3,
            c.y + (Math.random() - 0.5) * 3,
            -c.vx * 0.04 + (Math.random() - 0.5) * 28,
            -c.vy * 0.04 + (Math.random() - 0.5) * 28,
            tColor,
            0.7 + Math.random() * (0.4 + c.headSize * 0.2),
            0.35 + Math.random() * 0.35
          );
        }

        var alpha = progress < 0.1
          ? (progress / 0.1)
          : (1 - Math.pow((progress - 0.1) / 0.9, 1.45));

        ctx.save();
        ctx.lineCap = "round";

        // Tapered curved trail drawn from oldest to newest
        var tLen = c.trail.length;
        for (var j = 1; j < tLen; j++) {
          var p0 = c.trail[j - 1];
          var p1 = c.trail[j];
          var frac = j / (tLen - 1 || 1);
          var segAlpha = alpha * Math.pow(frac, 1.7) * 0.92;
          var rgb = frac > 0.72
            ? c.palette.core
            : (frac > 0.36 ? c.palette.inner : c.palette.outer);
          ctx.strokeStyle = "rgba(" + rgb + ", " + segAlpha.toFixed(3) + ")";
          ctx.lineWidth = Math.max(0.4, c.headSize * 1.25 * frac);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        // Soft luminous halo
        var halo = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.headSize * 5.2);
        halo.addColorStop(0, "rgba(" + c.palette.core + ", " + (alpha * 0.85).toFixed(3) + ")");
        halo.addColorStop(0.35, "rgba(" + c.palette.inner + ", " + (alpha * 0.36).toFixed(3) + ")");
        halo.addColorStop(1, "rgba(" + c.palette.outer + ", 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.headSize * 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Bright core dot
        ctx.fillStyle = "rgba(" + c.palette.core + ", " + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.headSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw UFOs (3-phase flight: hover -> banking cruise -> warp-out zip)
      for (var uIdx = ufos.length - 1; uIdx >= 0; uIdx--) {
        var u = ufos[uIdx];
        u.age += dt;
        u.sparkTimer += dt;

        if (u.age < 0.55) {
          // Phase 1: pop-in & gentle wobble hover
          u.vx = u.dir * 16;
          u.vy = Math.cos(u.age * 7 + u.bobPhase) * 28;
        } else if (u.age < 1.85) {
          // Phase 2: playful weaving banking cruise
          var cruiseT = Math.min(1, (u.age - 0.55) / 0.45);
          var ease = 1 - Math.pow(1 - cruiseT, 2);
          u.vx = u.dir * (16 + ease * (u.cruiseSpeed - 16));
          u.vy = u.vyBase * ease + Math.sin(u.age * 4.4 + u.bobPhase) * 72;
        } else {
          // Phase 3: warp-out zip off-screen
          var warpT = Math.min(1, (u.age - 1.85) / 0.75);
          var zipSpeed = u.cruiseSpeed + Math.pow(warpT, 2.2) * 1120;
          u.vx = u.dir * Math.cos(u.warpAngle) * zipSpeed;
          u.vy = Math.sin(u.warpAngle) * zipSpeed + u.vyBase * (1 - warpT);
        }

        u.x += u.vx * dt;
        u.y += u.vy * dt;

        if (u.sparkTimer >= 0.09) {
          u.sparkTimer = 0;
          spawnSpark(
            u.x - u.dir * 10 * u.scale + (Math.random() - 0.5) * 6,
            u.y + 4 * u.scale + (Math.random() - 0.5) * 4,
            -u.vx * 0.08 + (Math.random() - 0.5) * 22,
            (Math.random() - 0.5) * 24,
            Math.random() < 0.65 ? "154, 240, 224" : "255, 226, 152",
            0.9 + Math.random() * 1.1,
            0.4 + Math.random() * 0.35
          );
        }

        if (
          u.age >= u.life ||
          u.x < -140 || u.x > width + 140 ||
          u.y < -140 || u.y > height + 140
        ) {
          ufos.splice(uIdx, 1);
          continue;
        }

        drawUfo(u, now);
      }

      // Update & draw stardust sparks
      for (var s = sparks.length - 1; s >= 0; s--) {
        var sp = sparks[s];
        sp.age += dt;
        if (sp.age >= sp.life) {
          sparks.splice(s, 1);
          continue;
        }
        var dragFactor = Math.pow(0.28, dt);
        sp.vx *= dragFactor;
        sp.vy *= dragFactor;
        sp.vy += 26 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        var sProg = sp.age / sp.life;
        var twinkle = 0.65 + 0.35 * Math.sin(now * 0.025 + sp.phase);
        var sAlpha = (1 - sProg) * twinkle;
        ctx.fillStyle = "rgba(" + sp.color + ", " + sAlpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (1 - sProg * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw confetti
      for (var k = confetti.length - 1; k >= 0; k--) {
        var p = confetti[k];
        p.age += dt;
        if (p.age >= p.life || p.y > height + 40) {
          confetti.splice(k, 1);
          continue;
        }
        var damp = Math.pow(p.drag, dt * 60);
        p.vx *= damp;
        p.vy *= damp;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        var pProg = p.age / p.life;
        var pAlpha = pProg > 0.65 ? Math.max(0, 1 - (pProg - 0.65) / 0.35) : 1;

        ctx.save();
        ctx.globalAlpha = pAlpha;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === "dot") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          var scaleX = Math.max(0.22, Math.abs(Math.cos(p.tilt)));
          ctx.scale(scaleX, 1);
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        }
        ctx.restore();
      }

      if (comets.length || ufos.length || sparks.length || confetti.length) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    heroName.addEventListener("click", function (e) {
      var now = performance.now();
      if (now - lastClickTime < 650) {
        clickCount += 1;
      } else {
        clickCount = 1;
      }
      lastClickTime = now;

      if (clickCount >= 3) {
        clickCount = 0;
        lastClickTime = 0;
        eggUnlocked = !eggUnlocked;
        if (eggUnlocked) {
          triggerAt(e.clientX, e.clientY);
        }
      }
    });

    document.addEventListener("pointerdown", function (e) {
      if (!eggUnlocked) return;
      if (e.button && e.button !== 0) return;
      if (heroName.contains(e.target)) return;
      if (backdrop.classList.contains("open") && drawerEl && drawerEl.contains(e.target)) return;
      triggerAt(e.clientX, e.clientY);
    });
  }

  initAboutRoleLoop();
  initPlayfulClickEgg();
  renderIndex();
})();
