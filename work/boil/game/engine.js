(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var api = factory();
    root.BoilBigNumber = api.BigNumber;
    root.BoilConstants = api.Constants;
    root.BoilEngine = api.BoilEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // =========================================================================
  // Constants & Enums (1:1 with Clicker_01 C++)
  // =========================================================================

  var GameState = {
    INTRO: 'intro',
    GAME: 'game',
    MENU: 'menu',
    END: 'end',
    CHECKPOINT: 'checkpoint',
  };

  var ItemType = {
    BURGER: 0,
    STOVE: 1,
    COW: 2,
    CAR: 3,
    METHANE_LEAK: 4,
    GPU: 5,
    AIRPLANE: 6,
    HIGHWAY: 7,
    CEMENT_PLANT: 8,
    COAL_PLANT: 9,
    DATA_CENTER: 10,
    NUM: 11,
  };

  var ImgType = {
    IconBurger: 'IconBurger',
    IconStove: 'IconStove',
    IconCow: 'IconCow',
    IconCar: 'IconCar',
    IconMethane: 'IconMethane',
    IconGpu: 'IconGpu',
    IconAirplane: 'IconAirplane',
    IconHighway: 'IconHighway',
    IconCement: 'IconCement',
    IconCoal: 'IconCoal',
    IconData: 'IconData',

    GameBg1: 'GameBg1',
    GameBg2: 'GameBg2',
    GameBg3: 'GameBg3',
    GameBg4: 'GameBg4',
    GameBg5: 'GameBg5',

    OceanBar: 'OceanBar',
    SteamBar: 'SteamBar',
    SteamBarDps: 'SteamBarDps',
    GameItemBg: 'GameItemBg',
    GameItemVertBg: 'GameItemVertBg',
    GameItemBgAccent: 'GameItemBgAccent',

    MenuInactive: 'MenuInactive',
    MenuActive: 'MenuActive',
    MenuUp: 'MenuUp',
    MenuClose: 'MenuClose',
    MenuDown: 'MenuDown',
    MenuBg: 'MenuBg',
    MenuDescBg: 'MenuDescBg',
    MenuDescArrow: 'MenuDescArrow',
    MenuItemBg: 'MenuItemBg',
    MenuItemSelectBg: 'MenuItemSelectBg',
    MenuSliderBg: 'MenuSliderBg',
    MenuSliderKnob: 'MenuSliderKnob',
  };

  var DigitType = {
    NORM: 'norm',
    ACCENT: 'accent',
    NO: 'no',
    SOFT: 'soft',
  };

  var Colors = {
    COLOR_BASE: 0x436e,
    COLOR_BASE_ACCENT: 0x5491,
    COLOR_ACCENT: 0xee09,
    COLOR_BAD: 0xe062,
    COLOR_SOFT: 0x6db5,
    TFT_WHITE: 0xffff,
    TFT_BLACK: 0x0000,
  };

  var ITEM_ICON_MAP = [
    ImgType.IconBurger,
    ImgType.IconStove,
    ImgType.IconCow,
    ImgType.IconCar,
    ImgType.IconMethane,
    ImgType.IconGpu,
    ImgType.IconAirplane,
    ImgType.IconHighway,
    ImgType.IconCement,
    ImgType.IconCoal,
    ImgType.IconData,
  ];

  var SAVE_KEYS = [
    'Burger',
    'Stove',
    'Cow',
    'Car',
    'Methane',
    'Gpu',
    'Airplane',
    'Highway',
    'CementPlant',
    'CoalPlant',
    'DataCenter',
  ];

  var NUM_MAX_DIGITS = 35;
  var DEFAULT_STORAGE_KEY = 'boil_save_v1';
  var HOLD_THRESHOLD_MS = 350;

  // =========================================================================
  // BigNumber — Exact GNU bc / Arduino BigNumber fixed-point (scale = 2)
  // Stores value * 100n as a signed BigInt, truncating toward zero on
  // construction, multiplication, division, and pow (matching BigNumber.cpp).
  // =========================================================================

  var SCALE_FACTOR = 100n;

  function BigNumber(value) {
    if (value instanceof BigNumber) {
      this._v = value._v;
      return;
    }
    if (typeof value === 'bigint') {
      this._v = value * SCALE_FACTOR;
      return;
    }
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        this._v = 0n;
        return;
      }
      if (Number.isInteger(value)) {
        this._v = BigInt(value) * SCALE_FACTOR;
        return;
      }
      this._v = parseDecimalToScaled(String(value));
      return;
    }
    if (typeof value === 'string') {
      this._v = parseDecimalToScaled(value);
      return;
    }
    this._v = 0n;
  }

  function BigNumberFromRaw(rawBigInt) {
    var bn = Object.create(BigNumber.prototype);
    bn._v = rawBigInt;
    return bn;
  }

  function parseDecimalToScaled(str) {
    if (typeof str !== 'string') return 0n;
    var s = str.trim();
    if (!s) return 0n;

    var neg = false;
    if (s[0] === '-') {
      neg = true;
      s = s.slice(1);
    } else if (s[0] === '+') {
      s = s.slice(1);
    }

    var dot = s.indexOf('.');
    var intPart = dot === -1 ? s : s.slice(0, dot);
    var fracPart = dot === -1 ? '' : s.slice(dot + 1);

    // Strip any non-digits defensively
    intPart = intPart.replace(/[^0-9]/g, '') || '0';
    fracPart = fracPart.replace(/[^0-9]/g, '');

    // GNU bc_str2num with scale = 2 truncates fractional digits past 2 places
    if (fracPart.length > 2) {
      fracPart = fracPart.slice(0, 2);
    } else {
      while (fracPart.length < 2) fracPart += '0';
    }

    var raw = BigInt(intPart) * SCALE_FACTOR + BigInt(fracPart);
    return neg ? -raw : raw;
  }

  BigNumber.from = function (val) {
    return val instanceof BigNumber ? val : new BigNumber(val);
  };

  BigNumber.prototype.clone = function () {
    return BigNumberFromRaw(this._v);
  };

  BigNumber.prototype.add = function (other) {
    var b = BigNumber.from(other);
    return BigNumberFromRaw(this._v + b._v);
  };

  BigNumber.prototype.sub = function (other) {
    var b = BigNumber.from(other);
    return BigNumberFromRaw(this._v - b._v);
  };

  BigNumber.prototype.mul = function (other) {
    var b = BigNumber.from(other);
    // BigInt division truncates toward zero, matching bc_multiply at scale = 2
    return BigNumberFromRaw((this._v * b._v) / SCALE_FACTOR);
  };

  BigNumber.prototype.div = function (other) {
    var b = BigNumber.from(other);
    if (b._v === 0n) return BigNumberFromRaw(0n);
    return BigNumberFromRaw((this._v * SCALE_FACTOR) / b._v);
  };

  BigNumber.prototype.pow = function (exp) {
    var e = exp instanceof BigNumber ? exp.toInt() : Math.trunc(Number(exp));
    if (e <= 0) return BigNumberFromRaw(SCALE_FACTOR); // 1.00
    if (e === 1) return BigNumberFromRaw(this._v);
    // Exact GNU bc_raise(base, e, scale=2): full precision raised then truncated to scale 2
    var num = this._v ** BigInt(e);
    var den = SCALE_FACTOR ** BigInt(e - 1);
    return BigNumberFromRaw(num / den);
  };

  BigNumber.prototype.cmp = function (other) {
    var b = BigNumber.from(other);
    if (this._v < b._v) return -1;
    if (this._v > b._v) return 1;
    return 0;
  };

  BigNumber.prototype.gt = function (other) { return this.cmp(other) > 0; };
  BigNumber.prototype.gte = function (other) { return this.cmp(other) >= 0; };
  BigNumber.prototype.lt = function (other) { return this.cmp(other) < 0; };
  BigNumber.prototype.lte = function (other) { return this.cmp(other) <= 0; };
  BigNumber.prototype.eq = function (other) { return this.cmp(other) === 0; };

  BigNumber.prototype.toInt = function () {
    return Number(this._v / SCALE_FACTOR);
  };

  BigNumber.prototype.toIntString = function () {
    var neg = this._v < 0n;
    var abs = neg ? -this._v : this._v;
    var intVal = abs / SCALE_FACTOR;
    return (neg && intVal > 0n ? '-' : '') + intVal.toString();
  };

  BigNumber.prototype.toString = function () {
    var neg = this._v < 0n;
    var abs = neg ? -this._v : this._v;
    var intPart = (abs / SCALE_FACTOR).toString();
    var fracNum = Number(abs % SCALE_FACTOR);
    var fracPart = fracNum < 10 ? '0' + fracNum : String(fracNum);
    return (neg ? '-' : '') + intPart + '.' + fracPart;
  };

  // =========================================================================
  // NumberModel (Number.h / Number.cpp)
  // =========================================================================

  function NumberModel() {
    this.num = new BigNumber(0);
    this.totalNum = new BigNumber(0);
    this.ten = new BigNumber(10);
    this.million = new BigNumber('1000000');
    this.billion = new BigNumber('1000000000');
    this.trillion = new BigNumber('1000000000000');
    this.quadrillion = new BigNumber('1000000000000000');
    this.sextillion = new BigNumber('1000000000000000000');
    this.bg2 = new BigNumber('1000000');
    this.bg3 = new BigNumber('10000000000000');
    this.bg4 = new BigNumber('10000000000000000000');
    this.fullCount = new BigNumber('26450250000000000000000000');

    this.numArray = new Array(NUM_MAX_DIGITS).fill(0);
    this.numDigits = 0;
    this.totalNumArray = new Array(NUM_MAX_DIGITS).fill(0);
    this.totalNumDigits = 0;
    this.lastNumDigitsDrawn = 0;
    this.dirtyDraw = false;
    this.dirtyThisFrame = false;
    this.full = false;
    this.cowMult = 1;
    this.airplaneMult = 1;
  }

  NumberModel.prototype.initFromFile = function (countStr, totalStr) {
    this.num = new BigNumber(countStr);
    this.totalNum = new BigNumber(totalStr);
    if (this.num.gt(this.fullCount)) this.num = this.fullCount.clone();
    if (this.totalNum.gt(this.fullCount)) this.totalNum = this.fullCount.clone();
    this.refreshNumArray();
  };

  NumberModel.prototype.getGameBackground = function () {
    if (this.totalNum.gte(this.fullCount)) return 5;
    if (this.totalNum.gte(this.bg4)) return 4;
    if (this.totalNum.gte(this.bg3)) return 3;
    if (this.totalNum.gte(this.bg2)) return 2;
    return 1;
  };

  NumberModel.prototype.isLargerThanOrEqual = function (bn) {
    return this.num.gte(bn);
  };

  NumberModel.prototype.isTotalNumberLargerThanOrEqual = function (bn) {
    return this.totalNum.gte(bn);
  };

  NumberModel.prototype.add = function (bn) {
    var scaled = BigNumber.from(bn).mul(this.cowMult).mul(this.airplaneMult);
    this.num = this.num.add(scaled);
    if (this.num.gt(this.fullCount)) {
      this.num = this.fullCount.clone();
    }
    this.totalNum = this.totalNum.add(scaled);
    if (this.totalNum.gt(this.fullCount)) {
      this.totalNum = this.fullCount.clone();
      this.full = true;
    }
    this.markDirty();
    return scaled;
  };

  NumberModel.prototype.subtract = function (bn) {
    this.num = this.num.sub(bn);
    this.markDirty();
  };

  NumberModel.prototype.debugMult = function () {
    this.num = this.num.mul(this.ten);
    if (this.num.gt(this.fullCount)) {
      this.num = this.fullCount.clone();
    }
    this.totalNum = this.totalNum.mul(this.ten);
    if (this.totalNum.gt(this.fullCount)) {
      this.totalNum = this.fullCount.clone();
      this.full = true;
    }
    this.markDirty();
  };

  NumberModel.prototype.refreshNumArray = function () {
    this.numDigits = 0;
    this.totalNumDigits = 0;
    for (var i = 0; i < NUM_MAX_DIGITS; ++i) {
      this.numArray[i] = 0;
      this.totalNumArray[i] = 0;
    }

    var numIntStr = this.num.toIntString();
    var numLen = Math.min(numIntStr.length, NUM_MAX_DIGITS);
    for (var j = 0; j < numLen; ++j) {
      this.numArray[numLen - j - 1] = numIntStr.charCodeAt(j) - 48;
      ++this.numDigits;
    }

    var totalIntStr = this.totalNum.toIntString();
    var totalLen = Math.min(totalIntStr.length, NUM_MAX_DIGITS);
    for (var k = 0; k < totalLen; ++k) {
      this.totalNumArray[totalLen - k - 1] = totalIntStr.charCodeAt(k) - 48;
      ++this.totalNumDigits;
    }

    this.dirtyDraw = false;
  };

  NumberModel.prototype.markDirty = function () {
    this.dirtyDraw = true;
    this.dirtyThisFrame = true;
  };

  // =========================================================================
  // DataModel (Data.h / Data.cpp)
  // =========================================================================

  function createItemData(name, desc, unlockDesc, baseCost, multiplier, unlockCount, prevIndex, amount, maxCount) {
    return {
      name: name,
      desc: desc,
      unlockDesc: unlockDesc,
      baseCost: new BigNumber(baseCost),
      multiplier: new BigNumber(multiplier),
      maxCount: maxCount !== undefined ? maxCount : -1,
      unlocked: false,
      numRequiredForUnlock: new BigNumber(unlockCount),
      prevIndexRequiredForUnlock: prevIndex,
      amount: new BigNumber(amount),
    };
  }

  function DataModel(numberModel) {
    this.number = numberModel;
    this.items = [];
    this.anyUnlocked = false;
    this.init();
  }

  DataModel.prototype.init = function () {
    this.items = [
      createItemData('BURGER', 'ONE MORE DROP BOILS EACH PRESS', 'Eat more meat',
        20, '1.025', 20, -1, 1, -1),
      createItemData('GAS STOVE', 'DROPS BOIL AT A CONSTANT RATE', 'A slow boil',
        500, '1.07', 150, ItemType.BURGER, 15, -1),
      createItemData('COW', 'PRESS IN SEQUENCE FOR MULTIPLIERS', 'Those burps add up',
        10000, '15.0', 5000, ItemType.STOVE, 1, 4),
      createItemData('CAR', 'MANY DROPS BOIL EACH PRESS', "The gas kinds are best for boilin'",
        2000000, '1.025', 1000000, ItemType.COW, 100000, -1),
      createItemData('METHANE LEAK', 'DROPS BOIL AT A CONSTANT RATE', 'A steady boil',
        '300000000', '1.07', '150000000', ItemType.CAR, '15000000', -1),
      createItemData('NVIDIA HGX B200', 'GALLONS BOIL EACH PRESS', 'Top of the line at time of writing',
        '200000000000', '1.025', '100000000000', ItemType.METHANE_LEAK, '10000000000', -1),
      createItemData('AIRPLANE', 'PRESS IN SEQUENCE FOR MULTIPLIERS', 'Private plane gas is a tax write off',
        '50000000000000', '15.0', '25000000000000', ItemType.GPU, 1, 4),
      createItemData('HIGHWAY', 'DROPS BOIL AT A CONSTANT RATE', 'An aggressive boil',
        '2000000000000000', '1.07', '1000000000000000', ItemType.AIRPLANE, '100000000000000', -1),
      createItemData('CEMENT PLANT', 'DROPS BOIL AT A CONSTANT RATE', 'A relentless boil',
        '30000000000000000', '1.07', '15000000000000000', ItemType.HIGHWAY, '1500000000000000', -1),
      createItemData('COAL PLANT', 'LAKES BOIL EACH PRESS', 'Because nuclear is unsafe',
        '20000000000000000000', '1.025', '10000000000000000000', ItemType.CEMENT_PLANT, '1000000000000000000', -1),
      createItemData('DATA CENTER', 'DROPS BOIL AT A CONSTANT RATE', 'The nail in the coffin',
        '300000000000000000000', '1.07', '150000000000000000000', ItemType.COAL_PLANT, '15000000000000000000', -1),
    ];
    this.anyUnlocked = false;
  };

  DataModel.prototype.checkForNewUnlocks = function () {
    var done = false;
    var newlyUnlocked = [];
    while (!done) {
      done = true;
      for (var i = 0; i < ItemType.NUM; ++i) {
        if (!this.items[i].unlocked) {
          if (this.number.isTotalNumberLargerThanOrEqual(this.items[i].numRequiredForUnlock)) {
            var unlockIndex = this.items[i].prevIndexRequiredForUnlock;
            if (unlockIndex === -1 || this.items[unlockIndex].unlocked) {
              this.items[i].unlocked = true;
              this.anyUnlocked = true;
              newlyUnlocked.push(i);
              done = false;
            }
          }
        }
      }
    }
    return newlyUnlocked;
  };

  // =========================================================================
  // NumberPerSecond (NumberPerSecond.h / NumberPerSecond.cpp)
  // =========================================================================

  function NumberPerSecond(itemIndex, inventory, numberModel) {
    this.itemIndex = itemIndex;
    this.inventory = inventory;
    this.number = numberModel;
    this.timer = 0;
  }

  NumberPerSecond.prototype.reset = function () {
    this.timer = 0;
  };

  NumberPerSecond.prototype.update = function (dt) {
    this.timer -= dt;
    while (this.timer <= 0) {
      var amt = this.inventory.getItemDps(this.itemIndex, 0);
      this.timer += 1000;
      this.number.add(amt);
    }
  };

  // =========================================================================
  // BurstManager (BurstManager.h / BurstManager.cpp)
  // Rhythm sequence timing multiplier for Cow (3 beats) & Airplane (4 beats)
  // =========================================================================

  var BurstState = {
    READY: 'ready',
    RUNNING: 'running',
    FAIL: 'fail',
    SUCCESS: 'success',
  };

  function BurstManager(type, engine) {
    this.engine = engine;
    this.type = type;
    this.duration = 2000;
    this.markBuffer = 100;

    this.baseY = 240 - 2 - 20; // 218
    this.sequenceY = this.baseY - 110; // 108
    this.textX = 100 - 6; // 94
    this.textY = 240 - 2 - 20; // 218

    if (type === ItemType.COW) {
      this.baseX = 6;
      this.sequenceX = this.baseX + 100; // 106
      this.successDuration = 8000;
      this.successDurationScalar = 1000;
    } else {
      this.baseX = 320 - 100 - 6; // 214
      this.sequenceX = 320 - 100 - 6 - 20; // 194
      this.successDuration = 12000;
      this.successDurationScalar = 1000;
    }

    this.cowMarks = [0, 500, 1500];
    this.cowPos = [
      this.getPositionFromTime(this.cowMarks[0]),
      this.getPositionFromTime(this.cowMarks[1]),
      this.getPositionFromTime(this.cowMarks[2]),
    ];

    this.airplaneMarks = [0, 200, 1600, 1800];
    this.airplanePos = [
      this.getPositionFromTime(this.airplaneMarks[0]),
      this.getPositionFromTime(this.airplaneMarks[1]),
      this.getPositionFromTime(this.airplaneMarks[2]),
      this.getPositionFromTime(this.airplaneMarks[3]),
    ];

    this.cowMarksValid = [false, false, false];
    this.airplaneMarksValid = [false, false, false, false];
    this.timer = 0;
    this.currentState = BurstState.READY;
    this.failPos = -1;
    this.drawDirty = true;
    this.successTimer = 0;
  }

  BurstManager.prototype.reset = function () {
    this.cowMarksValid = [false, false, false];
    this.airplaneMarksValid = [false, false, false, false];
    this.timer = 0;
    this.drawDirty = true;
  };

  BurstManager.prototype.hardReset = function () {
    this.currentState = BurstState.READY;
    this.failPos = -1;
    this.successTimer = 0;
    this.reset();
  };

  BurstManager.prototype.getImgType = function () {
    return this.type !== ItemType.COW ? ImgType.IconAirplane : ImgType.IconCow;
  };

  BurstManager.prototype.getPositionFromTime = function (time) {
    var maxDist = 100;
    var distToTimeRatio = maxDist / this.duration;
    return Math.trunc(time * distToTimeRatio) + 15;
  };

  BurstManager.prototype.isSuccessful = function () {
    if (this.type === ItemType.COW) {
      return this.cowMarksValid[1] && this.cowMarksValid[2];
    }
    return this.airplaneMarksValid[1] && this.airplaneMarksValid[2] && this.airplaneMarksValid[3];
  };

  BurstManager.prototype.update = function (dt) {
    var r = this.engine.renderer;
    var inv = this.engine.inventory;
    var num = this.engine.number;

    if (this.currentState === BurstState.SUCCESS) {
      this.successTimer -= dt;
      if (this.successTimer <= 0) {
        this.currentState = BurstState.READY;
        if (this.type === ItemType.COW) {
          num.cowMult = 1;
        } else {
          num.airplaneMult = 1;
        }
        this.reset();

        if (this.engine.state === GameState.GAME && r) {
          r.drawImg(ImgType.GameItemBg, this.baseX, this.baseY);
          r.drawNumberRightJustified(this.baseX + this.textX - 10, this.baseY + 4, inv.getItemDps(this.type, 0).toInt(), DigitType.NORM);
          r.drawText('x', this.baseX + this.textX - 6, this.baseY, Colors.TFT_WHITE);
          r.drawImg(this.getImgType(), this.baseX + 4, this.baseY + 4);
        }
      }
    } else if (this.currentState === BurstState.RUNNING) {
      this.timer += dt;
      if (this.timer >= this.duration) {
        if (this.isSuccessful()) {
          this.currentState = BurstState.SUCCESS;
          var itemDps = inv.getItemDps(this.type, 0).toInt();
          this.successTimer = this.successDuration + itemDps * this.successDurationScalar;
          if (this.type === ItemType.COW) {
            num.cowMult = itemDps;
          } else {
            num.airplaneMult = itemDps;
          }

          if (this.engine.state === GameState.GAME && r) {
            r.drawImg(ImgType.GameItemBgAccent, this.baseX, this.baseY);
            r.drawNumberRightJustified(this.baseX + this.textX - 10, this.baseY + 4, itemDps, DigitType.ACCENT);
            r.drawText('x', this.baseX + this.textX - 6, this.baseY, Colors.COLOR_ACCENT);
            r.drawImg(this.getImgType(), this.baseX + 4, this.baseY + 4);
          }

          this.engine._emit('onBurstResult', {
            type: this.type === ItemType.COW ? 'cow' : 'airplane',
            success: true,
            mult: itemDps,
          });
        } else {
          this.currentState = BurstState.FAIL;
          this.failPos = -1;
          this.engine._emit('onBurstResult', {
            type: this.type === ItemType.COW ? 'cow' : 'airplane',
            success: false,
            mult: 1,
          });
        }
        this.drawDirty = true;
      }
    }
  };

  BurstManager.prototype.updateInput = function () {
    if (this.currentState === BurstState.SUCCESS) {
      return;
    } else if (this.currentState === BurstState.READY) {
      if (this.engine.mainClicked) {
        this.currentState = BurstState.RUNNING;
        this.reset();
        this.cowMarksValid[0] = true;
        this.airplaneMarksValid[0] = true;
      }
    } else if (this.currentState === BurstState.RUNNING) {
      if (this.engine.mainClicked) {
        this.updateRunningInput();
        this.drawDirty = true;
      }
    } else if (this.currentState === BurstState.FAIL) {
      if (this.engine.mainClicked) {
        this.currentState = BurstState.READY;
        this.reset();
      }
    }
  };

  BurstManager.prototype.updateRunningInput = function () {
    if (this.type === ItemType.COW) {
      if (this.timer > this.cowMarks[1] - this.markBuffer && this.timer < this.cowMarks[1] + this.markBuffer) {
        this.cowMarksValid[1] = true;
      } else if (this.timer > this.cowMarks[2] - this.markBuffer && this.timer < this.cowMarks[2] + this.markBuffer) {
        this.cowMarksValid[2] = true;
        this.timer = this.duration;
      } else {
        this.currentState = BurstState.FAIL;
        this.failPos = this.getPositionFromTime(this.timer);
        this.engine._emit('onBurstResult', { type: 'cow', success: false, mult: 1 });
      }
    } else {
      if (this.timer > this.airplaneMarks[1] - this.markBuffer && this.timer < this.airplaneMarks[1] + this.markBuffer) {
        this.airplaneMarksValid[1] = true;
      } else if (this.timer > this.airplaneMarks[2] - this.markBuffer && this.timer < this.airplaneMarks[2] + this.markBuffer) {
        this.airplaneMarksValid[2] = true;
      } else if (this.timer > this.airplaneMarks[3] - this.markBuffer && this.timer < this.airplaneMarks[3] + this.markBuffer) {
        this.airplaneMarksValid[3] = true;
        this.timer = this.duration;
      } else {
        this.currentState = BurstState.FAIL;
        this.failPos = this.getPositionFromTime(this.timer);
        this.engine._emit('onBurstResult', { type: 'airplane', success: false, mult: 1 });
      }
    }
  };

  BurstManager.prototype.drawBase = function () {
    var r = this.engine.renderer;
    if (!r) return;
    var dpsInt = this.engine.inventory.getItemDps(this.type, 0).toInt();

    r.drawImg(ImgType.GameItemVertBg, this.sequenceX, this.sequenceY);
    if (this.currentState === BurstState.SUCCESS) {
      r.drawImg(ImgType.GameItemBgAccent, this.baseX, this.baseY);
      r.drawNumberRightJustified(this.baseX + this.textX - 10, this.baseY + 4, dpsInt, DigitType.ACCENT);
      r.drawText('x', this.baseX + this.textX - 6, this.baseY, Colors.COLOR_ACCENT);
      this.drawSequence(Colors.COLOR_ACCENT);
    } else {
      r.drawImg(ImgType.GameItemBg, this.baseX, this.baseY);
      r.drawNumberRightJustified(this.baseX + this.textX - 10, this.baseY + 4, dpsInt, DigitType.NORM);
      r.drawText('x', this.baseX + this.textX - 6, this.baseY, Colors.TFT_WHITE);
      this.drawSequence(Colors.COLOR_BASE_ACCENT);
      if (this.currentState === BurstState.RUNNING) {
        this.drawRunning();
      } else if (this.currentState === BurstState.FAIL) {
        this.drawSequence(Colors.COLOR_BAD);
        if (this.failPos > 0) {
          this.drawMark(this.failPos, Colors.COLOR_ACCENT);
        }
      }
    }
    r.drawImg(this.getImgType(), this.baseX + 4, this.baseY + 4);
  };

  BurstManager.prototype.drawIncremental = function () {
    if (!this.drawDirty) return;
    var r = this.engine.renderer;
    if (!r) return;

    if (this.currentState === BurstState.READY) {
      r.drawImg(ImgType.GameItemVertBg, this.sequenceX, this.sequenceY);
      this.drawSequence(Colors.COLOR_BASE_ACCENT);
    } else if (this.currentState === BurstState.RUNNING) {
      this.drawRunning();
    } else if (this.currentState === BurstState.FAIL) {
      this.drawSequence(Colors.COLOR_BAD);
      if (this.failPos > 0) {
        this.drawMark(this.failPos, Colors.COLOR_ACCENT);
      }
    } else if (this.currentState === BurstState.SUCCESS) {
      this.drawSequence(Colors.COLOR_ACCENT);
    }
    this.drawDirty = false;
  };

  BurstManager.prototype.drawRunning = function () {
    if (this.type === ItemType.COW) {
      for (var i = 0; i < 3; ++i) {
        if (this.cowMarksValid[i]) {
          this.drawMark(this.cowPos[i], Colors.COLOR_ACCENT);
        }
      }
    } else {
      for (var j = 0; j < 4; ++j) {
        if (this.airplaneMarksValid[j]) {
          this.drawMark(this.airplanePos[j], Colors.COLOR_ACCENT);
        }
      }
    }
  };

  BurstManager.prototype.drawSequence = function (color) {
    if (this.type === ItemType.COW) {
      this.drawMark(this.cowPos[0], color);
      this.drawMark(this.cowPos[1], color);
      this.drawMark(this.cowPos[2], color);
    } else {
      this.drawMark(this.airplanePos[0], color);
      this.drawMark(this.airplanePos[1], color);
      this.drawMark(this.airplanePos[2], color);
      this.drawMark(this.airplanePos[3], color);
    }
  };

  BurstManager.prototype.drawMark = function (pos, color) {
    var r = this.engine.renderer;
    if (!r) return;
    r.drawCircle(this.sequenceX + 10, this.sequenceY + pos, 6, color);
  };

  // =========================================================================
  // InventoryModel (Inventory.h / Inventory.cpp)
  // =========================================================================

  function InventoryModel(engine) {
    this.engine = engine;
    this.itemCounts = new Array(ItemType.NUM).fill(0);
    this.perClick = new BigNumber(1);

    this.stoves = new NumberPerSecond(ItemType.STOVE, this, engine.number);
    this.leaks = new NumberPerSecond(ItemType.METHANE_LEAK, this, engine.number);
    this.highways = new NumberPerSecond(ItemType.HIGHWAY, this, engine.number);
    this.cementPlants = new NumberPerSecond(ItemType.CEMENT_PLANT, this, engine.number);
    this.dataCenters = new NumberPerSecond(ItemType.DATA_CENTER, this, engine.number);

    this.cows = new BurstManager(ItemType.COW, engine);
    this.airplanes = new BurstManager(ItemType.AIRPLANE, engine);
  }

  InventoryModel.prototype.getItemDps = function (itemIndex, projection) {
    var retValue = new BigNumber(0);
    var count = this.itemCounts[itemIndex] + (projection || 0);
    if (count > 0) {
      retValue = this.engine.data.items[itemIndex].amount.mul(count);
    }
    if (itemIndex === ItemType.COW || itemIndex === ItemType.AIRPLANE) {
      retValue = retValue.add(1);
    }
    return retValue;
  };

  InventoryModel.prototype.getItemDpsString = function (itemIndex, projection) {
    return this.stringFromBigNumber(this.getItemDps(itemIndex, projection));
  };

  InventoryModel.prototype.getNextItemCost = function (itemIndex) {
    var item = this.engine.data.items[itemIndex];
    var numInInventory = this.itemCounts[itemIndex];
    if (item.maxCount > 0 && numInInventory >= item.maxCount) {
      return new BigNumber(-1);
    }
    var mult = item.multiplier.pow(numInInventory);
    return item.baseCost.mul(mult);
  };

  InventoryModel.prototype.stringFromBigNumber = function (bn) {
    var num = BigNumber.from(bn);
    var n = this.engine.number;
    if (num.gte(n.sextillion)) {
      return num.div(n.sextillion).toString() + ' S';
    } else if (num.gte(n.quadrillion)) {
      return num.div(n.quadrillion).toString() + ' Q';
    } else if (num.gte(n.trillion)) {
      return num.div(n.trillion).toString() + ' T';
    } else if (num.gte(n.billion)) {
      return num.div(n.billion).toString() + ' B';
    } else if (num.gte(n.million)) {
      return num.div(n.million).toString() + ' M';
    }
    return String(num.toInt());
  };

  InventoryModel.prototype.update = function (dt) {
    if (this.itemCounts[ItemType.STOVE] > 0) this.stoves.update(dt);
    if (this.itemCounts[ItemType.COW] > 0) this.cows.update(dt);
    if (this.itemCounts[ItemType.METHANE_LEAK] > 0) this.leaks.update(dt);
    if (this.itemCounts[ItemType.AIRPLANE] > 0) this.airplanes.update(dt);
    if (this.itemCounts[ItemType.HIGHWAY] > 0) this.highways.update(dt);
    if (this.itemCounts[ItemType.CEMENT_PLANT] > 0) this.cementPlants.update(dt);
    if (this.itemCounts[ItemType.DATA_CENTER] > 0) this.dataCenters.update(dt);
  };

  InventoryModel.prototype.updateInput = function () {
    if (this.itemCounts[ItemType.COW] > 0) {
      this.cows.updateInput();
    }
    if (this.itemCounts[ItemType.AIRPLANE] > 0) {
      this.airplanes.updateInput();
    }
  };

  InventoryModel.prototype.draw = function () {
    var r = this.engine.renderer;
    if (!r) return;

    var textX = 100 - 6; // 94
    // Left side, "per" items
    var x = 2;
    var y = 74;
    var leftItems = [
      [ItemType.BURGER, ImgType.IconBurger],
      [ItemType.CAR, ImgType.IconCar],
      [ItemType.GPU, ImgType.IconGpu],
      [ItemType.COAL_PLANT, ImgType.IconCoal],
    ];
    for (var i = 0; i < leftItems.length; ++i) {
      var lt = leftItems[i][0];
      var li = leftItems[i][1];
      if (this.itemCounts[lt] > 0) {
        r.drawImg(ImgType.GameItemBg, x, y);
        r.drawImg(li, x + 4, y + 4);
        r.drawTextRightJustified(this.stringFromBigNumber(this.getItemDps(lt, 0)), x + textX, y + 2, Colors.TFT_WHITE);
      }
      y += 22;
    }

    // Right side, "idle" items
    x = 320 - 2 - 100; // 218
    y = 74;
    var rightItems = [
      [ItemType.STOVE, ImgType.IconStove],
      [ItemType.METHANE_LEAK, ImgType.IconMethane],
      [ItemType.HIGHWAY, ImgType.IconHighway],
      [ItemType.CEMENT_PLANT, ImgType.IconCement],
      [ItemType.DATA_CENTER, ImgType.IconData],
    ];
    for (var j = 0; j < rightItems.length; ++j) {
      var rt = rightItems[j][0];
      var ri = rightItems[j][1];
      if (this.itemCounts[rt] > 0) {
        r.drawImg(ImgType.GameItemBg, x, y);
        r.drawImg(ri, x + 4, y + 4);
        r.drawTextRightJustified(this.stringFromBigNumber(this.getItemDps(rt, 0)), x + textX, y + 2, Colors.TFT_WHITE);
      }
      y += 22;
    }

    // Middle, "sequence" items
    if (this.itemCounts[ItemType.COW] > 0) {
      this.cows.drawBase();
    }
    if (this.itemCounts[ItemType.AIRPLANE] > 0) {
      this.airplanes.drawBase();
    }
  };

  InventoryModel.prototype.drawIncremental = function () {
    if (this.itemCounts[ItemType.COW] > 0) {
      this.cows.drawIncremental();
    }
    if (this.itemCounts[ItemType.AIRPLANE] > 0) {
      this.airplanes.drawIncremental();
    }
  };

  InventoryModel.prototype.tryPurchase = function (index) {
    var cost = this.getNextItemCost(index);
    var item = this.engine.data.items[index];
    if (cost.lte(0)) {
      this.engine._emit('onPurchaseFail', { itemIndex: index, name: item.name, reason: 'max' });
      return false;
    }
    if (!this.engine.number.isLargerThanOrEqual(cost)) {
      this.engine._emit('onPurchaseFail', { itemIndex: index, name: item.name, reason: 'funds' });
      return false;
    }

    this.engine.number.subtract(cost);
    ++this.itemCounts[index];
    this.refreshPerClick();
    this.engine._saveGame();

    this.engine._emit('onPurchase', {
      itemIndex: index,
      name: item.name,
      count: this.itemCounts[index],
      cost: this.stringFromBigNumber(cost),
    });
    return true;
  };

  InventoryModel.prototype.refreshPerClick = function () {
    var pc = new BigNumber(1);
    pc = pc.add(this.getItemDps(ItemType.BURGER, 0));
    pc = pc.add(this.getItemDps(ItemType.CAR, 0));
    pc = pc.add(this.getItemDps(ItemType.GPU, 0));
    pc = pc.add(this.getItemDps(ItemType.COAL_PLANT, 0));
    this.perClick = pc;
  };

  // =========================================================================
  // ItemButton (ItemButton.h / ItemButton.cpp)
  // =========================================================================

  function ItemButton(engine, x, y) {
    this.engine = engine;
    this.x = x;
    this.y = y;
    this.canAfford = false;
    this.cachedCost = new BigNumber(0);
  }

  ItemButton.prototype.draw = function (itemIndex) {
    var r = this.engine.renderer;
    if (!r) return;
    r.drawImg(ImgType.MenuItemBg, this.x, this.y);
    this.drawIcon(itemIndex);
    this.refreshCanAfford(itemIndex);
    this.drawText(itemIndex);
    this.drawCost();
  };

  ItemButton.prototype.drawSelected = function (itemIndex) {
    var r = this.engine.renderer;
    if (!r) return;
    r.drawImg(ImgType.MenuItemSelectBg, this.x, this.y);
    this.drawIcon(itemIndex);
    this.refreshCanAfford(itemIndex);
    this.drawText(itemIndex);
    this.drawCost();
  };

  ItemButton.prototype.refreshCanAfford = function (itemIndex) {
    var prev = this.canAfford;
    this.cachedCost = this.engine.inventory.getNextItemCost(itemIndex);
    if (this.cachedCost.lte(0)) {
      this.canAfford = false;
    } else {
      this.canAfford = this.engine.number.isLargerThanOrEqual(this.cachedCost);
    }
    return prev !== this.canAfford;
  };

  ItemButton.prototype.drawIcon = function (itemIndex) {
    var r = this.engine.renderer;
    if (!r) return;
    var icon = ITEM_ICON_MAP[itemIndex];
    if (icon) {
      r.drawImg(icon, this.x + 4, this.y + 4);
    }
  };

  ItemButton.prototype.drawText = function (itemIndex) {
    var r = this.engine.renderer;
    if (!r) return;
    r.drawText(this.engine.data.items[itemIndex].name, this.x + 23, this.y + 2, Colors.TFT_WHITE);
  };

  ItemButton.prototype.drawCost = function () {
    var r = this.engine.renderer;
    if (!r) return;
    var c = this.canAfford ? Colors.TFT_WHITE : Colors.COLOR_BAD;
    if (this.cachedCost.lte(0)) {
      r.drawTextRightJustified('MAX', this.x + 274 - 4, this.y + 2, c);
    } else {
      var numStr = this.engine.inventory.stringFromBigNumber(this.cachedCost);
      r.drawTextRightJustified(numStr, this.x + 274 - 4, this.y + 2, c);
    }
  };

  ItemButton.prototype.contains = function (x, y) {
    return x > this.x && x < this.x + 274 && y > this.y && y < this.y + 20;
  };

  // =========================================================================
  // MenuModel (Menu.h / Menu.cpp)
  // =========================================================================

  function MenuModel(engine) {
    this.engine = engine;
    this.numButtons = 4;
    this.itemHeight = 20;
    this.activeItem = 0;
    this.itemDrawIndexMin = 0;
    this.hasAccessedMenu = false;
    this.availableItems = [];
    this.buttons = [];
    for (var i = 0; i < this.numButtons; ++i) {
      this.buttons.push(new ItemButton(engine, 15, 44 + i * this.itemHeight));
    }
  }

  MenuModel.prototype.updateInput = function () {
    var numItemsAvailable = this.availableItems.length;
    if (numItemsAvailable === 0) return;

    if (this.engine.mainClicked) {
      var itemIndex = this.availableItems[this.activeItem];
      if (itemIndex !== undefined && this.engine.inventory.tryPurchase(itemIndex)) {
        this.drawButtons();
        this.drawItemInfo();
      }
    }

    var activeItemPrev = this.activeItem;
    var drawMinPrev = this.itemDrawIndexMin;

    if (this.engine.menuUpClicked) {
      --this.activeItem;
      if (this.activeItem < 0) {
        this.activeItem = Math.max(0, numItemsAvailable - 1);
        this.itemDrawIndexMin = Math.max(0, numItemsAvailable - this.numButtons);
      } else {
        this.itemDrawIndexMin = Math.max(Math.min(this.itemDrawIndexMin, this.activeItem - 1), 0);
      }
    } else if (this.engine.menuDownClicked) {
      ++this.activeItem;
      if (this.activeItem >= numItemsAvailable) {
        this.activeItem = 0;
        this.itemDrawIndexMin = 0;
      } else {
        var absMin = Math.max(0, numItemsAvailable - this.numButtons);
        this.itemDrawIndexMin = Math.min(Math.max(this.itemDrawIndexMin, this.activeItem - 2), absMin);
      }
    } else if (this.engine._touchActiveForFrame) {
      var tx = this.engine._touchX;
      var ty = this.engine._touchY;

      // Check 4 visible item buttons (tap or drag-select)
      var hitButton = false;
      for (var i = 0; i < this.numButtons; ++i) {
        if (this.buttons[i].contains(tx, ty)) {
          var targetIdx = this.itemDrawIndexMin + i;
          if (targetIdx < numItemsAvailable) {
            this.activeItem = targetIdx;
            hitButton = true;
          }
          break;
        }
      }

      // Optional enhancement: allow tapping/dragging the scrollbar track directly
      if (!hitButton && numItemsAvailable > 1 && tx >= 295 && tx <= 316 && ty >= 44 && ty <= 136) {
        var rel = (ty - 44) / 92;
        var idx = Math.floor(rel * numItemsAvailable);
        if (idx < 0) idx = 0;
        if (idx >= numItemsAvailable) idx = numItemsAvailable - 1;
        this.activeItem = idx;
        var maxMin = Math.max(0, numItemsAvailable - this.numButtons);
        if (this.activeItem < this.itemDrawIndexMin) {
          this.itemDrawIndexMin = this.activeItem;
        } else if (this.activeItem >= this.itemDrawIndexMin + this.numButtons) {
          this.itemDrawIndexMin = Math.min(maxMin, this.activeItem - this.numButtons + 1);
        }
      }
    }

    if (activeItemPrev !== this.activeItem || drawMinPrev !== this.itemDrawIndexMin) {
      this.drawButtons();
      if (numItemsAvailable > 1) {
        this.drawScrollbar();
      }
      this.drawItemInfo();
      if (activeItemPrev !== this.activeItem) {
        this.engine._emit('onMenuSelect', this.activeItem);
      }
    }
  };

  MenuModel.prototype.setActive = function () {
    this.refreshAvailableItems();
    var numItems = this.availableItems.length;
    if (this.activeItem >= numItems) {
      this.activeItem = Math.max(0, numItems - 1);
    }
    this.itemDrawIndexMin = 0;
    if (this.activeItem >= this.numButtons) {
      var absMin = Math.max(0, numItems - this.numButtons);
      this.itemDrawIndexMin = Math.min(Math.max(0, this.activeItem - 2), absMin);
    }
    this.hasAccessedMenu = true;
    this.drawRefresh();
  };

  MenuModel.prototype.refreshPurchaseAbility = function () {
    var numItemsAvailable = this.availableItems.length;
    for (var i = 0; i < this.numButtons; ++i) {
      if (i >= numItemsAvailable) break;
      var itemDrawIndex = this.itemDrawIndexMin + i;
      if (itemDrawIndex >= numItemsAvailable) break;
      var itemIndex = this.availableItems[itemDrawIndex];
      if (this.buttons[i].refreshCanAfford(itemIndex)) {
        this.buttons[i].drawCost();
      }
    }
  };

  MenuModel.prototype.refreshAvailableItems = function () {
    this.availableItems = [];
    for (var i = 0; i < this.engine.data.items.length; ++i) {
      if (this.engine.data.items[i].unlocked) {
        this.availableItems.push(i);
      }
    }
  };

  MenuModel.prototype.drawRefresh = function () {
    var r = this.engine.renderer;
    if (!r) return;
    r.drawImg(ImgType.MenuBg, 0, 0);
    r.drawImg(ImgType.SteamBar, 2, 2);

    var numItemsAvailable = this.availableItems.length;
    if (numItemsAvailable > 0) {
      this.drawButtons();
      this.drawItemInfo();
      this.drawInfoButtons(numItemsAvailable > 1);
      if (numItemsAvailable > 1) {
        this.drawScrollbar();
      }
    }
  };

  MenuModel.prototype.drawButtons = function () {
    for (var i = 0; i < this.numButtons; ++i) {
      this.drawButton(i);
    }
  };

  MenuModel.prototype.drawButton = function (buttonIndex) {
    var numItemsAvailable = this.availableItems.length;
    if (buttonIndex >= numItemsAvailable) return;
    var itemDrawIndex = this.itemDrawIndexMin + buttonIndex;
    if (itemDrawIndex >= numItemsAvailable) return;
    var itemIndex = this.availableItems[itemDrawIndex];
    if (this.activeItem === itemIndex) {
      this.buttons[buttonIndex].drawSelected(itemIndex);
    } else {
      this.buttons[buttonIndex].draw(itemIndex);
    }
  };

  MenuModel.prototype.drawScrollbar = function () {
    var r = this.engine.renderer;
    if (!r || this.availableItems.length === 0) return;
    r.drawImg(ImgType.MenuSliderBg, 301, 44);
    var sectionHeight = 92.0 / this.availableItems.length;
    var sectionY = sectionHeight * this.activeItem;
    r.drawImg(ImgType.MenuSliderKnob, 301, Math.trunc(44 + sectionY));
  };

  MenuModel.prototype.drawItemInfo = function () {
    var r = this.engine.renderer;
    if (!r || this.availableItems.length === 0) return;
    r.drawImg(ImgType.MenuDescBg, 4, 140);

    var itemIndex = this.availableItems[this.activeItem];
    var item = this.engine.data.items[itemIndex];
    var inv = this.engine.inventory;

    r.drawText(item.desc, 8, 144, Colors.TFT_WHITE);

    var atMax = item.maxCount > 0 && inv.itemCounts[itemIndex] >= item.maxCount;
    var isBoost = itemIndex === ItemType.COW || itemIndex === ItemType.AIRPLANE;

    if (inv.itemCounts[itemIndex] > 0) {
      r.drawText('Count', 11, 164, Colors.COLOR_SOFT);
      r.drawText('x', 11, 179, Colors.TFT_WHITE);
      r.drawNumberLeftJustified(19, 183, inv.itemCounts[itemIndex], DigitType.NORM);

      if (isBoost) {
        r.drawText('Boost', 100, 164, Colors.COLOR_SOFT);
        if (!atMax) {
          r.drawText('Boost', 214, 164, Colors.COLOR_SOFT);
        }
      } else if (
        itemIndex === ItemType.BURGER ||
        itemIndex === ItemType.CAR ||
        itemIndex === ItemType.GPU ||
        itemIndex === ItemType.COAL_PLANT
      ) {
        r.drawText('Per Click', 100, 164, Colors.COLOR_SOFT);
        r.drawText('Per Click', 214, 164, Colors.COLOR_SOFT);
      } else {
        r.drawText('Per Sec', 100, 164, Colors.COLOR_SOFT);
        r.drawText('Per Sec', 214, 164, Colors.COLOR_SOFT);
      }

      r.drawNumberStringLeftJustified(100, 183, inv.getItemDpsString(itemIndex, 0), DigitType.NORM);
      if (isBoost) {
        r.drawText('x', 110, 179, Colors.TFT_WHITE);
      }

      if (!atMax) {
        r.drawImg(ImgType.MenuDescArrow, 183, 162);
        r.drawNumberStringLeftJustified(214, 183, inv.getItemDpsString(itemIndex, 1), DigitType.NORM);
        if (isBoost) {
          r.drawText('x', 224, 179, Colors.TFT_WHITE);
        }
      }
    } else {
      r.drawText(item.unlockDesc, 35, 174, Colors.TFT_WHITE);
    }
  };

  MenuModel.prototype.drawInfoButtons = function (showUpDown) {
    var r = this.engine.renderer;
    if (!r) return;
    if (showUpDown) {
      r.drawImg(ImgType.MenuUp, 43, 208);
      r.drawImg(ImgType.MenuDown, 227, 208);
    }
    r.drawImg(ImgType.MenuClose, 135, 208);
  };

  // =========================================================================
  // BoilEngine (Clicker_01.ino + Game.h / Game.cpp)
  // =========================================================================

  function BoilEngine(canvas, options) {
    options = options || {};
    this.canvas = canvas || null;
    this.storageKey = options.storageKey || DEFAULT_STORAGE_KEY;
    this.callbacks = options.callbacks || {};

    var assets = options.assets || (typeof window !== 'undefined' ? window.BoilAssets : null);
    var font = options.font || (typeof window !== 'undefined' ? window.BoilFont : null);
    if (options.renderer) {
      this.renderer = options.renderer;
    } else if (canvas && typeof window !== 'undefined' && window.BoilRenderer) {
      this.renderer = new window.BoilRenderer(canvas, assets, font);
    } else {
      this.renderer = null;
    }

    // Core game models
    this.number = new NumberModel();
    this.data = new DataModel(this.number);
    this.inventory = new InventoryModel(this);
    this.menu = new MenuModel(this);

    // Game state (Game.h)
    this.state = GameState.INTRO;
    this.introStep = 0;
    this.introClicks = 0;
    this.gameBackground = 1;
    this.checkpointClicks = 0;
    this.endGameClicks = 0;

    this.saveGameTimer = 15000;
    this.dirtyDpsTimer = 0;
    this.dirtyDps = false;
    this.lastCount = new BigNumber(0);
    this.dps = new BigNumber(0);
    this.secretResetIndex = 0;
    this.secretResetPressed = false;
    this.menuIconActive = false;

    // Frame input flags (matching Game.h)
    this.mainPressed = false;
    this.mainClicked = false;
    this.menuPressed = false;
    this.menuUpPressed = false;
    this.menuDownPressed = false;
    this.menuClicked = false;
    this.menuUpClicked = false;
    this.menuDownClicked = false;

    // Physical input state & edge buffers (so fast taps never get dropped between rAF ticks)
    this._physicalMainPressed = false;
    this._queuedMainClick = false;
    this._mainPressStartMs = 0;
    this._holdFired = false;

    this._touchDown = false;
    this._touchX = 0;
    this._touchY = 0;
    this._touchActiveForFrame = false;
    this._queuedTouch = null;

    this._queuedBtnMenuUp = false;
    this._queuedBtnMenu = false;
    this._queuedBtnMenuDown = false;

    // Loop & lifecycle
    this._running = false;
    this._rafId = null;
    this._prevMs = 0;
    this._initialized = false;
    this._hasSave = false;

    this._boundUnload = this._saveGame.bind(this);
    this._boundTick = this._onFrame.bind(this);

    this._initFromStorage();
  }

  BoilEngine.prototype._emit = function (name, payload, extra) {
    var fn = this.callbacks && this.callbacks[name];
    if (typeof fn === 'function') {
      try {
        fn(payload, extra);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('[BoilEngine callback ' + name + ']', err);
        }
      }
    }
  };

  BoilEngine.prototype._getStorage = function () {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch (_) {
      // Ignore storage access errors (private mode / sandbox)
    }
    return null;
  };

  BoilEngine.prototype._initFromStorage = function () {
    var storage = this._getStorage();
    var countMoreThanZero = false;

    if (storage) {
      try {
        var raw = storage.getItem(this.storageKey);
        if (raw) {
          var saved = JSON.parse(raw);
          if (saved && typeof saved.count === 'string' && typeof saved.total === 'string') {
            this.number.initFromFile(saved.count, saved.total);
            for (var i = 0; i < ItemType.NUM; ++i) {
              var key = SAVE_KEYS[i];
              var val = saved.items && typeof saved.items[key] === 'number'
                ? saved.items[key]
                : (typeof saved[key] === 'number' ? saved[key] : 0);
              this.inventory.itemCounts[i] = Math.max(0, Math.trunc(val));
            }
            this.introClicks = 20;
            this.menu.hasAccessedMenu = true;
            this.data.checkForNewUnlocks();
            this.inventory.refreshPerClick();
            this.lastCount = this.number.totalNum.clone();
            countMoreThanZero = this.number.num.gt(0) || this.number.totalNum.gt(0);
            this._hasSave = countMoreThanZero;
          }
        }
      } catch (_) {
        // Corrupt save -> start fresh
      }
    }

    this.gameBackground = this.number.getGameBackground();
    this.saveGameTimer = 15000;
    this._initialShouldEnterGame = countMoreThanZero;
  };

  BoilEngine.prototype._saveGame = function () {
    var storage = this._getStorage();
    if (storage) {
      try {
        var itemsObj = {};
        for (var i = 0; i < ItemType.NUM; ++i) {
          itemsObj[SAVE_KEYS[i]] = this.inventory.itemCounts[i];
        }
        var payload = {
          count: this.number.num.toString(),
          total: this.number.totalNum.toString(),
          items: itemsObj,
        };
        storage.setItem(this.storageKey, JSON.stringify(payload));
        this._hasSave = this.number.num.gt(0) || this.number.totalNum.gt(0);
      } catch (_) {
        // Ignore quota / storage errors
      }
    }
    this.saveGameTimer = 15000;
  };

  // =========================================================================
  // Lifecycle
  // =========================================================================

  BoilEngine.prototype.start = function () {
    if (!this._initialized) {
      this._initialized = true;
      if (this._initialShouldEnterGame) {
        if (this.number.totalNum.gte(this.number.fullCount)) {
          this.number.full = true;
          this.changeState(GameState.END);
        } else {
          this.changeState(GameState.GAME);
        }
      } else {
        this.changeState(GameState.INTRO);
      }
    }

    if (this._running) return;
    this._running = true;
    this._prevMs = this._now();

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', this._boundUnload);
      window.addEventListener('pagehide', this._boundUnload);
      if (typeof window.requestAnimationFrame === 'function') {
        this._rafId = window.requestAnimationFrame(this._boundTick);
      }
    }
  };

  BoilEngine.prototype.stop = function () {
    if (!this._running) return;
    this._running = false;
    if (this._rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  };

  BoilEngine.prototype.destroy = function () {
    this.stop();
    this._saveGame();
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', this._boundUnload);
      window.removeEventListener('pagehide', this._boundUnload);
    }
  };

  BoilEngine.prototype._now = function () {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  };

  BoilEngine.prototype._onFrame = function (timestamp) {
    if (!this._running) return;
    var now = typeof timestamp === 'number' ? timestamp : this._now();
    var dt = now - this._prevMs;
    this._prevMs = now;
    // Clamp large frame jumps (e.g., background tab) to preserve rhythm bursts & smooth DPS
    if (dt < 0) dt = 0;
    if (dt > 250) dt = 250;

    this.step(dt);

    if (this._running && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      this._rafId = window.requestAnimationFrame(this._boundTick);
    }
  };

  // =========================================================================
  // Public Input Methods (matches @device-ui contract)
  // =========================================================================

  BoilEngine.prototype.pressButton = function () {
    if (this._physicalMainPressed) return;
    this._physicalMainPressed = true;
    this._queuedMainClick = true;
    this._mainPressStartMs = this._now();
    this._holdFired = false;
    this._emit('onButtonDown', this.state);
  };

  BoilEngine.prototype.releaseButton = function () {
    if (!this._physicalMainPressed) return;
    var holdMs = Math.max(0, this._now() - this._mainPressStartMs);
    this._physicalMainPressed = false;
    this._holdFired = false;
    this._emit('onButtonUp', this.state, holdMs);
  };

  BoilEngine.prototype.touchDown = function (x, y) {
    this._touchDown = true;
    this._touchX = x;
    this._touchY = y;
    this._queuedTouch = { x: x, y: y };
  };

  BoilEngine.prototype.touchMove = function (x, y) {
    if (!this._touchDown) return;
    this._touchX = x;
    this._touchY = y;
  };

  BoilEngine.prototype.touchUp = function (x, y) {
    if (typeof x === 'number') this._touchX = x;
    if (typeof y === 'number') this._touchY = y;
    this._touchDown = false;
  };

  BoilEngine.prototype.pressMenuUp = function () {
    this._queuedBtnMenuUp = true;
  };

  BoilEngine.prototype.pressMenuToggle = function () {
    this._queuedBtnMenu = true;
  };

  BoilEngine.prototype.pressMenuDown = function () {
    this._queuedBtnMenuDown = true;
  };

  BoilEngine.prototype.resetSave = function () {
    this.debugReset();
  };

  BoilEngine.prototype.getState = function () {
    return {
      state: this.state,
      background: this.gameBackground,
      anyUnlocked: this.data.anyUnlocked,
      menuOpen: this.state === GameState.MENU,
      introStep: this.introStep,
      mainPressed: this._physicalMainPressed,
      hasSave: this._hasSave,
    };
  };

  // =========================================================================
  // Main Loop Step (Clicker_01.ino::loop + mainUpdate + mainDraw)
  // =========================================================================

  BoilEngine.prototype.step = function (dt) {
    this.number.dirtyThisFrame = false;

    this._mainUpdate(dt);
    this._mainDraw();

    if (this.number.dirtyThisFrame) {
      if (this.state === GameState.GAME) {
        var newUnlocks = this.data.checkForNewUnlocks();
        if (newUnlocks.length > 0) {
          this.menuIconActive = true;
          this.drawMenuIcon(true);
          this._saveGame();
          this._emit('onUnlock', newUnlocks);
        }
      }
    }
  };

  BoilEngine.prototype._updateGameCore = function (dt) {
    // Periodic autosave every 15s
    this.saveGameTimer -= dt;
    if (this.saveGameTimer <= 0) {
      this._saveGame();
    }

    // Hold duration hardware callback (optional UI feedback; never auto-clicks!)
    if (this._physicalMainPressed && !this._holdFired) {
      if (this._now() - this._mainPressStartMs >= HOLD_THRESHOLD_MS) {
        this._holdFired = true;
        this._emit('onHoldStart', this.state);
      }
    }

    // DPS calculation every 1000ms (Game.cpp:78-86)
    this.dirtyDpsTimer -= dt;
    if (this.dirtyDpsTimer <= 0) {
      this.dirtyDpsTimer = 1000;
      this.dps = this.number.totalNum.sub(this.lastCount);
      this.lastCount = this.number.totalNum.clone();
      if (this.shouldShowDps()) {
        this.dirtyDps = true;
      }
    }

    // Front button edge detection (Game.cpp:88-93 + fast-tap latch)
    var mainWasPressed = this.mainPressed;
    this.mainPressed = this._physicalMainPressed;
    if (this._queuedMainClick) {
      this.mainClicked = true;
      this._queuedMainClick = false;
    } else {
      this.mainClicked = this.mainPressed && !mainWasPressed;
    }

    // Touch screen input (Game.cpp:95-147)
    var menuTouchPrev = this.menuPressed;
    var menuUpTouchPrev = this.menuUpPressed;
    var menuDownTouchPrev = this.menuDownPressed;
    this.menuPressed = false;
    this.menuUpPressed = false;
    this.menuDownPressed = false;

    var touchPoint = null;
    if (this._queuedTouch) {
      touchPoint = this._queuedTouch;
      this._queuedTouch = null;
      this._touchX = touchPoint.x;
      this._touchY = touchPoint.y;
      this._touchActiveForFrame = true;
    } else if (this._touchDown) {
      touchPoint = { x: this._touchX, y: this._touchY };
      this._touchActiveForFrame = true;
    } else {
      this._touchActiveForFrame = false;
    }

    if (touchPoint) {
      if (touchPoint.y > 180) {
        if (touchPoint.x > 227) {
          this.menuDownPressed = true;
        } else if (touchPoint.x < 93) {
          this.menuUpPressed = true;
        } else {
          this.menuPressed = true;
        }
      }

      // Secret reset: 6 alternating top-left / top-right corner taps (Game.cpp:114-138)
      if (!this.secretResetPressed) {
        this.secretResetPressed = true;
        if (touchPoint.y < 50) {
          if (this.secretResetIndex === 0 && touchPoint.x < 50) {
            ++this.secretResetIndex;
          } else if (this.secretResetIndex === 1 && touchPoint.x > 270) {
            ++this.secretResetIndex;
          } else if (this.secretResetIndex === 2 && touchPoint.x < 50) {
            ++this.secretResetIndex;
          } else if (this.secretResetIndex === 3 && touchPoint.x > 270) {
            ++this.secretResetIndex;
          } else if (this.secretResetIndex === 4 && touchPoint.x < 50) {
            ++this.secretResetIndex;
          } else if (this.secretResetIndex === 5 && touchPoint.x > 270) {
            this.debugReset();
          } else {
            this.secretResetIndex = 0;
          }
        } else {
          this.secretResetIndex = 0;
        }
      }
    } else {
      this.secretResetPressed = false;
    }

    var menuTouched = !menuTouchPrev && this.menuPressed;
    var menuUpTouched = !menuUpTouchPrev && this.menuUpPressed;
    var menuDownTouched = !menuDownTouchPrev && this.menuDownPressed;

    this.menuClicked = menuTouched || this._queuedBtnMenu;
    this.menuUpClicked = menuUpTouched || this._queuedBtnMenuUp;
    this.menuDownClicked = menuDownTouched || this._queuedBtnMenuDown;
    this._queuedBtnMenu = false;
    this._queuedBtnMenuUp = false;
    this._queuedBtnMenuDown = false;
  };

  BoilEngine.prototype._mainUpdate = function (dt) {
    this._updateGameCore(dt);

    switch (this.state) {
      case GameState.INTRO:
        if (this.mainClicked) {
          ++this.introStep;
          if (this.renderer) {
            this.renderer.drawTitle(this.introStep);
          }
          if (this.introStep > 18) {
            this.changeState(GameState.GAME);
          }
        }
        break;

      case GameState.GAME:
        if (this.mainClicked) {
          var added = this.number.add(this.inventory.perClick);
          this.updateIntroClicks();
          this._emit('onClickBoil', {
            added: added.toIntString(),
            total: this.number.totalNum.toIntString(),
            perClick: this.inventory.perClick.toIntString(),
            cowMult: this.number.cowMult,
            airplaneMult: this.number.airplaneMult,
          });
        }

        this.inventory.update(dt);
        this.inventory.updateInput();

        if (this.menuClicked && this.data.anyUnlocked) {
          this.changeState(GameState.MENU);
        }

        if (this.number.full) {
          this.changeState(GameState.END);
        }
        break;

      case GameState.MENU:
        this.inventory.update(dt);
        this.menu.updateInput();
        if (this.menuClicked) {
          if (this.shouldSwitchGameBackground()) {
            this.changeState(GameState.CHECKPOINT);
          } else {
            this.changeState(GameState.GAME);
          }
        }

        if (this.number.full) {
          this.changeState(GameState.END);
        }
        break;

      case GameState.CHECKPOINT:
        if (this.mainClicked) {
          if (this.nextCheckpointStep()) {
            this.changeState(GameState.GAME);
          }
        }
        break;

      case GameState.END:
        if (this.mainClicked) {
          this.nextEndGameStep();
        }
        break;
    }
  };

  BoilEngine.prototype._mainDraw = function () {
    var r = this.renderer;
    switch (this.state) {
      case GameState.INTRO:
        break;

      case GameState.GAME:
        if (this.number.dirtyDraw) {
          this.number.refreshNumArray();
          if (r) r.drawCount(this.number);
        }
        this.inventory.drawIncremental();
        if (this.dirtyDps) {
          this.drawDps();
        }
        break;

      case GameState.MENU:
        if (this.number.dirtyDraw) {
          this.number.refreshNumArray();
          if (r) r.drawCount(this.number);
          this.menu.refreshPurchaseAbility();
        }
        break;

      case GameState.END:
        break;
    }
  };

  // =========================================================================
  // Game State Transitions & Drawing Helpers (Game.cpp)
  // =========================================================================

  BoilEngine.prototype.changeState = function (newState) {
    var prevState = this.state;
    this.state = newState;

    switch (newState) {
      case GameState.INTRO:
        this.introStep = 0;
        if (this.renderer) this.renderer.drawTitle(this.introStep);
        break;

      case GameState.GAME:
        this.drawGame();
        break;

      case GameState.MENU:
        this.menuIconActive = false;
        this.menu.setActive();
        this.number.refreshNumArray();
        if (this.renderer) this.renderer.drawCount(this.number);
        break;

      case GameState.END:
        this.endGameClicks = 0;
        this.gameBackground = this.number.getGameBackground();
        this._saveGame();
        this.drawGameEnd();
        this._emit('onLevelUp', this.gameBackground);
        break;

      case GameState.CHECKPOINT:
        this.checkpointClicks = 0;
        this.number.refreshNumArray();
        this.drawGameBackground(this.gameBackground);
        break;
    }

    if (prevState !== newState) {
      if (newState === GameState.MENU) {
        this._emit('onMenuToggle', true);
      } else if (prevState === GameState.MENU) {
        this._emit('onMenuToggle', false);
      }
      this._emit('onStateChange', newState, prevState);
    }
  };

  BoilEngine.prototype.updateIntroClicks = function () {
    if (this.introClicks < 20) {
      var prevShowClicks = this.shouldShowClicks();
      ++this.introClicks;
      if (!prevShowClicks && this.shouldShowClicks()) {
        this.drawGameCount();
      }
    }
  };

  BoilEngine.prototype.drawMenuIcon = function (active) {
    var r = this.renderer;
    if (!r) return;
    if (this.data.anyUnlocked) {
      r.drawImg(active ? ImgType.MenuActive : ImgType.MenuInactive, 135, 208);
    }
  };

  BoilEngine.prototype.drawGame = function () {
    this.drawGameBackground(this.gameBackground);
    if (this.shouldShowClicks()) {
      this.drawGameCount();
    }
    this.inventory.draw();
    if (this.menu.hasAccessedMenu) {
      this.drawMenuIcon(false);
    } else if (this.data.anyUnlocked) {
      this.drawMenuIcon(this.menuIconActive);
    }
  };

  BoilEngine.prototype.drawGameEnd = function () {
    var r = this.renderer;
    this.drawGameBackground(this.gameBackground);
    if (r) {
      r.drawTextCentered('Congratulations!', 95, Colors.COLOR_ACCENT);
    }
  };

  BoilEngine.prototype.drawDps = function () {
    var r = this.renderer;
    if (r) {
      r.drawImg(ImgType.SteamBarDps, 2, 36);
      var numStr = this.inventory.stringFromBigNumber(this.dps);
      r.drawTextRightJustified(numStr, 314, 52, Colors.COLOR_SOFT);
    }
    this.dirtyDps = false;
  };

  BoilEngine.prototype.drawGameCount = function () {
    var r = this.renderer;
    if (!r) return;
    this.number.refreshNumArray();
    r.drawImg(ImgType.SteamBar, 2, 2);
    r.drawCount(this.number);
  };

  BoilEngine.prototype.nextCheckpointStep = function () {
    var r = this.renderer;
    ++this.checkpointClicks;
    switch (this.checkpointClicks) {
      case 1:
      case 3:
      case 5:
        if (r) r.drawImg(ImgType.OceanBar, 2, 60);
        break;
      case 2:
      case 4:
      case 6:
        this.number.refreshNumArray();
        if (r) r.drawTotalCount(this.number, 78);
        break;
      case 7:
        this.drawGameBackground(this.gameBackground);
        break;
      case 8:
      case 10:
      case 12:
        this.drawGameBackground(this.gameBackground + 1);
        break;
      case 9:
      case 11:
      case 13:
        this.drawGameBackground(this.gameBackground);
        break;
      case 14:
        this.gameBackground = this.number.getGameBackground();
        this._emit('onLevelUp', this.gameBackground);
        return true;
    }
    return false;
  };

  BoilEngine.prototype.nextEndGameStep = function () {
    var r = this.renderer;
    ++this.endGameClicks;
    if (this.endGameClicks < 11) {
      var c = this.endGameClicks % 2 === 0 ? Colors.COLOR_ACCENT : Colors.TFT_WHITE;
      if (r) r.drawTextCentered('Congratulations!', 95, c);
    } else if (this.endGameClicks === 11) {
      if (r) r.drawTextCentered('You boiled the ocean.', 200, Colors.COLOR_BAD);
    }
  };

  BoilEngine.prototype.drawGameBackground = function (bg) {
    var r = this.renderer;
    if (!r) return;
    switch (bg) {
      case 5:
        r.drawImg(ImgType.GameBg5, 0, 0);
        break;
      case 4:
        r.drawImg(ImgType.GameBg4, 0, 0);
        break;
      case 3:
        r.drawImg(ImgType.GameBg3, 0, 0);
        break;
      case 2:
        r.drawImg(ImgType.GameBg2, 0, 0);
        break;
      default:
        r.drawImg(ImgType.GameBg1, 0, 0);
        break;
    }
  };

  BoilEngine.prototype.shouldSwitchGameBackground = function () {
    return this.number.getGameBackground() > this.gameBackground;
  };

  BoilEngine.prototype.shouldShowClicks = function () {
    return this.introClicks >= 5;
  };

  BoilEngine.prototype.shouldShowDps = function () {
    return this.introClicks >= 10;
  };

  BoilEngine.prototype.debugReset = function () {
    var storage = this._getStorage();
    if (storage) {
      try {
        storage.removeItem(this.storageKey);
      } catch (_) {}
    }

    this.number.num = new BigNumber(0);
    this.number.totalNum = new BigNumber(0);
    this.number.cowMult = 1;
    this.number.airplaneMult = 1;
    this.number.lastNumDigitsDrawn = 0;
    this.number.refreshNumArray();
    this.number.full = false;
    this.number.dirtyDraw = false;
    this.number.dirtyThisFrame = false;

    for (var i = 0; i < ItemType.NUM; ++i) {
      this.inventory.itemCounts[i] = 0;
      this.data.items[i].unlocked = false;
    }
    this.data.anyUnlocked = false;
    this.inventory.perClick = new BigNumber(1);
    this.inventory.stoves.reset();
    this.inventory.leaks.reset();
    this.inventory.highways.reset();
    this.inventory.cementPlants.reset();
    this.inventory.dataCenters.reset();
    this.inventory.cows.hardReset();
    this.inventory.airplanes.hardReset();

    this.secretResetIndex = 0;
    this.introStep = 0;
    this.introClicks = 0;
    this.dirtyDps = false;
    this.dirtyDpsTimer = 0;
    this.lastCount = new BigNumber(0);
    this.dps = new BigNumber(0);
    this.gameBackground = 1;
    this.checkpointClicks = 0;
    this.endGameClicks = 0;
    this.menu.hasAccessedMenu = false;
    this.menu.activeItem = 0;
    this.menu.itemDrawIndexMin = 0;
    this.menu.availableItems = [];
    this.menuIconActive = false;
    this._hasSave = false;

    this._saveGame();
    this.changeState(GameState.INTRO);
    this._emit('onReset');
  };

  return {
    BigNumber: BigNumber,
    Constants: {
      GameState: GameState,
      ItemType: ItemType,
      ImgType: ImgType,
      DigitType: DigitType,
      Colors: Colors,
      SAVE_KEYS: SAVE_KEYS,
    },
    BoilEngine: BoilEngine,
  };
});
