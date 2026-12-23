(function () {
  "use strict";

  var SOUND_STORAGE_KEY = "gloomlings_ui_sound";
  var RESET_CONFIRM_MS = 3500;
  var FONT_TIMEOUT_MS = 2500;

  var stage = document.getElementById("gloomStage");
  var device = document.getElementById("gloomDevice");
  var canvas = document.getElementById("gloomCanvas");
  var button = document.getElementById("gloomButton");
  var einkFlash = document.getElementById("gloomEinkFlash");
  var sleepNote = document.getElementById("gloomSleepNote");
  var soundToggle = document.getElementById("gloomSoundToggle");
  var soundLabel = document.getElementById("gloomSoundLabel");
  var resetBtn = document.getElementById("gloomResetBtn");
  var resetLabel = document.getElementById("gloomResetLabel");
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

    // 1. Tactile click-jacket snap (bandpass noise transient)
    var noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime((isPress ? 4300 : 2850) * jitter, now);
    bp.Q.setValueAtTime(isPress ? 3.0 : 2.4, now);

    var snapGain = ctx.createGain();
    var snapPeak = isPress ? 0.16 : 0.075;
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(snapPeak, now + 0.0008);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + (isPress ? 0.012 : 0.009));

    noiseSrc.connect(bp);
    bp.connect(snapGain);
    snapGain.connect(ctx.destination);
    noiseSrc.start(now);
    noiseSrc.stop(now + 0.02);

    // 2. Crisp plastic click-bar ping (press only, subtle on release)
    var pingOsc = ctx.createOscillator();
    pingOsc.type = "triangle";
    pingOsc.frequency.setValueAtTime((isPress ? 2950 : 1900) * jitter, now);
    pingOsc.frequency.exponentialRampToValueAtTime((isPress ? 1150 : 900) * jitter, now + 0.007);

    var pingGain = ctx.createGain();
    pingGain.gain.setValueAtTime(0.0001, now);
    pingGain.gain.linearRampToValueAtTime(isPress ? 0.042 : 0.018, now + 0.0007);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);

    pingOsc.connect(pingGain);
    pingGain.connect(ctx.destination);
    pingOsc.start(now);
    pingOsc.stop(now + 0.012);

    // 3. Housing bottom-out / spring return thock
    var thockOsc = ctx.createOscillator();
    thockOsc.type = "sine";
    var thockDelay = isPress ? 0.003 : 0.001;
    thockOsc.frequency.setValueAtTime((isPress ? 310 : 220) * jitter, now + thockDelay);
    thockOsc.frequency.exponentialRampToValueAtTime(isPress ? 95 : 105, now + thockDelay + 0.018);

    var thockGain = ctx.createGain();
    thockGain.gain.setValueAtTime(0.0001, now + thockDelay);
    thockGain.gain.linearRampToValueAtTime(isPress ? 0.075 : 0.032, now + thockDelay + 0.0015);
    thockGain.gain.exponentialRampToValueAtTime(0.0001, now + thockDelay + 0.02);

    thockOsc.connect(thockGain);
    thockGain.connect(ctx.destination);
    thockOsc.start(now + thockDelay);
    thockOsc.stop(now + thockDelay + 0.024);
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
   * LED Glow, E-Ink Flash, and Sleep Visual Feedback
   * ---------------------------------------------------------------------- */
  var lastLedR = -1;
  var lastLedG = -1;
  var lastLedB = -1;
  var lastLedIntensity = -1;

  function applyLed(r, g, b, brightness) {
    var rr = Math.max(0, Math.min(255, Math.round(Number(r) || 0)));
    var gg = Math.max(0, Math.min(255, Math.round(Number(g) || 0)));
    var bb = Math.max(0, Math.min(255, Math.round(Number(b) || 0)));

    var rawB = Number(brightness);
    if (!isFinite(rawB) || rawB <= 0) {
      rawB = 0;
    }
    // Engine emits SK6812 FastLED brightness in 0..255
    var normB = Math.max(0, Math.min(1, rawB / 255));
    var perceptualB = normB > 0 ? Math.pow(normB, 0.72) : 0;

    var maxChannel = Math.max(rr, gg, bb);
    var intensity = maxChannel === 0 ? 0 : Math.min(1, perceptualB * (0.35 + 0.65 * (maxChannel / 255)));

    // Normalize RGB slightly so vivid hues glow brightly even when dimmed by channel scaling
    var displayR = rr;
    var displayG = gg;
    var displayB = bb;
    if (maxChannel > 0 && maxChannel < 220) {
      var boost = 220 / maxChannel;
      displayR = Math.min(255, Math.round(rr * boost));
      displayG = Math.min(255, Math.round(gg * boost));
      displayB = Math.min(255, Math.round(bb * boost));
    }

    var quantI = Math.round(intensity * 100) / 100;
    if (
      displayR === lastLedR &&
      displayG === lastLedG &&
      displayB === lastLedB &&
      quantI === lastLedIntensity
    ) {
      return;
    }
    lastLedR = displayR;
    lastLedG = displayG;
    lastLedB = displayB;
    lastLedIntensity = quantI;

    stage.style.setProperty("--led-r", String(displayR));
    stage.style.setProperty("--led-g", String(displayG));
    stage.style.setProperty("--led-b", String(displayB));
    stage.style.setProperty("--led-intensity", String(quantI));
    stage.classList.toggle("led-active", quantI > 0.01);
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function triggerEinkFlash() {
    if (!einkFlash || prefersReducedMotion()) return;
    einkFlash.classList.remove("is-flashing");
    void einkFlash.offsetWidth;
    einkFlash.classList.add("is-flashing");
  }

  function applySleepState(isSleeping) {
    var asleep = Boolean(isSleeping);
    device.classList.toggle("is-sleeping", asleep);
    if (sleepNote) {
      sleepNote.hidden = !asleep;
    }
    if (asleep) {
      applyLed(0, 0, 0, 0);
    }
  }

  /* -------------------------------------------------------------------------
   * Input Handling (Pointer Capture + Keyboard Space/Enter Press & Hold)
   * ---------------------------------------------------------------------- */
  var game = null;
  var pointerHeld = false;
  var activePointerId = null;
  var keyHeld = false;
  var combinedDown = false;

  function syncButtonState() {
    var nextDown = pointerHeld || keyHeld;
    if (nextDown === combinedDown) return;
    combinedDown = nextDown;

    button.classList.toggle("is-pressed", combinedDown);
    playMechanicalClick(combinedDown);

    if (game && typeof game.setButtonDown === "function") {
      game.setButtonDown(combinedDown);
    }
  }

  function releasePointer(e) {
    if (!pointerHeld) return;
    if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
      return;
    }
    if (activePointerId !== null && typeof button.releasePointerCapture === "function") {
      try {
        if (button.hasPointerCapture && button.hasPointerCapture(activePointerId)) {
          button.releasePointerCapture(activePointerId);
        }
      } catch (err) {
        // Ignore if capture was already released
      }
    }
    pointerHeld = false;
    activePointerId = null;
    syncButtonState();
  }

  function focusStageQuietly() {
    try {
      stage.focus({ preventScroll: true });
    } catch (err) {
      stage.focus();
    }
  }

  button.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    focusStageQuietly();

    if (activePointerId !== null && activePointerId !== e.pointerId) {
      return;
    }
    activePointerId = e.pointerId;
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

  button.addEventListener("pointerup", releasePointer);
  button.addEventListener("pointercancel", releasePointer);
  button.addEventListener("lostpointercapture", releasePointer);
  window.addEventListener("pointerup", releasePointer);
  window.addEventListener("pointercancel", releasePointer);

  // Prevent browser long-press context menu, selection, or accidental drag on the hardware
  function blockDefault(e) {
    e.preventDefault();
  }
  button.addEventListener("contextmenu", blockDefault);
  button.addEventListener("dragstart", blockDefault);
  device.addEventListener("contextmenu", blockDefault);

  // Clicking anywhere on the device body focuses the stage so Spacebar works immediately
  device.addEventListener("pointerdown", function (e) {
    if (e.target === button || button.contains(e.target)) return;
    focusStageQuietly();
  });

  function isLightboxOpen() {
    return Boolean(lightbox && lightbox.classList.contains("open"));
  }

  function canHandleGameKey() {
    if (isLightboxOpen()) return false;
    var active = document.activeElement;
    if (!active) return false;
    return active === stage || active === button || stage.contains(active);
  }

  window.addEventListener("keydown", function (e) {
    var isActionKey = e.code === "Space" || e.key === " " || e.key === "Enter";
    if (!isActionKey) return;
    if (!canHandleGameKey()) return;

    e.preventDefault();
    if (e.repeat) return;

    keyHeld = true;
    syncButtonState();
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
      activePointerId = null;
    }
    if (keyHeld) {
      keyHeld = false;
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
      if (game && typeof game.resetGame === "function") {
        game.resetGame();
      }
      applySleepState(false);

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
   * Font Preload & Game Boot
   * ---------------------------------------------------------------------- */
  function waitForFonts() {
    if (!document.fonts || typeof document.fonts.load !== "function") {
      return Promise.resolve(true);
    }

    var loads = Promise.all([
      document.fonts.load('18px "Simpletown"').catch(function () { return null; }),
      document.fonts.load('26px "Zentras"').catch(function () { return null; }),
      document.fonts.ready.catch(function () { return null; })
    ]).then(function () { return true; });

    var timeout = new Promise(function (resolve) {
      setTimeout(function () { resolve(false); }, FONT_TIMEOUT_MS);
    });

    return Promise.race([loads, timeout]).then(function (loadedBeforeTimeout) {
      if (!loadedBeforeTimeout) {
        loads.then(function () {
          if (game && typeof game.redraw === "function") {
            game.redraw();
          }
        });
      }
    });
  }

  function bootGame() {
    if (typeof window.GloomlingsGame !== "function") {
      return;
    }

    game = new window.GloomlingsGame({
      canvas: canvas,
      assets: window.GLOOMLINGS_ASSETS,
      einkFlashEnabled: !prefersReducedMotion(),
      onLedChange: applyLed,
      onSleepChange: applySleepState,
      onEinkFlash: triggerEinkFlash,
      onStateChange: function () {
        // Hook available for future telemetry or transitions
      }
    });

    if (typeof game.init === "function") {
      game.init();
    }
    if (typeof game.start === "function") {
      game.start();
    }
  }

  waitForFonts().then(bootGame);

  // Expose lightweight controller handle for debugging / verification
  window.gloomlingsDevice = {
    getGame: function () { return game; },
    getStateSnapshot: function () {
      return game && typeof game.getStateSnapshot === "function"
        ? game.getStateSnapshot()
        : null;
    },
    isSoundEnabled: function () { return soundEnabled; },
    setSoundEnabled: setSoundEnabled,
    resetGame: function () {
      releaseAllInputs();
      if (game && typeof game.resetGame === "function") {
        game.resetGame();
      }
    }
  };
})();
