(function () {
  "use strict";

  var SOUND_STORAGE_KEY = "boil_ui_sound";
  var RESET_CONFIRM_MS = 3500;
  var LCD_WIDTH = 320;
  var LCD_HEIGHT = 240;

  var stage = document.getElementById("boilStage");
  var device = document.getElementById("boilDevice");
  var canvas = document.getElementById("boilCanvas");
  var button = document.getElementById("boilButton");
  var btnUp = document.getElementById("boilBtnUp");
  var btnMenu = document.getElementById("boilBtnMenu");
  var btnDown = document.getElementById("boilBtnDown");
  var soundToggle = document.getElementById("boilSoundToggle");
  var soundLabel = document.getElementById("boilSoundLabel");
  var resetBtn = document.getElementById("boilResetBtn");
  var resetLabel = document.getElementById("boilResetLabel");
  var lightbox = document.getElementById("lightbox");

  if (!stage || !device || !canvas || !button) {
    return;
  }

  /* -------------------------------------------------------------------------
   * Blue-Switch Mechanical Click Audio Synthesizer (Web Audio API)
   * ---------------------------------------------------------------------- */
  var soundEnabled = true;
  try {
    var savedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (savedSound === "off") {
      soundEnabled = false;
    }
  } catch (err) {
    // Ignore storage errors in restricted contexts
  }

  var audioCtx = null;
  var noiseBuffer = null;

  function ensureAudioContext() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try {
        audioCtx = new Ctx();
      } catch (err) {
        return null;
      }
    }
    if (audioCtx.state === "suspended") {
      try {
        audioCtx.resume();
      } catch (err) {
        // Ignore resume rejection
      }
    }
    if (!noiseBuffer && audioCtx) {
      var length = Math.max(1, Math.floor(audioCtx.sampleRate * 0.045));
      noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      var data = noiseBuffer.getChannelData(0);
      for (var i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return audioCtx;
  }

  function playMechanicalClick(isPress) {
    if (!soundEnabled) return;
    var ctx = ensureAudioContext();
    if (!ctx || !noiseBuffer) return;

    var now = ctx.currentTime;
    var jitter = 0.96 + Math.random() * 0.08;

    // 1. Tactile blue-switch click-jacket snap (bandpass noise transient)
    var noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime((isPress ? 4400 : 2900) * jitter, now);
    bp.Q.setValueAtTime(isPress ? 3.1 : 2.4, now);

    var snapGain = ctx.createGain();
    var snapPeak = isPress ? 0.17 : 0.075;
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(snapPeak, now + 0.0008);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + (isPress ? 0.012 : 0.009));

    noiseSrc.connect(bp);
    bp.connect(snapGain);
    snapGain.connect(ctx.destination);
    noiseSrc.start(now);
    noiseSrc.stop(now + 0.02);

    // 2. Crisp click-bar ping
    var pingOsc = ctx.createOscillator();
    pingOsc.type = "triangle";
    pingOsc.frequency.setValueAtTime((isPress ? 3050 : 1920) * jitter, now);
    pingOsc.frequency.exponentialRampToValueAtTime((isPress ? 1180 : 920) * jitter, now + 0.007);

    var pingGain = ctx.createGain();
    pingGain.gain.setValueAtTime(0.0001, now);
    pingGain.gain.linearRampToValueAtTime(isPress ? 0.045 : 0.018, now + 0.0007);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);

    pingOsc.connect(pingGain);
    pingGain.connect(ctx.destination);
    pingOsc.start(now);
    pingOsc.stop(now + 0.012);

    // 3. Large keycap bottom-out / spring return thock
    var thockOsc = ctx.createOscillator();
    thockOsc.type = "sine";
    var thockDelay = isPress ? 0.003 : 0.001;
    thockOsc.frequency.setValueAtTime((isPress ? 275 : 205) * jitter, now + thockDelay);
    thockOsc.frequency.exponentialRampToValueAtTime(isPress ? 86 : 98, now + thockDelay + 0.019);

    var thockGain = ctx.createGain();
    thockGain.gain.setValueAtTime(0.0001, now + thockDelay);
    thockGain.gain.linearRampToValueAtTime(isPress ? 0.085 : 0.032, now + thockDelay + 0.0015);
    thockGain.gain.exponentialRampToValueAtTime(0.0001, now + thockDelay + 0.022);

    thockOsc.connect(thockGain);
    thockGain.connect(ctx.destination);
    thockOsc.start(now + thockDelay);
    thockOsc.stop(now + thockDelay + 0.026);
  }

  function playTouchTick() {
    if (!soundEnabled) return;
    var ctx = ensureAudioContext();
    if (!ctx) return;

    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.012);

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.018);
  }

  function updateSoundUI() {
    if (!soundToggle || !soundLabel) return;
    soundToggle.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
    soundLabel.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  }

  function setSoundEnabled(next) {
    soundEnabled = Boolean(next);
    updateSoundUI();
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, soundEnabled ? "on" : "off");
    } catch (err) {
      // Ignore storage errors
    }
    if (soundEnabled) {
      ensureAudioContext();
      playMechanicalClick(true);
    }
  }

  updateSoundUI();
  if (soundToggle) {
    soundToggle.addEventListener("click", function () {
      setSoundEnabled(!soundEnabled);
    });
  }

  /* -------------------------------------------------------------------------
   * Ambient LCD Backlight Glow synced to Ocean Boiling Level (1..5)
   * ---------------------------------------------------------------------- */
  var LEVEL_GLOW = {
    1: [46, 162, 224],
    2: [64, 174, 206],
    3: [188, 134, 84],
    4: [232, 108, 42],
    5: [224, 62, 34]
  };

  var pulseTimer = null;

  function applyLcdTint(bgLevel) {
    var rgb = LEVEL_GLOW[bgLevel] || LEVEL_GLOW[1];
    stage.style.setProperty("--lcd-r", String(rgb[0]));
    stage.style.setProperty("--lcd-g", String(rgb[1]));
    stage.style.setProperty("--lcd-b", String(rgb[2]));
  }

  function pulseAmbientGlow() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    stage.classList.add("is-pulsing");
    if (pulseTimer) clearTimeout(pulseTimer);
    pulseTimer = setTimeout(function () {
      stage.classList.remove("is-pulsing");
      pulseTimer = null;
    }, 110);
  }

  /* -------------------------------------------------------------------------
   * Physical Front Button Input (Mouse, Touch, Space/Enter — Click & Hold)
   * ---------------------------------------------------------------------- */
  var engine = null;
  var pointerHeld = false;
  var activeButtonPointerId = null;
  var keyHeld = false;
  var combinedDown = false;

  function focusStageQuietly() {
    try {
      stage.focus({ preventScroll: true });
    } catch (err) {
      stage.focus();
    }
  }

  function syncButtonState() {
    var nextDown = pointerHeld || keyHeld;
    if (nextDown === combinedDown) return;
    combinedDown = nextDown;

    button.classList.toggle("is-pressed", combinedDown);
    if (!combinedDown) {
      button.classList.remove("is-held");
    }

    playMechanicalClick(combinedDown);

    if (engine) {
      if (combinedDown && typeof engine.pressButton === "function") {
        engine.pressButton();
      } else if (!combinedDown && typeof engine.releaseButton === "function") {
        engine.releaseButton();
      }
    }
  }

  function releaseButtonPointer(e) {
    if (!pointerHeld) return;
    if (
      e &&
      activeButtonPointerId !== null &&
      e.pointerId !== undefined &&
      e.pointerId !== activeButtonPointerId
    ) {
      return;
    }
    if (activeButtonPointerId !== null && typeof button.releasePointerCapture === "function") {
      try {
        if (button.hasPointerCapture && button.hasPointerCapture(activeButtonPointerId)) {
          button.releasePointerCapture(activeButtonPointerId);
        }
      } catch (err) {
        // Ignore if capture was already released
      }
    }
    pointerHeld = false;
    activeButtonPointerId = null;
    syncButtonState();
  }

  button.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    focusStageQuietly();

    if (activeButtonPointerId !== null && activeButtonPointerId !== e.pointerId) {
      return;
    }
    activeButtonPointerId = e.pointerId;
    pointerHeld = true;

    if (typeof button.setPointerCapture === "function") {
      try {
        button.setPointerCapture(e.pointerId);
      } catch (err) {
        // Fallback smoothly if pointer capture is unavailable
      }
    }
    syncButtonState();
  });

  button.addEventListener("pointerup", releaseButtonPointer);
  button.addEventListener("pointercancel", releaseButtonPointer);
  button.addEventListener("lostpointercapture", releaseButtonPointer);
  window.addEventListener("pointerup", releaseButtonPointer);
  window.addEventListener("pointercancel", releaseButtonPointer);

  /* -------------------------------------------------------------------------
   * 320x240 Capacitive LCD Touchscreen Input (Tap & Drag Coordinate Mapping)
   * ---------------------------------------------------------------------- */
  var activeScreenPointerId = null;

  function mapCanvasCoords(e) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return { x: 0, y: 0 };
    }
    var nx = (e.clientX - rect.left) / rect.width;
    var ny = (e.clientY - rect.top) / rect.height;
    var x = Math.max(0, Math.min(LCD_WIDTH - 1, Math.floor(nx * LCD_WIDTH)));
    var y = Math.max(0, Math.min(LCD_HEIGHT - 1, Math.floor(ny * LCD_HEIGHT)));
    return { x: x, y: y };
  }

  function finishScreenTouch(e) {
    if (activeScreenPointerId === null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== activeScreenPointerId) {
      return;
    }
    var pt = e ? mapCanvasCoords(e) : { x: 0, y: 0 };
    if (typeof canvas.releasePointerCapture === "function") {
      try {
        if (canvas.hasPointerCapture && canvas.hasPointerCapture(activeScreenPointerId)) {
          canvas.releasePointerCapture(activeScreenPointerId);
        }
      } catch (err) {
        // Ignore if capture was already released
      }
    }
    activeScreenPointerId = null;
    if (engine && typeof engine.touchUp === "function") {
      engine.touchUp(pt.x, pt.y);
    }
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    focusStageQuietly();

    if (activeScreenPointerId !== null && activeScreenPointerId !== e.pointerId) {
      return;
    }
    activeScreenPointerId = e.pointerId;
    if (typeof canvas.setPointerCapture === "function") {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        // Fallback smoothly if pointer capture is unavailable
      }
    }

    var pt = mapCanvasCoords(e);
    playTouchTick();
    if (engine && typeof engine.touchDown === "function") {
      engine.touchDown(pt.x, pt.y);
    }
  });

  canvas.addEventListener("pointermove", function (e) {
    if (activeScreenPointerId === null || e.pointerId !== activeScreenPointerId) return;
    e.preventDefault();
    var pt = mapCanvasCoords(e);
    if (engine && typeof engine.touchMove === "function") {
      engine.touchMove(pt.x, pt.y);
    }
  });

  canvas.addEventListener("pointerup", finishScreenTouch);
  canvas.addEventListener("pointercancel", finishScreenTouch);
  canvas.addEventListener("lostpointercapture", finishScreenTouch);

  /* -------------------------------------------------------------------------
   * Debossed Capacitive Bezel Keys (M5 BtnA / BtnB / BtnC: Up / MENU / Down)
   * ---------------------------------------------------------------------- */
  function wireBezelKey(el, methodName) {
    if (!el) return;
    function trigger() {
      playTouchTick();
      if (engine && typeof engine[methodName] === "function") {
        engine[methodName]();
      }
    }
    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      focusStageQuietly();
      el.classList.add("is-pressed");
      trigger();
    });
    el.addEventListener("keydown", function (e) {
      if (e.code === "Space" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) {
          el.classList.add("is-pressed");
          trigger();
        }
      }
    });
    function unpress() {
      el.classList.remove("is-pressed");
    }
    el.addEventListener("keyup", unpress);
    el.addEventListener("pointerup", unpress);
    el.addEventListener("pointercancel", unpress);
    el.addEventListener("pointerleave", unpress);
    el.addEventListener("blur", unpress);
  }

  wireBezelKey(btnUp, "pressMenuUp");
  wireBezelKey(btnMenu, "pressMenuToggle");
  wireBezelKey(btnDown, "pressMenuDown");

  // Prevent browser long-press context menu, selection, or accidental drag on the hardware
  function blockDefault(e) {
    e.preventDefault();
  }
  button.addEventListener("contextmenu", blockDefault);
  button.addEventListener("dragstart", blockDefault);
  canvas.addEventListener("contextmenu", blockDefault);
  canvas.addEventListener("dragstart", blockDefault);
  device.addEventListener("contextmenu", blockDefault);

  // Clicking anywhere on the casing focuses the stage so keyboard controls work immediately
  device.addEventListener("pointerdown", function (e) {
    if (
      e.target === button || button.contains(e.target) ||
      e.target === canvas ||
      (btnUp && btnUp.contains(e.target)) ||
      (btnMenu && btnMenu.contains(e.target)) ||
      (btnDown && btnDown.contains(e.target))
    ) {
      return;
    }
    focusStageQuietly();
  });

  /* -------------------------------------------------------------------------
   * Keyboard Controls (Space/Enter for Main Button + ArrowUp/M/ArrowDown)
   * ---------------------------------------------------------------------- */
  function isLightboxOpen() {
    return Boolean(lightbox && lightbox.classList.contains("open"));
  }

  function isFormElement(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  function isBezelKey(el) {
    return Boolean(
      el && (el === btnUp || el === btnMenu || el === btnDown)
    );
  }

  function canHandleGameKey() {
    if (isLightboxOpen()) return false;
    var active = document.activeElement;
    if (!active || isFormElement(active)) return false;
    return active === stage || active === button || stage.contains(active);
  }

  window.addEventListener("keydown", function (e) {
    if (!canHandleGameKey()) return;

    var isActionKey = e.code === "Space" || e.key === " " || e.key === "Enter";
    if (isActionKey) {
      if (isBezelKey(document.activeElement)) return;
      e.preventDefault();
      if (e.repeat) return;
      keyHeld = true;
      syncButtonState();
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!e.repeat && engine && typeof engine.pressMenuUp === "function") {
        playTouchTick();
        engine.pressMenuUp();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!e.repeat && engine && typeof engine.pressMenuDown === "function") {
        playTouchTick();
        engine.pressMenuDown();
      }
      return;
    }

    if (e.key === "m" || e.key === "M" || e.key === "Escape") {
      var st = engine && typeof engine.getState === "function" ? engine.getState() : null;
      if (e.key === "Escape" && (!st || !st.menuOpen)) {
        return;
      }
      e.preventDefault();
      if (!e.repeat && engine && typeof engine.pressMenuToggle === "function") {
        playTouchTick();
        engine.pressMenuToggle();
      }
    }
  });

  window.addEventListener("keyup", function (e) {
    var isActionKey = e.code === "Space" || e.key === " " || e.key === "Enter";
    if (!isActionKey) return;
    if (!keyHeld) return;

    e.preventDefault();
    keyHeld = false;
    syncButtonState();
  });

  function releaseAllInputs() {
    if (pointerHeld) {
      pointerHeld = false;
      activeButtonPointerId = null;
    }
    if (keyHeld) {
      keyHeld = false;
    }
    if (activeScreenPointerId !== null) {
      finishScreenTouch(null);
    }
    syncButtonState();
  }

  window.addEventListener("blur", releaseAllInputs);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      releaseAllInputs();
    }
  });

  /* -------------------------------------------------------------------------
   * Safe Two-Click Reset Save Control
   * ---------------------------------------------------------------------- */
  var resetTimer = null;

  function clearResetConfirm() {
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    if (!resetBtn || !resetLabel) return;
    resetBtn.dataset.confirm = "0";
    resetBtn.classList.remove("is-confirming", "is-cleared");
    resetLabel.textContent = "Reset Save";
  }

  if (resetBtn && resetLabel) {
    resetBtn.addEventListener("click", function () {
      if (resetBtn.dataset.confirm !== "1") {
        resetBtn.dataset.confirm = "1";
        resetBtn.classList.remove("is-cleared");
        resetBtn.classList.add("is-confirming");
        resetLabel.textContent = "Confirm Reset?";
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(clearResetConfirm, RESET_CONFIRM_MS);
        return;
      }

      if (resetTimer) {
        clearTimeout(resetTimer);
        resetTimer = null;
      }

      releaseAllInputs();
      if (engine && typeof engine.resetSave === "function") {
        engine.resetSave();
      }
      applyLcdTint(1);

      resetBtn.dataset.confirm = "0";
      resetBtn.classList.remove("is-confirming");
      resetBtn.classList.add("is-cleared");
      resetLabel.textContent = "Save Cleared";
      resetTimer = setTimeout(clearResetConfirm, 1500);
    });

    document.addEventListener("pointerdown", function (e) {
      if (resetBtn.dataset.confirm === "1" && e.target !== resetBtn && !resetBtn.contains(e.target)) {
        clearResetConfirm();
      }
    });
  }

  /* -------------------------------------------------------------------------
   * Asset Readiness & Engine Boot
   * ---------------------------------------------------------------------- */
  function waitForAssets() {
    var assets = window.BoilAssets;
    if (!assets) {
      return Promise.resolve(null);
    }
    if (typeof assets.loadAll === "function") {
      return Promise.resolve(assets.loadAll());
    }
    if (typeof assets.load === "function") {
      return Promise.resolve(assets.load());
    }
    if (assets.ready && typeof assets.ready.then === "function") {
      return assets.ready;
    }
    return Promise.resolve(assets);
  }

  function bootGame() {
    if (typeof window.BoilEngine !== "function") {
      return;
    }

    var renderer =
      typeof window.BoilRenderer === "function"
        ? new window.BoilRenderer(canvas, window.BoilAssets, window.BoilFont)
        : null;

    engine = new window.BoilEngine(canvas, {
      assets: window.BoilAssets,
      font: window.BoilFont,
      renderer: renderer,
      storageKey: "boil_save_v1",
      callbacks: {
        onStateChange: function () {
          if (engine && typeof engine.getState === "function") {
            var st = engine.getState();
            if (st && st.background) {
              applyLcdTint(st.background);
            }
          }
        },
        onHoldStart: function () {
          if (combinedDown) {
            button.classList.add("is-held");
          }
        },
        onButtonUp: function () {
          button.classList.remove("is-held");
        },
        onClickBoil: function () {
          pulseAmbientGlow();
        },
        onPurchase: function () {
          pulseAmbientGlow();
        },
        onLevelUp: function (bgLevel) {
          applyLcdTint(bgLevel);
          pulseAmbientGlow();
        },
        onReset: function () {
          applyLcdTint(1);
        }
      }
    });

    if (typeof engine.start === "function") {
      engine.start();
    }

    if (typeof engine.getState === "function") {
      var initialState = engine.getState();
      if (initialState && initialState.background) {
        applyLcdTint(initialState.background);
      }
    }
  }

  waitForAssets().then(bootGame);

  // Expose lightweight controller handle for debugging / verification
  window.boilDevice = {
    getEngine: function () { return engine; },
    getState: function () {
      return engine && typeof engine.getState === "function" ? engine.getState() : null;
    },
    isSoundEnabled: function () { return soundEnabled; },
    setSoundEnabled: setSoundEnabled,
    resetSave: function () {
      releaseAllInputs();
      if (engine && typeof engine.resetSave === "function") {
        engine.resetSave();
      }
      applyLcdTint(1);
    }
  };
})();
