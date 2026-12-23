// Gloomlings Game Engine
// Faithful 1-to-1 port of Gloomlings.ino, Game.h, Game.cpp, Enemy.h, and EnemyCatalog.h.
// Classic browser IIFE exposing window.GloomlingsGame.
(function (global) {
  'use strict';

  // --- Enums (exact values from Game.h) ---

  var GameState = Object.freeze({
    Title: 0,
    Mist: 1,
    Reveal: 2,
    Intro: 3,
    PathSelect: 4,
    Battle: 5,
    BattleResults: 6,
    Defeat: 7,
    Revive: 8,
    Treasure: 9,
    PreBattle: 10,
    End: 11,
    GameStats: 12
  });

  var STATE_NAMES = [
    'Title',
    'Mist',
    'Reveal',
    'Intro',
    'PathSelect',
    'Battle',
    'BattleResults',
    'Defeat',
    'Revive',
    'Treasure',
    'PreBattle',
    'End',
    'GameStats'
  ];

  var DrawMode = Object.freeze({
    None: 0,
    Game: 1,
    Title: 2,
    Mist: 3,
    Intro: 4,
    PathSelect: 5,
    Battle: 6,
    BattleResults: 7,
    Defeat: 8,
    Revive: 9,
    Treasure: 10,
    PreBattle: 11,
    GameStats: 12
  });

  var PathType = Object.freeze({
    Standard: 0,
    Hard: 1
  });

  var TreasureType = Object.freeze({
    Attack: 0,
    Finisher: 1,
    Multiplier: 2,
    MultiplierDuration: 3,
    DoubleTapBonus: 4,
    TripleTapBonus: 5,
    Heart: 6,
    Bomb: 7,
    Crystal: 8,
    Ring: 9
  });

  // --- Preference keys (exact keys from Game.h) ---

  var PREF_KEY = Object.freeze({
    STATE: 'state',
    STATE_STEP: 'step',
    CLICK_COUNT: 'clicks',
    CLICK_COUNT_MULT: 'cksMult',
    CURRENT_ENEMY_INDEX: 'enemy',
    PLAYER_DAY: 'day',
    PLAYER_ATTACK: 'atk',
    PLAYER_FINISHER: 'finatk',
    PLAYER_MULTIPLIER: 'mult',
    PLAYER_MULTIPLIER_DURATION: 'multdur',
    PLAYER_DOUBLE_TAP_BONUS: 'dbltap',
    PLAYER_TRIPLE_TAP_BONUS: 'trptap',
    PLAYER_HEARTS: 'hearts',
    SELECTION_ARROW_INDEX: 'arrow',
    PATH_OPTION_0: 'path0',
    PATH_OPTION_1: 'path1',
    PATH_OPTION_2: 'path2',
    PATH_IMAGES_0: 'pathImg0',
    PATH_IMAGES_1: 'pathImg1',
    PATH_IMAGES_2: 'pathImg2',
    TREASURE_OPTION_0: 'treas0',
    TREASURE_OPTION_1: 'treas1',
    TREASURE_OPTION_2: 'treas2',
    BATTLE_TOTAL: 'btlTot',
    HAD_HARD_PATH: 'hadHard',
    IS_HARD_PATH: 'isHard',
    TOTAL_GAME_ATTACK: 'totAtk',
    PLAYER_BOMB: 'bomb',
    PLAYER_CRYSTAL: 'crystal',
    PLAYER_RING: 'ring',
    BOMBS_USED: 'bmbUsed',
    REVIVES_USED: 'revUsed',
    // Browser-reload fidelity extras for BattleResults breakdown
    DOUBLE_TAP_COUNT: 'dblCnt',
    TRIPLE_TAP_COUNT: 'trpCnt'
  });

  var LED_HOLD_DURATION = 150;
  var LED_TAP_ANIM_DURATION = 100;
  var LED_WIN_ANIM_DURATION = 100;

  var WIN_WARM_COLORS = [
    0x00ffe100, // yellow
    0x00ff6f00, // orange
    0x00ff0000, // red
    0x00ff00a8, // bright magenta/purple
    0x00ff5e5b, // reddish orange
    0x00ffb300, // gold
    0x00ff3c8e  // purple-pink
  ];

  // Arduino random(min, max) -> integer in [min, max - 1]
  function randomInt(min, max) {
    if (max <= min) {
      return min;
    }
    return min + Math.floor(Math.random() * (max - min));
  }

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  // --- ESP32 Preferences backed by localStorage (with safe in-memory fallback) ---

  function PrefsStore(prefix) {
    this.prefix = prefix || 'gloomlings_v1_';
    this._memory = Object.create(null);
    this._storage = null;
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage !== null) {
        var testKey = this.prefix + '__test__';
        global.localStorage.setItem(testKey, '1');
        global.localStorage.removeItem(testKey);
        this._storage = global.localStorage;
      }
    } catch (e) {
      this._storage = null;
    }
  }

  PrefsStore.prototype._fullKey = function (key) {
    return this.prefix + key;
  };

  PrefsStore.prototype.isKey = function (key) {
    var full = this._fullKey(key);
    if (this._storage) {
      try {
        return this._storage.getItem(full) !== null;
      } catch (e) {
        // Fallback to memory below.
      }
    }
    return Object.prototype.hasOwnProperty.call(this._memory, full);
  };

  PrefsStore.prototype.getInt = function (key, defaultVal) {
    var def = (defaultVal !== undefined) ? defaultVal : 0;
    var full = this._fullKey(key);
    var raw = null;
    if (this._storage) {
      try {
        raw = this._storage.getItem(full);
      } catch (e) {
        raw = null;
      }
    } else if (Object.prototype.hasOwnProperty.call(this._memory, full)) {
      raw = this._memory[full];
    }
    if (raw === null || raw === undefined) {
      return def;
    }
    var parsed = parseInt(raw, 10);
    return isNaN(parsed) ? def : parsed;
  };

  PrefsStore.prototype.putInt = function (key, value) {
    var full = this._fullKey(key);
    var str = String(value | 0);
    this._memory[full] = str;
    if (this._storage) {
      try {
        this._storage.setItem(full, str);
      } catch (e) {
        // Ignore quota/privacy errors.
      }
    }
  };

  PrefsStore.prototype.getBool = function (key, defaultVal) {
    var def = Boolean(defaultVal);
    var full = this._fullKey(key);
    var raw = null;
    if (this._storage) {
      try {
        raw = this._storage.getItem(full);
      } catch (e) {
        raw = null;
      }
    } else if (Object.prototype.hasOwnProperty.call(this._memory, full)) {
      raw = this._memory[full];
    }
    if (raw === null || raw === undefined) {
      return def;
    }
    return raw === '1' || raw === 'true';
  };

  PrefsStore.prototype.putBool = function (key, value) {
    var full = this._fullKey(key);
    var str = value ? '1' : '0';
    this._memory[full] = str;
    if (this._storage) {
      try {
        this._storage.setItem(full, str);
      } catch (e) {
        // Ignore storage errors.
      }
    }
  };

  PrefsStore.prototype.clear = function () {
    this._memory = Object.create(null);
    if (this._storage) {
      try {
        var toRemove = [];
        for (var i = 0; i < this._storage.length; i++) {
          var k = this._storage.key(i);
          if (k && k.indexOf(this.prefix) === 0) {
            toRemove.push(k);
          }
        }
        for (var j = 0; j < toRemove.length; j++) {
          this._storage.removeItem(toRemove[j]);
        }
      } catch (e) {
        // Ignore storage errors.
      }
    }
  };

  // --- EnemyCatalog port (exact port of EnemyCatalog.h) ---

  function EnemyCatalog(enemies) {
    this.enemies = enemies || [];
  }

  EnemyCatalog.prototype.getEnemyFromDay = function (day, totalDays, hard) {
    var count = this.enemies.length;
    if (count === 0) {
      return 0;
    }
    if (day === totalDays) {
      return count - 1;
    }

    var targetLevel = day - 1;
    var minIndex = count;
    var maxIndex = 0;

    if (!hard) {
      for (var i = 0; i < count; i++) {
        var level = this.enemies[i].level;
        if (level === targetLevel) {
          if (i < minIndex) minIndex = i;
          if (i > maxIndex) maxIndex = i;
        }
      }
    } else {
      for (var j = 0; j < count; j++) {
        var hLevel = this.enemies[j].level;
        if (hLevel === targetLevel + 1) {
          if (j < minIndex) minIndex = j;
          if (j > maxIndex) maxIndex = j;
        }
      }
    }

    if (minIndex > maxIndex) {
      return 0;
    }
    return randomInt(minIndex, maxIndex + 1);
  };

  EnemyCatalog.prototype.getEnemy = function (index) {
    if (index >= 0 && index < this.enemies.length) {
      return this.enemies[index];
    }
    return this.enemies[0] || { index: 0, type: 0, name1: '', name2: '', level: 0, attack: 100 };
  };

  EnemyCatalog.prototype.getAttackReward = function (index) {
    return this.getEnemy(index).level + 1;
  };

  // --- Main Game Class ---

  function GloomlingsGame(options) {
    var opts = options || {};
    this.assets = opts.assets || global.GLOOMLINGS_ASSETS;
    if (!this.assets) {
      throw new Error('GloomlingsGame requires window.GLOOMLINGS_ASSETS (load assets_data.js first).');
    }
    this.IMG = this.assets.IMG_TYPE;
    this.enemyCatalog = new EnemyCatalog(this.assets.ENEMIES);

    if (opts.renderer) {
      this.renderer = opts.renderer;
    } else {
      if (!global.GloomlingsRenderer) {
        throw new Error('GloomlingsGame requires window.GloomlingsRenderer (load renderer.js first).');
      }
      this.renderer = new global.GloomlingsRenderer(opts.canvas || null, this.assets, {
        einkFlashEnabled: opts.einkFlashEnabled !== undefined ? opts.einkFlashEnabled : true,
        onEinkFlash: opts.onEinkFlash || null,
        fgColor: opts.fgColor,
        bgColor: opts.bgColor
      });
    }

    this.onLedChange = (typeof opts.onLedChange === 'function') ? opts.onLedChange : null;
    this.onSleepChange = (typeof opts.onSleepChange === 'function') ? opts.onSleepChange : null;
    this.onStateChange = (typeof opts.onStateChange === 'function') ? opts.onStateChange : null;

    this.Prefs = new PrefsStore(opts.storagePrefix || 'gloomlings_v1_');

    // Exact fields from Game::Game() in Game.cpp
    this.State = GameState.Title;
    this.StateStep = 0;

    this.JustWokeUp = false;
    this.EatInput = false;

    this.SleepyWaitDuration = 120000;
    this.SleepyTimer = this.SleepyWaitDuration;

    this.ButtonPressed = false;
    this.ButtonLongPressed = false;
    this.LongPressDuration = 2000;
    this.ButtonPressDuration = 0;
    this.PrevMs = 0;

    this.LedBrightness = 0;
    this.LedColorR = 0;
    this.LedColorG = 0;
    this.LedColorB = 0;
    this.LedDoubleTapAnimActive = false;
    this.LedTripleTapAnimActive = false;
    this.LedAnimTime = 0;
    this.LedHoldTime = 0;
    this.LedWinAnimColorIndex = 0;
    this.LedWinAnimTime = 0;

    this.IntroStepAmount = 20;

    this.CurrentEnemyIndex = 0;
    this.ClickCount = 0;
    this.ClickCountMult = 0;
    this.DoubleTapCount = 0;
    this.TripleTapCount = 0;

    this.MultipleTapRepeatWindow = 250;
    this.LastMultipleTapMs = 0;
    this.MultipleTapCount = 0;

    this.BattleTotal = 0;
    this.BattleMultiplierTimeLeft = 0;
    this.BattleStarted = false;
    this.IsHardPath = false;
    this.TotalGameAttack = 0;

    this.PathOptions = [PathType.Standard, PathType.Standard, PathType.Standard];
    this.PathImages = [this.IMG.Img_G_Deadtree, this.IMG.Img_G_Tree, this.IMG.Img_G_Gate];
    this.TreasureOptions = [TreasureType.Heart, TreasureType.Heart, TreasureType.Heart];
    this.HadHardPath = true;

    this.PlayerDay = 1;
    this.PlayerAttack = 0;
    this.PlayerFinisher = 0;
    this.PlayerMultiplier = 0;
    this.PlayerMultiplierDuration = 0;
    this.PlayerDoubleTap = 0;
    this.PlayerTripleTap = 0;
    this.PlayerHearts = 1;
    this.PlayerBomb = 0;
    this.PlayerCrystal = 0;
    this.PlayerRing = 0;
    this.PlayerBombsUsed = 0;
    this.PlayerRevivesUsed = 0;

    this.RefreshDrawMode = DrawMode.None;

    this.TotalDays = 20;
    this.SelectionArrowIndex = 0;

    this.DEBUG_ALWAYS_WIN = false;
    this.DEBUG_FAKE_TAPS = false;

    // Browser runtime state
    this._rawButtonDown = false;
    this._waitForReleaseAfterStateChange = false;
    this._isAsleep = false;
    this._running = false;
    this._rafId = null;
    this._intervalId = null;
    this._clockMs = 0;
    this._lastWallMs = 0;
    this._accumMs = 0;
    this._lastEmittedLed = [-1, -1, -1, -1];
    this._initialized = false;

    this.ResetForNewGame();
  }

  GloomlingsGame.GameState = GameState;
  GloomlingsGame.DrawMode = DrawMode;
  GloomlingsGame.PathType = PathType;
  GloomlingsGame.TreasureType = TreasureType;

  // --- Public Lifecycle & Control API ---

  GloomlingsGame.prototype.init = function () {
    this._clockMs = 0;
    this.PrevMs = 0;
    this.SleepyTimer = this.SleepyWaitDuration;
    this._isAsleep = false;
    this.JustWokeUp = false;
    this.EatInput = false;
    this.LastMultipleTapMs = 0;
    this.MultipleTapCount = 0;

    var firstRun = !this.Prefs.isKey(PREF_KEY.STATE);
    if (firstRun) {
      this.ResetForNewGame();
      this.ResetAllPrefs();
      this.ChangeState(GameState.Title, true);
      // Fresh boot on Title should accept immediate clicks without eating first input.
      this.EatInput = false;
      this.Draw();
    } else {
      this.State = this.Prefs.getInt(PREF_KEY.STATE, GameState.Title);
      if (this.State < GameState.Title || this.State > GameState.GameStats) {
        this.State = GameState.Title;
      }
      this.StateStep = this.Prefs.getInt(PREF_KEY.STATE_STEP, 0);
      this.ClickCount = this.Prefs.getInt(PREF_KEY.CLICK_COUNT, 0);
      this.ClickCountMult = this.Prefs.getInt(PREF_KEY.CLICK_COUNT_MULT, 0);
      this.DoubleTapCount = this.Prefs.getInt(PREF_KEY.DOUBLE_TAP_COUNT, 0);
      this.TripleTapCount = this.Prefs.getInt(PREF_KEY.TRIPLE_TAP_COUNT, 0);
      this.CurrentEnemyIndex = this.Prefs.getInt(PREF_KEY.CURRENT_ENEMY_INDEX, 0);
      this.PlayerDay = this.Prefs.getInt(PREF_KEY.PLAYER_DAY, 1);
      this.PlayerAttack = this.Prefs.getInt(PREF_KEY.PLAYER_ATTACK, 0);
      this.PlayerFinisher = this.Prefs.getInt(PREF_KEY.PLAYER_FINISHER, 0);
      this.PlayerMultiplier = this.Prefs.getInt(PREF_KEY.PLAYER_MULTIPLIER, 0);
      this.PlayerMultiplierDuration = this.Prefs.getInt(PREF_KEY.PLAYER_MULTIPLIER_DURATION, 0);
      this.PlayerDoubleTap = this.Prefs.getInt(PREF_KEY.PLAYER_DOUBLE_TAP_BONUS, 0);
      this.PlayerTripleTap = this.Prefs.getInt(PREF_KEY.PLAYER_TRIPLE_TAP_BONUS, 0);
      this.PlayerHearts = this.Prefs.getInt(PREF_KEY.PLAYER_HEARTS, 1);
      this.SelectionArrowIndex = this.Prefs.getInt(PREF_KEY.SELECTION_ARROW_INDEX, 0) % 3;
      this.PathOptions[0] = this.Prefs.getInt(PREF_KEY.PATH_OPTION_0, PathType.Standard);
      this.PathOptions[1] = this.Prefs.getInt(PREF_KEY.PATH_OPTION_1, PathType.Standard);
      this.PathOptions[2] = this.Prefs.getInt(PREF_KEY.PATH_OPTION_2, PathType.Standard);
      this.PathImages[0] = this.Prefs.getInt(PREF_KEY.PATH_IMAGES_0, this.IMG.Img_G_Deadtree);
      this.PathImages[1] = this.Prefs.getInt(PREF_KEY.PATH_IMAGES_1, this.IMG.Img_G_Tree);
      this.PathImages[2] = this.Prefs.getInt(PREF_KEY.PATH_IMAGES_2, this.IMG.Img_G_Gate);
      this.BattleTotal = this.Prefs.getInt(PREF_KEY.BATTLE_TOTAL, 0);
      this.TreasureOptions[0] = this.Prefs.getInt(PREF_KEY.TREASURE_OPTION_0, TreasureType.Heart);
      this.TreasureOptions[1] = this.Prefs.getInt(PREF_KEY.TREASURE_OPTION_1, TreasureType.Heart);
      this.TreasureOptions[2] = this.Prefs.getInt(PREF_KEY.TREASURE_OPTION_2, TreasureType.Heart);
      this.HadHardPath = this.Prefs.getBool(PREF_KEY.HAD_HARD_PATH, true);
      this.IsHardPath = this.Prefs.getBool(PREF_KEY.IS_HARD_PATH, false);
      this.TotalGameAttack = this.Prefs.getInt(PREF_KEY.TOTAL_GAME_ATTACK, 0);
      this.PlayerBomb = this.Prefs.getInt(PREF_KEY.PLAYER_BOMB, 0);
      this.PlayerCrystal = this.Prefs.getInt(PREF_KEY.PLAYER_CRYSTAL, 0);
      this.PlayerRing = this.Prefs.getInt(PREF_KEY.PLAYER_RING, 0);
      this.PlayerBombsUsed = this.Prefs.getInt(PREF_KEY.BOMBS_USED, 0);
      this.PlayerRevivesUsed = this.Prefs.getInt(PREF_KEY.REVIVES_USED, 0);

      // Exact Game.cpp lines 75-78 behavior
      if (this.State === GameState.Title || this.State === GameState.Mist) {
        this.State = GameState.Title;
        this.StateStep = 0;
      }

      if (this.State === GameState.Battle) {
        this.BattleMultiplierTimeLeft = this.PlayerMultiplier > 0 ? this.MultiplierDuration() * 1000 : 0;
        this.BattleStarted = false;
      }

      // Render restored state onto the browser canvas (unlike physical e-ink, canvas starts blank).
      this._renderFullCurrentState();
      this._notifyStateChange();
    }

    this._emitLed(true);
    this._initialized = true;
  };

  GloomlingsGame.prototype._advanceToNow = function () {
    var TICK_MS = 10;
    var MAX_FRAME_DELTA_MS = 100;
    var currentWall = nowMs();
    var elapsed = currentWall - this._lastWallMs;
    this._lastWallMs = currentWall;

    if (elapsed < 0) elapsed = 0;
    if (elapsed > MAX_FRAME_DELTA_MS) elapsed = MAX_FRAME_DELTA_MS;

    if (this._isAsleep) {
      this._accumMs = 0;
      return;
    }

    this._accumMs += elapsed;
    while (this._accumMs >= TICK_MS) {
      this._accumMs -= TICK_MS;
      this._tick(TICK_MS);
      if (this._isAsleep) {
        this._accumMs = 0;
        break;
      }
    }
  };

  GloomlingsGame.prototype._flushPendingTimeForEdge = function () {
    this._advanceToNow();
    if (!this._isAsleep && this._accumMs > 0) {
      var rem = this._accumMs;
      this._accumMs = 0;
      this._tick(rem);
    }
  };

  GloomlingsGame.prototype.start = function () {
    if (!this._initialized) {
      this.init();
    }
    if (this._running) {
      return;
    }
    this._running = true;
    this._lastWallMs = nowMs();
    this._accumMs = 0;

    var self = this;
    var TICK_MS = 10;

    function onFrame() {
      if (!self._running) {
        return;
      }
      self._advanceToNow();

      if (self._running && typeof global.requestAnimationFrame === 'function') {
        self._rafId = global.requestAnimationFrame(onFrame);
      }
    }

    if (typeof global.requestAnimationFrame === 'function') {
      this._rafId = global.requestAnimationFrame(onFrame);
    } else {
      this._intervalId = setInterval(function () {
        if (!self._isAsleep) {
          self._advanceToNow();
        }
      }, TICK_MS);
    }
  };

  GloomlingsGame.prototype.destroy = function () {
    this._running = false;
    if (this._rafId !== null && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._intervalId !== null) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
    if (this.renderer && typeof this.renderer.destroy === 'function') {
      this.renderer.destroy();
    }
  };

  GloomlingsGame.prototype.setButtonDown = function (isDown) {
    var down = Boolean(isDown);

    // Wake from deep sleep on button press (matches ESP32 EXT0 wakeup on BUTTON_PIN LOW).
    if (down && this._isAsleep) {
      this._wakeFromSleep();
      this._rawButtonDown = true;
      if (this._running) {
        this._tick(0);
      }
      return;
    }

    if (down === this._rawButtonDown) {
      return;
    }

    // In live rAF mode, catch up elapsed time before applying the button edge and
    // process the transition immediately so fast taps and rapid clicks between
    // animation frames are never dropped or merged.
    if (this._running && !this._isAsleep) {
      this._flushPendingTimeForEdge();
      this._rawButtonDown = down;
      if (!this._isAsleep) {
        this._tick(0);
      }
      return;
    }

    this._rawButtonDown = down;
  };

  GloomlingsGame.prototype.resetGame = function () {
    if (this._isAsleep) {
      this._isAsleep = false;
      this.renderer.wakeup();
      if (this.onSleepChange) {
        this.onSleepChange(false);
      }
    }
    this._rawButtonDown = false;
    this._waitForReleaseAfterStateChange = false;
    this.ButtonPressed = false;
    this.ButtonLongPressed = false;
    this.ButtonPressDuration = 0;
    this.JustWokeUp = false;
    this.LastMultipleTapMs = 0;
    this.MultipleTapCount = 0;
    this.LedDoubleTapAnimActive = false;
    this.LedTripleTapAnimActive = false;
    this.LedAnimTime = 0;
    this.LedHoldTime = 0;
    this.LedWinAnimColorIndex = 0;
    this.LedWinAnimTime = 0;
    this.SleepyTimer = this.SleepyWaitDuration;

    this.ResetForNewGame();
    this.ResetAllPrefs();
    this.ChangeState(GameState.Title, true);
    this.EatInput = false;
    this.Draw();
    this._emitLed(true);
  };

  GloomlingsGame.prototype.redraw = function () {
    this._renderFullCurrentState();
  };

  // Deterministic step helper for testing / verification.
  GloomlingsGame.prototype.step = function (dtMs) {
    var dt = (typeof dtMs === 'number' && dtMs >= 0) ? dtMs : 10;
    if (this._isAsleep) {
      return;
    }
    this._tick(dt);
  };

  GloomlingsGame.prototype.getStateSnapshot = function () {
    var enemy = this.enemyCatalog.getEnemy(this.CurrentEnemyIndex);
    return {
      state: this.State,
      stateName: STATE_NAMES[this.State] || 'Unknown',
      stateStep: this.StateStep,
      day: this.PlayerDay,
      totalDays: this.TotalDays,
      isAsleep: this._isAsleep,
      sleepyTimer: this.SleepyTimer,
      buttonPressed: this.ButtonPressed,
      buttonLongPressed: this.ButtonLongPressed,
      buttonPressDuration: this.ButtonPressDuration,
      selectionArrowIndex: this.SelectionArrowIndex,
      pathOptions: this.PathOptions.slice(),
      pathImages: this.PathImages.slice(),
      treasureOptions: this.TreasureOptions.slice(),
      isHardPath: this.IsHardPath,
      hadHardPath: this.HadHardPath,
      led: {
        r: this.LedColorR,
        g: this.LedColorG,
        b: this.LedColorB,
        brightness: this.LedBrightness
      },
      stats: {
        attackLevel: this.PlayerAttack,
        attack: this.Attack(),
        finisherLevel: this.PlayerFinisher,
        finisher: this.Finisher(),
        multiplierLevel: this.PlayerMultiplier,
        multiplier: this.Multiplier(),
        multiplierDurationLevel: this.PlayerMultiplierDuration,
        multiplierDuration: this.MultiplierDuration(),
        doubleTapLevel: this.PlayerDoubleTap,
        doubleTapBonus: this.DoubleTapBonus(),
        tripleTapLevel: this.PlayerTripleTap,
        tripleTapBonus: this.TripleTapBonus(),
        hearts: this.PlayerHearts,
        bomb: this.PlayerBomb,
        crystal: this.PlayerCrystal,
        ring: this.PlayerRing,
        bombsUsed: this.PlayerBombsUsed,
        revivesUsed: this.PlayerRevivesUsed,
        totalGameAttack: this.TotalGameAttack
      },
      battle: {
        enemyIndex: this.CurrentEnemyIndex,
        enemy: enemy,
        clickCount: this.ClickCount,
        clickCountMult: this.ClickCountMult,
        doubleTapCount: this.DoubleTapCount,
        tripleTapCount: this.TripleTapCount,
        battleTotal: this.BattleTotal,
        multiplierTimeLeft: this.BattleMultiplierTimeLeft,
        battleStarted: this.BattleStarted
      }
    };
  };

  // --- Sleep / Wake (matches Gloomlings.ino GoToSleep() + ESP32 deep sleep wake) ---

  GloomlingsGame.prototype.ShouldGoToSleep = function () {
    return this.SleepyTimer <= 0;
  };

  GloomlingsGame.prototype._goToSleep = function () {
    this._isAsleep = true;
    this.ButtonPressed = false;
    this.ButtonLongPressed = false;
    this.ButtonPressDuration = 0;
    this.ClearLed();
    this._emitLed(true);
    this.renderer.sleep();
    if (this.onSleepChange) {
      this.onSleepChange(true);
    }
  };

  GloomlingsGame.prototype._wakeFromSleep = function () {
    this._isAsleep = false;
    this.renderer.wakeup();
    this.SleepyTimer = this.SleepyWaitDuration;
    this._lastWallMs = nowMs();
    this._accumMs = 0;

    // Faithful to Game::Init() after ESP32 deep sleep wakeup
    this.JustWokeUp = true;
    this.ButtonPressed = false;
    this.ButtonLongPressed = false;
    this.ButtonPressDuration = 0;
    this.LastMultipleTapMs = 0;
    this.MultipleTapCount = 0;
    this.LedHoldTime = 0;
    this.LedDoubleTapAnimActive = false;
    this.LedTripleTapAnimActive = false;

    if (this.State === GameState.Title || this.State === GameState.Mist) {
      this.State = GameState.Title;
      this.StateStep = 0;
    }

    if (this.onSleepChange) {
      this.onSleepChange(false);
    }
  };

  GloomlingsGame.prototype.ClearJustWokeUp = function () {
    this.JustWokeUp = false;
  };

  // --- Main loop tick (exact order from Gloomlings.ino loop()) ---

  GloomlingsGame.prototype._tick = function (dt) {
    this._clockMs += dt;
    this.Update();
    this._emitLed(false);
    this.Draw();
    this.ClearJustWokeUp();

    if (this.ShouldGoToSleep()) {
      this._goToSleep();
    }
  };

  GloomlingsGame.prototype._emitLed = function (force) {
    if (!this.onLedChange) {
      return;
    }
    var prev = this._lastEmittedLed;
    if (force ||
        prev[0] !== this.LedColorR ||
        prev[1] !== this.LedColorG ||
        prev[2] !== this.LedColorB ||
        prev[3] !== this.LedBrightness) {
      prev[0] = this.LedColorR;
      prev[1] = this.LedColorG;
      prev[2] = this.LedColorB;
      prev[3] = this.LedBrightness;
      this.onLedChange(this.LedColorR, this.LedColorG, this.LedColorB, this.LedBrightness);
    }
  };

  GloomlingsGame.prototype._notifyStateChange = function () {
    if (this.onStateChange) {
      this.onStateChange(STATE_NAMES[this.State] || 'Unknown', this.getStateSnapshot());
    }
  };

  // --- Game::Update (exact port of Game.cpp lines 89-250) ---

  GloomlingsGame.prototype.Update = function () {
    var currMs = this._clockMs;
    var dt = currMs - this.PrevMs;
    this.PrevMs = currMs;

    this.SleepyTimer -= dt;

    var buttonJustPressedThisFrame = false;
    var buttonJustReleasedThisFrame = false;
    var buttonJustLongPressedThisFrame = false;

    // We don't count "just woke up" as a button press in the title.
    var wakeUpPress = this.JustWokeUp && (this.State !== GameState.Title);
    var buttonDownThisFrame = wakeUpPress || this._rawButtonDown;

    if (buttonDownThisFrame && !this.ButtonPressed) {
      buttonJustPressedThisFrame = true;
    } else if (buttonDownThisFrame && this.ButtonPressed) {
      if (!this.ButtonLongPressed && !this._waitForReleaseAfterStateChange) {
        this.ButtonPressDuration += dt;
        if (this.ButtonPressDuration >= this.LongPressDuration) {
          this.ButtonLongPressed = true;
          buttonJustLongPressedThisFrame = true;
        }
      }
    } else if (!buttonDownThisFrame) {
      if (this._waitForReleaseAfterStateChange) {
        this._waitForReleaseAfterStateChange = false;
      } else if (this.ButtonPressed && !this.ButtonLongPressed) {
        buttonJustReleasedThisFrame = true;
      }
      this.ButtonLongPressed = false;
    }

    this.ButtonPressed = buttonDownThisFrame;
    if (this.ButtonPressed) {
      this.SleepyTimer = this.SleepyWaitDuration;
    }

    // Update state animations.
    if (this.State === GameState.Battle && this.BattleStarted) {
      this.UpdateBattleVisuals(dt);
    }

    if (this.EatInput) {
      this.EatInput = false;
      return;
    }

    // Update LED.
    this.UpdateLed(dt, buttonJustPressedThisFrame);

    if (buttonJustPressedThisFrame) {
      this.ButtonPressDuration = 0;
      this.BattleStarted = true;

      if (this.MultipleTapCount === 0) {
        this.MultipleTapCount = 1;
      } else if (currMs - this.LastMultipleTapMs < this.MultipleTapRepeatWindow) {
        this.MultipleTapCount += 1;
      } else {
        this.MultipleTapCount = 0;
      }
      this.LastMultipleTapMs = currMs;

      switch (this.State) {
        case GameState.Title:
          if (this.StateStep >= Math.trunc(200 / this.IntroStepAmount)) {
            this.ChangeState(GameState.Mist, false);
          } else {
            this.RefreshDrawMode = DrawMode.Title;
            this.StateStep += 1;
            this.Prefs.putInt(PREF_KEY.STATE_STEP, this.StateStep);
          }
          break;
        case GameState.Mist:
          if (this.StateStep >= Math.trunc(200 / this.IntroStepAmount)) {
            this.ChangeState(GameState.Reveal, false);
          } else {
            this.RefreshDrawMode = DrawMode.Mist;
            this.StateStep += 1;
            this.Prefs.putInt(PREF_KEY.STATE_STEP, this.StateStep);
          }
          break;
        case GameState.Reveal:
          this.ChangeState(GameState.Intro);
          break;
        case GameState.Battle:
          this.ClickCount += 1;
          this.Prefs.putInt(PREF_KEY.CLICK_COUNT, this.ClickCount);
          if (this.BattleMultiplierTimeLeft > 0) {
            this.ClickCountMult += 1;
            this.Prefs.putInt(PREF_KEY.CLICK_COUNT_MULT, this.ClickCountMult);
          }
          break;
        case GameState.BattleResults:
          this.StateStep += 1;
          this.Prefs.putInt(PREF_KEY.STATE_STEP, this.StateStep);
          if (this.StateStep > 2) {
            if (this.PlayerBomb > 0) {
              this.PlayerBomb = 0;
              this.Prefs.putInt(PREF_KEY.PLAYER_BOMB, this.PlayerBomb);
              this.PlayerBombsUsed += 1;
              this.Prefs.putInt(PREF_KEY.BOMBS_USED, this.PlayerBombsUsed);
            }

            if (this.DEBUG_ALWAYS_WIN || this.BattleTotal >= this.enemyCatalog.getEnemy(this.CurrentEnemyIndex).attack) {
              this.TotalGameAttack += this.BattleTotal;
              this.Prefs.putInt(PREF_KEY.TOTAL_GAME_ATTACK, this.TotalGameAttack);

              if (this.PlayerDay === this.TotalDays) {
                this.ChangeState(GameState.End);
              } else {
                this.ChangeState(GameState.Treasure);
              }
            } else {
              this.ChangeState(GameState.Defeat);
            }
          } else {
            this.RefreshDrawMode = DrawMode.BattleResults;
          }
          break;
        case GameState.Revive:
          this.StateStep += 1;
          this.Prefs.putInt(PREF_KEY.STATE_STEP, this.StateStep);
          if (this.StateStep > 1) {
            this.PlayerDay -= 1;
            this.ChangeState(GameState.PreBattle);
          } else {
            this.RefreshDrawMode = DrawMode.Revive;
          }
          break;
        case GameState.PreBattle:
          this.ChangeState(GameState.PathSelect);
          break;
      }
    } else if (buttonJustLongPressedThisFrame) {
      this.HandleLongButtonPress();
    } else if (buttonJustReleasedThisFrame) {
      if (this.State === GameState.Treasure) {
        this.MoveSelectionArrow();
      } else if (this.State === GameState.PathSelect) {
        this.MoveSelectionArrow();
      }
    }

    if (!buttonJustPressedThisFrame) {
      if (currMs - this.LastMultipleTapMs > this.MultipleTapRepeatWindow) {
        if (this.PlayerDoubleTap > 0 && this.MultipleTapCount === 2) {
          this.DoubleTapCount += 1;
          this.Prefs.putInt(PREF_KEY.DOUBLE_TAP_COUNT, this.DoubleTapCount);
          this.LedDoubleTapAnimActive = true;
          this.LedAnimTime = 0;
        }
        if (this.PlayerTripleTap > 0 && this.MultipleTapCount === 3) {
          this.TripleTapCount += 1;
          this.Prefs.putInt(PREF_KEY.TRIPLE_TAP_COUNT, this.TripleTapCount);
          this.LedTripleTapAnimActive = true;
          this.LedAnimTime = 0;
        }
        this.MultipleTapCount = 0;
      }
    }
  };

  // --- Game::Draw (exact port of Game.cpp lines 252-286) ---

  GloomlingsGame.prototype.Draw = function () {
    if (this.JustWokeUp) {
      if (this.State === GameState.BattleResults) {
        this.DrawBattleResultsRefresh();
      } else {
        if (this.State === GameState.Title ||
            this.State === GameState.Reveal ||
            this.State === GameState.Mist ||
            this.State === GameState.PathSelect ||
            this.State === GameState.Treasure) {
          this.RefreshDrawMode = DrawMode.Game;
        }
      }
    }

    switch (this.RefreshDrawMode) {
      case DrawMode.Game:
        this.DrawGame();
        break;
      case DrawMode.Title:
        this.DrawTitle();
        break;
      case DrawMode.Mist:
        this.DrawMist();
        break;
      case DrawMode.BattleResults:
        this.DrawBattleResults();
        break;
      case DrawMode.Revive:
        this.DrawRevive();
        break;
    }

    this.RefreshDrawMode = DrawMode.None;
  };

  // Full redraw helper for browser page load / explicit redraw()
  GloomlingsGame.prototype._renderFullCurrentState = function () {
    var r = this.renderer;
    var bgColor = r.gBgColor();

    if (this.State === GameState.BattleResults) {
      this.DrawBattleResultsRefresh();
      return;
    }

    if (this.State === GameState.Revive) {
      r.startWrite();
      r.clear(bgColor);
      var savedStep = this.StateStep;
      for (var step = 0; step <= savedStep; step++) {
        this.StateStep = step;
        this.DrawRevive();
      }
      this.StateStep = savedStep;
      r.endWrite();
      return;
    }

    if (this.State === GameState.Reveal) {
      r.startWrite();
      r.clear(bgColor);
      r.gDrawImg(this.IMG.Img_G_WizardLarge, 0, 0, 4);
      r.endWrite();
      return;
    }

    this.DrawGame();
  };

  // --- SK6812 RGB LED state machine (exact port of Game.cpp lines 288-415) ---

  GloomlingsGame.prototype.UpdateLed = function (dt, buttonJustPressedThisFrame) {
    if (this.LedHoldTime > 0) {
      this.LedHoldTime -= dt;
      return;
    }

    this.ClearLed();

    if (this.LedDoubleTapAnimActive) {
      this.LedAnimTime += dt;
      var dCol = this.LedLerp(0x00ffe100, 0x004f3bff, Math.min(1.0, this.LedAnimTime / LED_TAP_ANIM_DURATION));
      this.SetLedOn(dCol, 100);
      if (this.LedAnimTime >= LED_TAP_ANIM_DURATION) {
        this.LedDoubleTapAnimActive = false;
      }
      return;
    }

    if (this.LedTripleTapAnimActive) {
      this.LedAnimTime += dt;
      var tCol = this.LedLerp(0x00ffe100, 0x00cd00e0, Math.min(1.0, this.LedAnimTime / LED_TAP_ANIM_DURATION));
      this.SetLedOn(tCol, 100);
      if (this.LedAnimTime >= LED_TAP_ANIM_DURATION) {
        this.LedTripleTapAnimActive = false;
      }
      return;
    }

    switch (this.State) {
      case GameState.Battle:
        if (buttonJustPressedThisFrame) {
          if (this.BattleMultiplierTimeLeft > 0) {
            this.SetLedOn(0x00c4761c, 100);
          } else {
            this.SetLedOn(0x003d5478, 100);
          }
        }
        break;
      case GameState.Defeat:
        if (this.PlayerHearts > 0) {
          var t = (this._clockMs % 1000) / 2000.0;
          var sineValue = Math.sin(2.0 * 3.1415926 * t);
          var absBrightness = Math.trunc(Math.abs(sineValue) * 100.0);
          this.SetLedOn(0x00870d00, absBrightness);
        } else {
          this.SetLedOn(0x00604040, 100);
        }
        break;
      case GameState.Treasure:
        if (buttonJustPressedThisFrame) {
          this.SetLedOn(0x00ffe100, 100);
        }
        break;
      case GameState.End:
      case GameState.GameStats:
        this.LedWinAnimTime += dt;
        if (this.LedWinAnimTime >= LED_WIN_ANIM_DURATION) {
          this.LedWinAnimTime = 0;
          this.LedWinAnimColorIndex = (this.LedWinAnimColorIndex + 1) % WIN_WARM_COLORS.length;
        }
        var winCol = this.LedLerp(
          WIN_WARM_COLORS[this.LedWinAnimColorIndex],
          WIN_WARM_COLORS[(this.LedWinAnimColorIndex + 1) % WIN_WARM_COLORS.length],
          Math.min(1.0, this.LedWinAnimTime / LED_WIN_ANIM_DURATION)
        );
        this.SetLedOn(winCol, 100);
        break;
      default:
        if (buttonJustPressedThisFrame) {
          this.SetLedOn(0x008a8a8a, 100);
        }
        break;
    }
  };

  GloomlingsGame.prototype.SetLedOn = function (rgb, brightness) {
    this.LedColorR = (rgb >> 16) & 0xFF;
    this.LedColorG = (rgb >> 8) & 0xFF;
    this.LedColorB = rgb & 0xFF;
    this.LedBrightness = Math.trunc((brightness / 100.0) * 255) & 0xFF;
    this.LedHoldTime = LED_HOLD_DURATION;
  };

  GloomlingsGame.prototype.ClearLed = function () {
    this.LedColorR = 0;
    this.LedColorG = 0;
    this.LedColorB = 0;
    this.LedBrightness = 0;
  };

  GloomlingsGame.prototype.LedLerp = function (startColor, endColor, t) {
    var r1 = (startColor >> 16) & 0xFF;
    var g1 = (startColor >> 8) & 0xFF;
    var b1 = startColor & 0xFF;

    var r2 = (endColor >> 16) & 0xFF;
    var g2 = (endColor >> 8) & 0xFF;
    var b2 = endColor & 0xFF;

    var r = Math.trunc(r1 + (r2 - r1) * t) & 0xFF;
    var g = Math.trunc(g1 + (g2 - g1) * t) & 0xFF;
    var b = Math.trunc(b1 + (b2 - b1) * t) & 0xFF;

    return ((r << 16) | (g << 8) | b) >>> 0;
  };

  // --- Long press & State Transitions (exact port of Game.cpp lines 417-495) ---

  GloomlingsGame.prototype.HandleLongButtonPress = function () {
    switch (this.State) {
      case GameState.Intro:
        this.ChangeState(GameState.PathSelect);
        break;
      case GameState.Battle:
        this.ChangeState(GameState.BattleResults);
        break;
      case GameState.Defeat:
        if (this.PlayerHearts > 0) {
          this.PlayerHearts -= 1;
          this.Prefs.putInt(PREF_KEY.PLAYER_HEARTS, this.PlayerHearts);
          this.PlayerRevivesUsed += 1;
          this.Prefs.putInt(PREF_KEY.REVIVES_USED, this.PlayerRevivesUsed);
          this.ChangeState(GameState.Revive);
        } else {
          this.ResetForNewGame();
          this.ResetAllPrefs();
          this.ChangeState(GameState.Intro);
        }
        break;
      case GameState.Treasure:
        this.GrantTreasureRewards();
        this.ChangeState(GameState.PreBattle);
        break;
      case GameState.PathSelect:
        this.ChangeState(GameState.Battle);
        break;
      case GameState.End:
        this.ChangeState(GameState.GameStats);
        break;
      case GameState.GameStats:
        this.ResetForNewGame();
        this.ResetAllPrefs();
        this.ChangeState(GameState.Intro);
        break;
    }
  };

  GloomlingsGame.prototype.ChangeState = function (newState, drawGame) {
    var shouldDraw = (drawGame !== undefined) ? Boolean(drawGame) : true;
    this.EatInput = true;
    this._waitForReleaseAfterStateChange = Boolean(this.ButtonPressed || this._rawButtonDown);
    this.State = newState;
    this.StateStep = 0;
    this.SleepyTimer = this.SleepyWaitDuration;
    this.ClearLed();

    if (this.State === GameState.Title) {
      this.ResetForNewGame();
    } else if (this.State === GameState.Battle) {
      this.IsHardPath = this.PathOptions[this.SelectionArrowIndex] === PathType.Hard;
      this.CurrentEnemyIndex = this.enemyCatalog.getEnemyFromDay(this.PlayerDay, this.TotalDays, this.IsHardPath);
      this.Prefs.putInt(PREF_KEY.CURRENT_ENEMY_INDEX, this.CurrentEnemyIndex);
      this.Prefs.putBool(PREF_KEY.IS_HARD_PATH, this.IsHardPath);
      this.ClickCount = 0;
      this.ClickCountMult = 0;
      this.DoubleTapCount = 0;
      this.TripleTapCount = 0;
      this.MultipleTapCount = 0;
      this.Prefs.putInt(PREF_KEY.CLICK_COUNT, 0);
      this.Prefs.putInt(PREF_KEY.CLICK_COUNT_MULT, 0);
      this.Prefs.putInt(PREF_KEY.DOUBLE_TAP_COUNT, 0);
      this.Prefs.putInt(PREF_KEY.TRIPLE_TAP_COUNT, 0);
      this.BattleMultiplierTimeLeft = this.PlayerMultiplier > 0 ? this.MultiplierDuration() * 1000 : 0;
      this.BattleStarted = false;
    } else if (this.State === GameState.Treasure) {
      this.DetermineTreasureOptions();
    } else if (this.State === GameState.PreBattle) {
      this.PlayerDay += 1;
      this.Prefs.putInt(PREF_KEY.PLAYER_DAY, this.PlayerDay);
    } else if (this.State === GameState.PathSelect) {
      this.DeterminePathOptions();
    }

    this.SelectionArrowIndex = 0;
    this.Prefs.putInt(PREF_KEY.SELECTION_ARROW_INDEX, 0);
    this.Prefs.putInt(PREF_KEY.STATE, this.State);
    this.Prefs.putInt(PREF_KEY.STATE_STEP, this.StateStep);
    if (shouldDraw) {
      this.RefreshDrawMode = DrawMode.Game;
    }

    this._notifyStateChange();
  };

  // --- Path & Treasure Selection (exact port of Game.cpp lines 497-605) ---

  GloomlingsGame.prototype.DeterminePathOptions = function () {
    // Only hard path on last day.
    if (this.PlayerDay === this.TotalDays) {
      for (var i = 0; i < 3; i++) {
        this.PathOptions[i] = PathType.Hard;
      }
    } else {
      for (var j = 0; j < 3; j++) {
        this.PathOptions[j] = PathType.Standard;
      }

      var previousHadHardPath = this.HadHardPath;
      this.HadHardPath = false;

      // No hard paths on next to last day.
      if (!previousHadHardPath && this.PlayerDay < this.TotalDays - 1) {
        if (randomInt(0, 100) < 20) {
          var hardIdx = randomInt(0, 3);
          this.PathOptions[hardIdx] = PathType.Hard;
          this.HadHardPath = true;
        }
      }
    }

    this.Prefs.putBool(PREF_KEY.HAD_HARD_PATH, this.HadHardPath);
    this.Prefs.putInt(PREF_KEY.PATH_OPTION_0, this.PathOptions[0]);
    this.Prefs.putInt(PREF_KEY.PATH_OPTION_1, this.PathOptions[1]);
    this.Prefs.putInt(PREF_KEY.PATH_OPTION_2, this.PathOptions[2]);

    for (var k = 0; k < 3; k++) {
      if (this.PathOptions[k] === PathType.Hard) {
        this.PathImages[k] = this.IMG.Img_G_Pentagram;
      } else {
        this.PathImages[k] = randomInt(this.IMG.Img_G_Deadtree, this.IMG.Img_G_Tombstone + 1);
      }
    }

    this.Prefs.putInt(PREF_KEY.PATH_IMAGES_0, this.PathImages[0]);
    this.Prefs.putInt(PREF_KEY.PATH_IMAGES_1, this.PathImages[1]);
    this.Prefs.putInt(PREF_KEY.PATH_IMAGES_2, this.PathImages[2]);
  };

  GloomlingsGame.prototype.DetermineTreasureOptions = function () {
    for (var i = 0; i < 3; i++) {
      this.TreasureOptions[i] = TreasureType.Heart;
    }

    var possibleTreasures = [];

    possibleTreasures.push(TreasureType.Heart);
    if (!this.IsMaxAttack()) {
      possibleTreasures.push(TreasureType.Attack, TreasureType.Attack, TreasureType.Attack);
    }
    if (!this.IsMaxFinisher()) {
      possibleTreasures.push(TreasureType.Finisher, TreasureType.Finisher);
    }
    if (!this.IsMaxMultiplier()) {
      possibleTreasures.push(TreasureType.Multiplier, TreasureType.Multiplier);
    }
    if (!this.IsMaxDoubleTapBonus()) {
      possibleTreasures.push(TreasureType.DoubleTapBonus, TreasureType.DoubleTapBonus);
    }
    if (!this.IsMaxTripleTapBonus()) {
      possibleTreasures.push(TreasureType.TripleTapBonus, TreasureType.TripleTapBonus);
    }
    if (this.PlayerMultiplier > 0 && !this.IsMaxMultiplierDuration()) {
      possibleTreasures.push(TreasureType.MultiplierDuration, TreasureType.MultiplierDuration);
    }
    if (this.PlayerBomb <= 0) {
      possibleTreasures.push(TreasureType.Bomb);
    }
    if (this.PlayerCrystal <= 0) {
      possibleTreasures.push(TreasureType.Crystal);
    }
    if (this.PlayerRing <= 0) {
      possibleTreasures.push(TreasureType.Ring);
    }

    // Select 3 unique treasures
    for (var slot = 0; slot < 3; slot++) {
      if (possibleTreasures.length === 0) {
        break;
      }
      var randIndex = randomInt(0, possibleTreasures.length);
      var selected = possibleTreasures[randIndex];
      this.TreasureOptions[slot] = selected;

      // Remove all instances of the selected treasure type from the pool.
      var filtered = [];
      for (var p = 0; p < possibleTreasures.length; p++) {
        if (possibleTreasures[p] !== selected) {
          filtered.push(possibleTreasures[p]);
        }
      }
      possibleTreasures = filtered;
    }

    this.Prefs.putInt(PREF_KEY.TREASURE_OPTION_0, this.TreasureOptions[0]);
    this.Prefs.putInt(PREF_KEY.TREASURE_OPTION_1, this.TreasureOptions[1]);
    this.Prefs.putInt(PREF_KEY.TREASURE_OPTION_2, this.TreasureOptions[2]);
  };

  // --- Screen Drawing Methods (exact port of Game.cpp lines 607-1082) ---

  GloomlingsGame.prototype.DrawGame = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    var bgColor = r.gBgColor();

    r.startWrite();
    r.clear(bgColor);

    switch (this.State) {
      case GameState.Title:
        r.gDrawImg(this.IMG.Img_G_Logo, 0, 0, 1);
        break;
      case GameState.Intro:
        this.DrawIntro();
        break;
      case GameState.PathSelect:
        this.DrawPathSelect();
        break;
      case GameState.Battle:
        this.DrawBattle();
        break;
      case GameState.BattleResults:
        this.DrawBattleResults();
        break;
      case GameState.Defeat:
        this.DrawDefeat();
        break;
      case GameState.Revive:
        this.DrawRevive();
        break;
      case GameState.Treasure:
        this.DrawTreasure();
        break;
      case GameState.PreBattle:
        this.DrawPreBattle();
        break;
      case GameState.End:
        r.gDrawHeroTextCentered('You Win!', 100, 22, fgColor);
        r.gDrawImg(this.IMG.Img_G_WizardSmall, 52, 52, 3);
        r.gDrawTextCentered('Total attack:', 100, 156, fgColor);
        r.gDrawTextCentered(String(this.TotalGameAttack), 100, 174, fgColor);
        break;
      case GameState.GameStats:
        this.DrawGameStats();
        break;
    }

    r.endWrite();
  };

  GloomlingsGame.prototype.DrawTitle = function () {
    this.renderer.gDrawImgRows(
      this.IMG.Img_G_Mist,
      0, 0, 4,
      (this.StateStep - 1) * this.IntroStepAmount,
      this.StateStep * this.IntroStepAmount
    );
  };

  GloomlingsGame.prototype.DrawMist = function () {
    this.renderer.gDrawImgRows(
      this.IMG.Img_G_WizardLarge,
      0, 0, 4,
      (this.StateStep - 1) * this.IntroStepAmount,
      this.StateStep * this.IntroStepAmount
    );
  };

  GloomlingsGame.prototype.DrawIntro = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    r.gDrawImg(this.IMG.Img_G_WizardSmall, 6, 36, 3);
    r.gDrawHeroText('Corvus', 106, 52, fgColor);
    r.gDrawHeroText('Obsidian', 106, 78, fgColor);
    r.gDrawImg(this.IMG.Img_I_Heart, 106, 114, 1);
    r.gDrawText(String(this.PlayerHearts), 124, 114, fgColor);

    var s = 'Attack ' + String(this.Attack());
    r.gDrawTextCentered(s, 90, 136, fgColor);
    r.gDrawImg(this.IMG.Img_I_Attack, 130, 136, 1);

    r.gDrawText('HOLD to Adventure!', 8, 180, fgColor);
  };

  GloomlingsGame.prototype.DrawPathSelect = function () {
    var r = this.renderer;
    var dayString = 'Day ' + String(this.PlayerDay) + ' of ' + String(this.TotalDays);
    var fgColor = r.gFgColor();
    r.gDrawHeroTextCentered('Select your Path', 100, 10, fgColor);
    r.gDrawTextCentered(dayString, 100, 48, fgColor);

    r.gDrawImg(this.PathImages[0], 28, 86, 2);
    if (this.PathOptions[0] === PathType.Hard) {
      r.gDrawTextCentered('HARD', 28 + 16, 70, fgColor);
    }
    r.gDrawImg(this.PathImages[1], 84, 86, 2);
    if (this.PathOptions[1] === PathType.Hard) {
      r.gDrawTextCentered('HARD', 84 + 16, 70, fgColor);
    }
    r.gDrawImg(this.PathImages[2], 140, 86, 2);
    if (this.PathOptions[2] === PathType.Hard) {
      r.gDrawTextCentered('HARD', 140 + 16, 70, fgColor);
    }

    r.gDrawImg(this.IMG.Img_G_SelectionArrow, this.GetSelectionArrowX(), 130, 1);
    r.gDrawText('CLICK to Select', 8, 166, fgColor);
    r.gDrawText('HOLD to Confirm', 8, 180, fgColor);
  };

  GloomlingsGame.prototype.DrawBattle = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    var enemy = this.enemyCatalog.getEnemy(this.CurrentEnemyIndex);

    r.gDrawHeroTextCentered('Battle!', 100, 2, fgColor);
    r.gDrawImg(enemy.type, 100, 38, 3);
    r.gDrawHeroText(enemy.name1, 8, 54, fgColor);
    r.gDrawHeroText(enemy.name2, 8, 80, fgColor);
    r.gDrawText('CLICK to Attack', 8, 166, fgColor);
    r.gDrawText('HOLD to End Battle', 8, 180, fgColor);

    if (this.PlayerMultiplier > 0) {
      r.gDrawImg(this.IMG.Img_I_Multiplier, 8, 150, 1);
      var mult = 'x' + String(this.Multiplier());
      r.gDrawText(mult, 26, 150, fgColor);
    }
    if (this.PlayerCrystal > 0) {
      r.gDrawImg(this.IMG.Img_I_Crystal, 170, 132, 1);
      var atkString = String(enemy.attack);
      r.gDrawTextRightJustified(atkString, 162, 132, fgColor);
    }
  };

  GloomlingsGame.prototype.UpdateBattleVisuals = function (dt) {
    if (this.BattleMultiplierTimeLeft > 0) {
      this.BattleMultiplierTimeLeft -= dt;
      if (this.BattleMultiplierTimeLeft <= 0) {
        this.renderer.startWrite();
        this.renderer.gDrawRect(8, 150, 100, 18, this.renderer.gBgColor());
        this.renderer.endWrite();
      }
    }
  };

  GloomlingsGame.prototype.DrawBattleResultsRefresh = function () {
    var r = this.renderer;
    var bgColor = r.gBgColor();

    r.startWrite();
    r.clear(bgColor);

    var prevStateStep = this.StateStep;
    for (var i = 0; i <= prevStateStep; i++) {
      this.StateStep = i;
      this.DrawBattleResults();
    }
    this.StateStep = prevStateStep;

    r.endWrite();
  };

  GloomlingsGame.prototype.DrawBattleResults = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    var enemy = this.enemyCatalog.getEnemy(this.CurrentEnemyIndex);

    if (this.StateStep === 0) {
      r.gDrawImg(this.IMG.Img_G_WizardSmall, 4, 2, 3);
      r.gDrawImg(enemy.type, 98, 104, 3);

      var totalClickAttack = this.ClickCount * this.Attack();
      var totalMultAttack = this.ClickCountMult * this.Attack() * this.Multiplier();
      var totalDoubleTap = this.DoubleTapCount * this.DoubleTapBonus();
      var totalTripleTap = this.TripleTapCount * this.TripleTapBonus();
      var totalBomb = 0;

      if (this.DEBUG_FAKE_TAPS) {
        var fakeSeconds = this.DebugFakeSeconds(this.PlayerDay);
        var fakeClicksPerSecond = 4;
        if (this.PlayerMultiplier > 0) {
          totalClickAttack = (fakeSeconds - this.MultiplierDuration()) * fakeClicksPerSecond * this.Attack();
          totalMultAttack = fakeClicksPerSecond * this.MultiplierDuration() * this.Attack() * this.Multiplier();
        } else {
          totalClickAttack = fakeSeconds * fakeClicksPerSecond * this.Attack();
        }

        if (this.PlayerDoubleTap > 0 && this.PlayerTripleTap > 0) {
          totalDoubleTap = Math.trunc((fakeSeconds * fakeClicksPerSecond) / 5) * this.DoubleTapBonus();
          totalTripleTap = Math.trunc((fakeSeconds * fakeClicksPerSecond) / 5) * this.TripleTapBonus();
        } else if (this.PlayerDoubleTap > 0) {
          totalDoubleTap = Math.trunc((fakeSeconds * fakeClicksPerSecond) / 2) * this.DoubleTapBonus();
        } else {
          totalTripleTap = Math.trunc((fakeSeconds * fakeClicksPerSecond) / 3) * this.TripleTapBonus();
        }
      }

      var y = 10;
      r.gDrawTextRightJustified(String(totalClickAttack), 190, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_Attack, 102, y, 1);
      y += 14;

      if (this.PlayerFinisher > 0) {
        r.gDrawTextRightJustified(String(this.Finisher()), 190, y, fgColor);
        r.gDrawImg(this.IMG.Img_I_Final, 102, y, 1);
        y += 14;
      }
      if (this.PlayerMultiplier > 0) {
        r.gDrawTextRightJustified(String(totalMultAttack), 190, y, fgColor);
        r.gDrawImg(this.IMG.Img_I_Multiplier, 102, y, 1);
        y += 14;
      }
      if (this.PlayerDoubleTap > 0) {
        r.gDrawTextRightJustified(String(totalDoubleTap), 190, y, fgColor);
        r.gDrawImg(this.IMG.Img_I_DoubleTap, 102, y, 1);
        y += 14;
      }
      if (this.PlayerTripleTap > 0) {
        r.gDrawTextRightJustified(String(totalTripleTap), 190, y, fgColor);
        r.gDrawImg(this.IMG.Img_I_TripleTap, 102, y, 1);
        y += 14;
      }
      if (this.PlayerBomb > 0) {
        totalBomb = this.Finisher(this.PlayerFinisher > 0 ? 0 : 1) * 2;
        r.gDrawTextRightJustified(String(totalBomb), 190, y, fgColor);
        r.gDrawImg(this.IMG.Img_I_Bomb, 102, y, 1);
        y += 14;
      }

      this.BattleTotal =
        totalClickAttack +
        this.Finisher() +
        totalMultAttack +
        totalDoubleTap +
        totalTripleTap +
        totalBomb;
      this.Prefs.putInt(PREF_KEY.BATTLE_TOTAL, this.BattleTotal);

      r.gDrawTextCentered('vs', 52, 150, fgColor);
      r.gDrawTextCentered(String(enemy.attack), 52, 175, fgColor);
    } else if (this.StateStep === 1) {
      r.startWrite();
      r.gDrawTextCentered('Total', 52, 104, fgColor);
      r.endWrite();
    } else if (this.StateStep === 2) {
      r.startWrite();
      r.gDrawTextCentered(String(this.BattleTotal), 52, 118, fgColor);

      if (this.PlayerRing > 0) {
        var enemyAttack = enemy.attack;
        if (this.BattleTotal < enemyAttack) {
          if (this.BattleTotal > enemyAttack * 0.8) {
            r.gDrawImg(this.IMG.Img_I_Ring, 43, 132, 1);
            this.PlayerRing = 0;
            this.Prefs.putInt(PREF_KEY.PLAYER_RING, this.PlayerRing);
            this.BattleTotal = enemyAttack;
            this.Prefs.putInt(PREF_KEY.BATTLE_TOTAL, this.BattleTotal);
          }
        }
      }

      r.endWrite();
    }
  };

  GloomlingsGame.prototype.DrawDefeat = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    var enemy = this.enemyCatalog.getEnemy(this.CurrentEnemyIndex);

    r.gDrawHeroTextCentered('Defeated', 100, 10, fgColor);
    r.gDrawTextCentered('Day ' + String(this.PlayerDay), 100, 44, fgColor);
    r.gDrawImg(enemy.type, 52, 72, 3);
    if (this.PlayerHearts > 0) {
      r.gDrawText('HOLD to Revive', 8, 180, fgColor);
    } else {
      r.gDrawText('HOLD to Restart', 8, 180, fgColor);
    }
  };

  GloomlingsGame.prototype.DrawRevive = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    if (this.StateStep === 0) {
      r.gDrawHeroTextCentered('Revived!', 100, 32, fgColor);
      r.gDrawTextCentered('Hearts remaining:', 100, 100, fgColor);
      r.gDrawImg(this.IMG.Img_I_Heart, 75, 122, 2);
      r.gDrawText(String(this.PlayerHearts + 1), 110, 130, fgColor);
    } else {
      r.startWrite();
      // Clear previous heart count text cleanly before drawing decremented count.
      r.gDrawRect(110, 130, 60, 20, r.gBgColor());
      r.gDrawText(String(this.PlayerHearts), 110, 130, fgColor);
      r.endWrite();
    }
  };

  GloomlingsGame.prototype.DrawTreasure = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    r.gDrawHeroTextCentered('Victory!', 100, 6, fgColor);

    var adjust = this.IsHardPath ? 2 : 1;

    for (var i = 0; i < 3; i++) {
      var x = 28 + (i * 56);
      var centerX = x + 16;

      switch (this.TreasureOptions[i]) {
        case TreasureType.Attack:
          r.gDrawImg(this.IMG.Img_I_Attack, x, 92, 2);
          r.gDrawTextCentered('Attack', centerX, 54, fgColor);
          r.gDrawTextCentered(String(this.Attack(adjust)), centerX, 68, fgColor);
          break;
        case TreasureType.Finisher:
          r.gDrawImg(this.IMG.Img_I_Final, x, 92, 2);
          if (this.PlayerFinisher > 0) {
            r.gDrawTextCentered(String(this.Finisher(adjust)), centerX, 68, fgColor);
          } else {
            r.gDrawTextCentered('Finish', centerX, 54, fgColor);
            r.gDrawTextCentered('Attack', centerX, 68, fgColor);
          }
          break;
        case TreasureType.Multiplier:
          r.gDrawImg(this.IMG.Img_I_Multiplier, x, 92, 2);
          if (this.PlayerMultiplier > 0) {
            r.gDrawTextCentered('x' + String(this.Multiplier(adjust)), centerX, 68, fgColor);
          } else {
            r.gDrawTextCentered('Mult', centerX, 54, fgColor);
            r.gDrawTextCentered('Attack', centerX, 68, fgColor);
          }
          break;
        case TreasureType.MultiplierDuration:
          r.gDrawImg(this.IMG.Img_I_MultiplierDuration, x, 92, 2);
          r.gDrawTextCentered(String(this.MultiplierDuration(adjust)) + 's', centerX, 68, fgColor);
          break;
        case TreasureType.DoubleTapBonus:
          r.gDrawImg(this.IMG.Img_I_DoubleTap, x, 92, 2);
          if (this.PlayerDoubleTap > 0) {
            r.gDrawTextCentered(String(this.DoubleTapBonus(adjust)), centerX, 68, fgColor);
          } else {
            r.gDrawTextCentered('Double', centerX, 54, fgColor);
            r.gDrawTextCentered('Tap', centerX, 68, fgColor);
          }
          break;
        case TreasureType.TripleTapBonus:
          r.gDrawImg(this.IMG.Img_I_TripleTap, x, 92, 2);
          if (this.PlayerTripleTap > 0) {
            r.gDrawTextCentered(String(this.TripleTapBonus(adjust)), centerX, 68, fgColor);
          } else {
            r.gDrawTextCentered('Triple', centerX, 54, fgColor);
            r.gDrawTextCentered('Tap', centerX, 68, fgColor);
          }
          break;
        case TreasureType.Heart:
          r.gDrawImg(this.IMG.Img_I_Heart, x, 92, 2);
          r.gDrawTextCentered('Heart', centerX, 54, fgColor);
          r.gDrawTextCentered('+1', centerX, 68, fgColor);
          break;
        case TreasureType.Bomb:
          r.gDrawImg(this.IMG.Img_I_Bomb, x, 92, 2);
          r.gDrawTextCentered('Bomb!', centerX, 54, fgColor);
          break;
        case TreasureType.Crystal:
          r.gDrawImg(this.IMG.Img_I_Crystal, x, 92, 2);
          r.gDrawTextCentered('HP', centerX, 54, fgColor);
          r.gDrawTextCentered('Crystal', centerX, 68, fgColor);
          break;
        case TreasureType.Ring:
          r.gDrawImg(this.IMG.Img_I_Ring, x, 92, 2);
          r.gDrawTextCentered('Saving', centerX, 54, fgColor);
          r.gDrawTextCentered('Ring', centerX, 68, fgColor);
          break;
      }
    }

    r.gDrawImg(this.IMG.Img_G_SelectionArrow, this.GetSelectionArrowX(), 130, 1);
    r.gDrawText('CLICK to Select', 8, 166, fgColor);
    r.gDrawText('HOLD to Confirm', 8, 180, fgColor);
  };

  GloomlingsGame.prototype.DrawPreBattle = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    r.gDrawImg(this.IMG.Img_G_WizardSmall, 10, 4, 3);
    r.gDrawHeroText('Corvus', 115, 12, fgColor);
    r.gDrawHeroText('Obsidian', 115, 38, fgColor);

    r.gDrawImg(this.IMG.Img_I_Heart, 115, 70, 1);
    r.gDrawText(String(this.PlayerHearts), 133, 70, fgColor);

    var itemX = 115;
    if (this.PlayerBomb > 0) {
      r.gDrawImg(this.IMG.Img_I_Bomb, itemX, 88, 1);
      itemX += 20;
    }
    if (this.PlayerCrystal > 0) {
      r.gDrawImg(this.IMG.Img_I_Crystal, itemX, 88, 1);
      itemX += 20;
    }
    if (this.PlayerRing > 0) {
      r.gDrawImg(this.IMG.Img_I_Ring, itemX, 88, 1);
    }

    var y = 110;
    r.gDrawText('Attack', 8, y, fgColor);
    r.gDrawTextRightJustified(String(this.Attack()), 178, y, fgColor);
    r.gDrawImg(this.IMG.Img_I_Attack, 180, y, 1);
    y += 14;

    if (this.PlayerFinisher > 0) {
      r.gDrawText('Finisher', 8, y, fgColor);
      r.gDrawTextRightJustified(String(this.Finisher()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_Final, 180, y, 1);
      y += 14;
    }
    if (this.PlayerMultiplier > 0) {
      r.gDrawText('Multiplier', 8, y, fgColor);
      r.gDrawTextRightJustified('x' + String(this.Multiplier()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_Multiplier, 180, y, 1);
      y += 14;
      r.gDrawText('Mult Duration', 8, y, fgColor);
      r.gDrawTextRightJustified(String(this.MultiplierDuration()) + 's', 178, y, fgColor);
      y += 14;
    }
    if (this.PlayerDoubleTap > 0) {
      r.gDrawText('Double tap', 8, y, fgColor);
      r.gDrawTextRightJustified(String(this.DoubleTapBonus()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_DoubleTap, 180, y, 1);
      y += 14;
    }
    if (this.PlayerTripleTap > 0) {
      r.gDrawText('Triple tap', 8, y, fgColor);
      r.gDrawTextRightJustified(String(this.TripleTapBonus()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_TripleTap, 180, y, 1);
      y += 14;
    }
  };

  GloomlingsGame.prototype.DrawGameStats = function () {
    var r = this.renderer;
    var fgColor = r.gFgColor();
    var x = 6;
    var y = 8;

    r.gDrawText('Attack', x, y, fgColor);
    r.gDrawTextRightJustified(String(this.Attack()), 178, y, fgColor);
    r.gDrawImg(this.IMG.Img_I_Attack, 180, y, 1);
    y += 14;

    if (this.PlayerFinisher > 0) {
      r.gDrawText('Finisher', x, y, fgColor);
      r.gDrawTextRightJustified(String(this.Finisher()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_Final, 180, y, 1);
      y += 14;
    }
    if (this.PlayerMultiplier > 0) {
      r.gDrawText('Multiplier', x, y, fgColor);
      r.gDrawTextRightJustified('x' + String(this.Multiplier()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_Multiplier, 180, y, 1);
      y += 14;
      r.gDrawText('Mult Duration', x, y, fgColor);
      r.gDrawTextRightJustified(String(this.MultiplierDuration()) + 's', 178, y, fgColor);
      y += 14;
    }
    if (this.PlayerDoubleTap > 0) {
      r.gDrawText('Double tap', x, y, fgColor);
      r.gDrawTextRightJustified(String(this.DoubleTapBonus()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_DoubleTap, 180, y, 1);
      y += 14;
    }
    if (this.PlayerTripleTap > 0) {
      r.gDrawText('Triple tap', x, y, fgColor);
      r.gDrawTextRightJustified(String(this.TripleTapBonus()), 178, y, fgColor);
      r.gDrawImg(this.IMG.Img_I_TripleTap, 180, y, 1);
      y += 14;
    }

    r.gDrawText('Revives used', x, y, fgColor);
    r.gDrawTextRightJustified(String(this.PlayerRevivesUsed), 178, y, fgColor);
    r.gDrawImg(this.IMG.Img_I_Heart, 180, y, 1);
    y += 14;

    r.gDrawText('Bombs used', x, y, fgColor);
    r.gDrawTextRightJustified(String(this.PlayerBombsUsed), 178, y, fgColor);
    r.gDrawImg(this.IMG.Img_I_Bomb, 180, y, 1);
    y += 14;

    r.gDrawTextCentered('Thanks for playing!', 100, 182, fgColor);
  };

  // --- Rewards & Combat Stat Tables (exact port of Game.cpp lines 1084-1268) ---

  GloomlingsGame.prototype.GrantTreasureRewards = function () {
    switch (this.TreasureOptions[this.SelectionArrowIndex]) {
      case TreasureType.Attack:
        this.PlayerAttack += (this.IsHardPath ? 2 : 1);
        this.Prefs.putInt(PREF_KEY.PLAYER_ATTACK, this.PlayerAttack);
        break;
      case TreasureType.Finisher:
        this.PlayerFinisher += (this.PlayerFinisher === 0) ? 1 : (this.IsHardPath ? 2 : 1);
        this.Prefs.putInt(PREF_KEY.PLAYER_FINISHER, this.PlayerFinisher);
        break;
      case TreasureType.Multiplier:
        this.PlayerMultiplier += (this.PlayerMultiplier === 0) ? 1 : (this.IsHardPath ? 2 : 1);
        this.Prefs.putInt(PREF_KEY.PLAYER_MULTIPLIER, this.PlayerMultiplier);
        break;
      case TreasureType.MultiplierDuration:
        this.PlayerMultiplierDuration += (this.PlayerMultiplierDuration === 0) ? 1 : (this.IsHardPath ? 2 : 1);
        this.Prefs.putInt(PREF_KEY.PLAYER_MULTIPLIER_DURATION, this.PlayerMultiplierDuration);
        break;
      case TreasureType.DoubleTapBonus:
        this.PlayerDoubleTap += (this.PlayerDoubleTap === 0) ? 1 : (this.IsHardPath ? 2 : 1);
        this.Prefs.putInt(PREF_KEY.PLAYER_DOUBLE_TAP_BONUS, this.PlayerDoubleTap);
        break;
      case TreasureType.TripleTapBonus:
        this.PlayerTripleTap += (this.PlayerTripleTap === 0) ? 1 : (this.IsHardPath ? 2 : 1);
        this.Prefs.putInt(PREF_KEY.PLAYER_TRIPLE_TAP_BONUS, this.PlayerTripleTap);
        break;
      case TreasureType.Heart:
        this.PlayerHearts += 1;
        this.Prefs.putInt(PREF_KEY.PLAYER_HEARTS, this.PlayerHearts);
        break;
      case TreasureType.Bomb:
        this.PlayerBomb = 1;
        this.Prefs.putInt(PREF_KEY.PLAYER_BOMB, this.PlayerBomb);
        break;
      case TreasureType.Crystal:
        this.PlayerCrystal = 1;
        this.Prefs.putInt(PREF_KEY.PLAYER_CRYSTAL, this.PlayerCrystal);
        break;
      case TreasureType.Ring:
        this.PlayerRing = 1;
        this.Prefs.putInt(PREF_KEY.PLAYER_RING, this.PlayerRing);
        break;
    }
  };

  GloomlingsGame.prototype.IsMaxAttack = function () {
    return this.PlayerAttack >= 11;
  };

  GloomlingsGame.prototype.Attack = function (levelOffset) {
    var offset = levelOffset || 0;
    switch (this.PlayerAttack + offset) {
      case 0: return 8;
      case 1: return 12;
      case 2: return 18;
      case 3: return 26;
      case 4: return 36;
      case 5: return 50;
      case 6: return 70;
      case 7: return 95;
      case 8: return 125;
      case 9: return 165;
      case 10: return 225;
      default: return 300;
    }
  };

  GloomlingsGame.prototype.IsMaxFinisher = function () {
    return this.PlayerFinisher >= 9;
  };

  GloomlingsGame.prototype.Finisher = function (levelOffset) {
    var offset = levelOffset || 0;
    switch (this.PlayerFinisher + offset) {
      case 0: return 0;
      case 1: return 200;
      case 2: return 750;
      case 3: return 2200;
      case 4: return 6000;
      case 5: return 15000;
      case 6: return 40000;
      case 7: return 100000;
      case 8: return 170000;
      default: return 300000;
    }
  };

  GloomlingsGame.prototype.IsMaxMultiplier = function () {
    return this.PlayerMultiplier >= 8;
  };

  GloomlingsGame.prototype.Multiplier = function (levelOffset) {
    var offset = levelOffset || 0;
    switch (this.PlayerMultiplier + offset) {
      case 0: return 1;
      case 1: return 5;
      case 2: return 10;
      case 3: return 18;
      case 4: return 32;
      case 5: return 55;
      case 6: return 90;
      case 7: return 150;
      default: return 250;
    }
  };

  GloomlingsGame.prototype.IsMaxMultiplierDuration = function () {
    return this.PlayerMultiplierDuration >= 7;
  };

  GloomlingsGame.prototype.MultiplierDuration = function (levelOffset) {
    var offset = levelOffset || 0;
    switch (this.PlayerMultiplierDuration + offset) {
      case 0: return 5;
      case 1: return 10;
      case 2: return 15;
      case 3: return 25;
      case 4: return 40;
      case 5: return 60;
      case 6: return 90;
      default: return 150;
    }
  };

  GloomlingsGame.prototype.IsMaxDoubleTapBonus = function () {
    return this.PlayerDoubleTap >= 10;
  };

  GloomlingsGame.prototype.DoubleTapBonus = function (levelOffset) {
    var offset = levelOffset || 0;
    switch (this.PlayerDoubleTap + offset) {
      case 0: return 0;
      case 1: return 5;
      case 2: return 10;
      case 3: return 20;
      case 4: return 40;
      case 5: return 100;
      case 6: return 200;
      case 7: return 500;
      case 8: return 1000;
      case 9: return 2000;
      default: return 5000;
    }
  };

  GloomlingsGame.prototype.IsMaxTripleTapBonus = function () {
    return this.PlayerTripleTap >= 10;
  };

  GloomlingsGame.prototype.TripleTapBonus = function (levelOffset) {
    var offset = levelOffset || 0;
    switch (this.PlayerTripleTap + offset) {
      case 0: return 0;
      case 1: return 6;
      case 2: return 15;
      case 3: return 30;
      case 4: return 60;
      case 5: return 150;
      case 6: return 300;
      case 7: return 800;
      case 8: return 1800;
      case 9: return 4000;
      default: return 7500;
    }
  };

  GloomlingsGame.prototype.DebugFakeSeconds = function (day) {
    switch (day) {
      case 1: return 3;
      case 2: return 10;
      case 3: return 20;
      case 4: return 30;
      case 5: return 50;
      case 6: return 70;
      case 7: return 90;
      case 8: return 110;
      case 9: return 130;
      case 10: return 180;
      case 11: return 180;
      case 12: return 200;
      case 13: return 220;
      case 14: return 240;
      case 15: return 260;
      case 16: return 280;
      case 17: return 300;
      case 18: return 325;
      case 19: return 350;
      case 20: return 400;
      default: return 0;
    }
  };

  // --- Selection Arrow & Reset Helpers (exact port of Game.cpp lines 1270-1329) ---

  GloomlingsGame.prototype.GetSelectionArrowX = function () {
    if (this.SelectionArrowIndex === 0) {
      return 28;
    } else if (this.SelectionArrowIndex === 1) {
      return 84;
    } else if (this.SelectionArrowIndex === 2) {
      return 140;
    }
    return 28;
  };

  GloomlingsGame.prototype.MoveSelectionArrow = function () {
    var r = this.renderer;
    r.startWrite();
    r.gDrawRect(this.GetSelectionArrowX(), 130, 32, 32, r.gBgColor());
    this.SelectionArrowIndex = (this.SelectionArrowIndex + 1) % 3;
    this.Prefs.putInt(PREF_KEY.SELECTION_ARROW_INDEX, this.SelectionArrowIndex);
    r.gDrawImg(this.IMG.Img_G_SelectionArrow, this.GetSelectionArrowX(), 130, 1);
    r.endWrite();
  };

  GloomlingsGame.prototype.ResetForNewGame = function () {
    this.PlayerDay = 1;
    this.PlayerAttack = 0;
    this.PlayerFinisher = 0;
    this.PlayerMultiplier = 0;
    this.PlayerMultiplierDuration = 0;
    this.PlayerDoubleTap = 0;
    this.PlayerTripleTap = 0;
    this.PlayerHearts = 1;
    this.PlayerBomb = 0;
    this.PlayerCrystal = 0;
    this.PlayerRing = 0;
    this.PlayerBombsUsed = 0;
    this.PlayerRevivesUsed = 0;
    this.HadHardPath = true;
    this.IsHardPath = false;
    this.TotalGameAttack = 0;
    this.StateStep = 0;
  };

  GloomlingsGame.prototype.ResetAllPrefs = function () {
    this.Prefs.clear();
    this.Prefs.putInt(PREF_KEY.STATE_STEP, 0);
    this.Prefs.putInt(PREF_KEY.CLICK_COUNT, 0);
    this.Prefs.putInt(PREF_KEY.CLICK_COUNT_MULT, 0);
    this.Prefs.putInt(PREF_KEY.DOUBLE_TAP_COUNT, 0);
    this.Prefs.putInt(PREF_KEY.TRIPLE_TAP_COUNT, 0);
    this.Prefs.putInt(PREF_KEY.CURRENT_ENEMY_INDEX, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_DAY, 1);
    this.Prefs.putInt(PREF_KEY.PLAYER_ATTACK, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_FINISHER, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_MULTIPLIER, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_MULTIPLIER_DURATION, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_DOUBLE_TAP_BONUS, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_TRIPLE_TAP_BONUS, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_HEARTS, this.PlayerHearts);
    this.Prefs.putInt(PREF_KEY.SELECTION_ARROW_INDEX, 0);
    this.Prefs.putInt(PREF_KEY.PATH_OPTION_0, 0);
    this.Prefs.putInt(PREF_KEY.PATH_OPTION_1, 0);
    this.Prefs.putInt(PREF_KEY.PATH_OPTION_2, 0);
    this.Prefs.putInt(PREF_KEY.PATH_IMAGES_0, 0);
    this.Prefs.putInt(PREF_KEY.PATH_IMAGES_1, 0);
    this.Prefs.putInt(PREF_KEY.PATH_IMAGES_2, 0);
    this.Prefs.putInt(PREF_KEY.BATTLE_TOTAL, 0);
    this.Prefs.putInt(PREF_KEY.TREASURE_OPTION_0, 0);
    this.Prefs.putInt(PREF_KEY.TREASURE_OPTION_1, 0);
    this.Prefs.putInt(PREF_KEY.TREASURE_OPTION_2, 0);
    this.Prefs.putBool(PREF_KEY.HAD_HARD_PATH, true);
    this.Prefs.putBool(PREF_KEY.IS_HARD_PATH, false);
    this.Prefs.putInt(PREF_KEY.TOTAL_GAME_ATTACK, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_BOMB, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_CRYSTAL, 0);
    this.Prefs.putInt(PREF_KEY.PLAYER_RING, 0);
    this.Prefs.putInt(PREF_KEY.BOMBS_USED, 0);
    this.Prefs.putInt(PREF_KEY.REVIVES_USED, 0);
  };

  global.GloomlingsGame = GloomlingsGame;
})(typeof window !== 'undefined' ? window : globalThis);
