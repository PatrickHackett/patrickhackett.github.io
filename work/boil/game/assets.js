/**
 * BOIL Game Asset Manifest, Color Palette & Image Preloader
 *
 * All 44 images referenced by `C:\Work\OneHackett\Clicker_01\Drawing.cpp`
 * (exported as crisp lossless PNGs matching the exact firmware artwork & dimensions).
 *
 * Firmware drawing notes (`Drawing.cpp`):
 * - All images are opaque rectangular blits (`M5.Lcd.drawJpg`); NO chroma-key
 *   transparency or pixel masking is applied at draw time.
 * - Icons (`imgIcon*`) and counter digits (`img0`..`img9`) carry the exact UI teal
 *   background `#416c73` (`rgb(65, 108, 115)`) so they blend seamlessly onto
 *   `imgSteamBar`, `imgOceanBar`, `imgGameItemBg`, `imgMenuItemBg`, and
 *   `imgMenuItemSelectBg` (whose interiors are `#416c73`).
 */
(function (global) {
  'use strict';

  function rgb565ToHex(c) {
    if (typeof c === 'string') return c;
    var v = c & 0xffff;
    var r5 = (v >> 11) & 0x1f;
    var g6 = (v >> 5) & 0x3f;
    var b5 = v & 0x1f;
    var r = (r5 << 3) | (r5 >> 2);
    var g = (g6 << 2) | (g6 >> 4);
    var b = (b5 << 3) | (b5 >> 2);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  /**
   * Exact color definitions from `Drawing.h`, `Drawing.cpp`, and `Color.h/cpp`.
   * Both raw RGB565 uint16 values (`RAW565`) and exact CSS hex strings are exposed.
   */
  var RAW565 = {
    COLOR_BASE: 0x436e,
    COLOR_BASE_ACCENT: 0x5491,
    COLOR_ACCENT: 0xee09,
    COLOR_BAD: 0xe062,
    COLOR_SOFT: 0x6db5,
    TFT_WHITE: 0xffff,
    TFT_BLACK: 0x0000,
    WHITE: 0xffff,
    BLACK: 0x0000,
    // Title screen horizontal block gradient (`Drawing.cpp:283-339`)
    TITLE_STEP_8: 0xff2b,
    TITLE_STEP_7: 0xff2b,
    TITLE_STEP_6: 0xa985,
    TITLE_STEP_5: 0x8965,
    TITLE_STEP_4: 0x4968,
    TITLE_STEP_3: 0x2107
  };

  var COLORS = {
    COLOR_BASE: rgb565ToHex(RAW565.COLOR_BASE),               // #426d73
    COLOR_BASE_ACCENT: rgb565ToHex(RAW565.COLOR_BASE_ACCENT), // #52928c
    COLOR_ACCENT: rgb565ToHex(RAW565.COLOR_ACCENT),           // #efc34a
    COLOR_BAD: rgb565ToHex(RAW565.COLOR_BAD),                 // #e70c10
    COLOR_SOFT: rgb565ToHex(RAW565.COLOR_SOFT),               // #6bb6ad
    TFT_WHITE: '#ffffff',
    TFT_BLACK: '#000000',
    WHITE: '#ffffff',
    BLACK: '#000000',
    UI_PANEL_BG: '#416c73', // exact interior RGB(65, 108, 115) of PNG panels
    TITLE_STEP_8: rgb565ToHex(RAW565.TITLE_STEP_8),           // #ffe75a
    TITLE_STEP_7: rgb565ToHex(RAW565.TITLE_STEP_7),           // #ffe75a
    TITLE_STEP_6: rgb565ToHex(RAW565.TITLE_STEP_6),           // #ad3029
    TITLE_STEP_5: rgb565ToHex(RAW565.TITLE_STEP_5),           // #8c2c29
    TITLE_STEP_4: rgb565ToHex(RAW565.TITLE_STEP_4),           // #4a2c42
    TITLE_STEP_3: rgb565ToHex(RAW565.TITLE_STEP_3),           // #212039
    RAW565: RAW565
  };

  /**
   * Complete manifest of all 44 firmware images:
   * key -> { file, width, height, opaque, colorKey }
   */
  var MANIFEST = {
    // Counter digits (`gDrawCountDigit`, 8x12)
    img0: { file: 'img_0.png', width: 8, height: 12, opaque: true, colorKey: null },
    img1: { file: 'img_1.png', width: 8, height: 12, opaque: true, colorKey: null },
    img2: { file: 'img_2.png', width: 8, height: 12, opaque: true, colorKey: null },
    img3: { file: 'img_3.png', width: 8, height: 12, opaque: true, colorKey: null },
    img4: { file: 'img_4.png', width: 8, height: 12, opaque: true, colorKey: null },
    img5: { file: 'img_5.png', width: 8, height: 12, opaque: true, colorKey: null },
    img6: { file: 'img_6.png', width: 8, height: 12, opaque: true, colorKey: null },
    img7: { file: 'img_7.png', width: 8, height: 12, opaque: true, colorKey: null },
    img8: { file: 'img_8.png', width: 8, height: 12, opaque: true, colorKey: null },
    img9: { file: 'img_9.png', width: 8, height: 12, opaque: true, colorKey: null },

    // Game backgrounds (`ImgType_GameBg1..5`, 320x240)
    imgGameBg1: { file: 'img_game_bg_1.png', width: 320, height: 240, opaque: true, colorKey: null },
    imgGameBg2: { file: 'img_game_bg_2.png', width: 320, height: 240, opaque: true, colorKey: null },
    imgGameBg3: { file: 'img_game_bg_3.png', width: 320, height: 240, opaque: true, colorKey: null },
    imgGameBg4: { file: 'img_game_bg_4.png', width: 320, height: 240, opaque: true, colorKey: null },
    imgGameBg5: { file: 'img_game_bg_5.png', width: 320, height: 240, opaque: true, colorKey: null },

    // Item icons (`ImgType_Icon*`, 16x12)
    imgIconBurger:   { file: 'img_icon_burger.png',   width: 16, height: 12, opaque: true, colorKey: null },
    imgIconStove:    { file: 'img_icon_stove.png',    width: 16, height: 12, opaque: true, colorKey: null },
    imgIconCow:      { file: 'img_icon_cow.png',      width: 16, height: 12, opaque: true, colorKey: null },
    imgIconCar:      { file: 'img_icon_car.png',      width: 16, height: 12, opaque: true, colorKey: null },
    imgIconMethane:  { file: 'img_icon_methane.png',  width: 16, height: 12, opaque: true, colorKey: null },
    imgIconGpu:      { file: 'img_icon_gpu.png',      width: 16, height: 12, opaque: true, colorKey: null },
    imgIconAirplane: { file: 'img_icon_airplane.png', width: 16, height: 12, opaque: true, colorKey: null },
    imgIconHighway:  { file: 'img_icon_highway.png',  width: 16, height: 12, opaque: true, colorKey: null },
    imgIconCement:   { file: 'img_icon_cement.png',   width: 16, height: 12, opaque: true, colorKey: null },
    imgIconCoal:     { file: 'img_icon_coal.png',     width: 16, height: 12, opaque: true, colorKey: null },
    imgIconData:     { file: 'img_icon_data.png',     width: 16, height: 12, opaque: true, colorKey: null },

    // Game HUD & item frames
    imgOceanBar:         { file: 'img_ocean_bar.png',         width: 316, height: 34,  opaque: true, colorKey: null },
    imgSteamBar:         { file: 'img_steam_bar.png',         width: 316, height: 34,  opaque: true, colorKey: null },
    imgSteamBarDps:      { file: 'img_steam_bar_dps.png',      width: 316, height: 34,  opaque: true, colorKey: null },
    imgGameItemBg:       { file: 'img_game_item_bg.png',       width: 100, height: 20,  opaque: true, colorKey: null },
    imgGameItemVertBg:   { file: 'img_game_item_vert_bg.png',   width: 20,  height: 130, opaque: true, colorKey: null },
    imgGameItemBgAccent: { file: 'img_game_item_bg_accent.png', width: 100, height: 20,  opaque: true, colorKey: null },

    // Menu UI
    imgMenuInactive:     { file: 'img_menu_inactive.png',     width: 50,  height: 30,  opaque: true, colorKey: null },
    imgMenuActive:       { file: 'img_menu_active.png',       width: 50,  height: 30,  opaque: true, colorKey: null },
    imgMenuUp:           { file: 'img_menu_up.png',           width: 50,  height: 30,  opaque: true, colorKey: null },
    imgMenuClose:        { file: 'img_menu_close.png',        width: 50,  height: 30,  opaque: true, colorKey: null },
    imgMenuDown:         { file: 'img_menu_down.png',         width: 50,  height: 30,  opaque: true, colorKey: null },
    imgMenuBg:           { file: 'img_menu_bg.png',           width: 320, height: 240, opaque: true, colorKey: null },
    imgMenuDescBg:       { file: 'img_menu_desc_bg.png',       width: 312, height: 60,  opaque: true, colorKey: null },
    imgMenuDescArrow:    { file: 'img_menu_desc_arrow.png',    width: 21,  height: 32,  opaque: true, colorKey: null },
    imgMenuItemBg:       { file: 'img_menu_item_bg.png',       width: 274, height: 20,  opaque: true, colorKey: null },
    imgMenuItemSelectBg: { file: 'img_menu_item_select_bg.png', width: 274, height: 20,  opaque: true, colorKey: null },
    imgMenuSliderBg:     { file: 'img_menu_slider_bg.png',     width: 9,   height: 92,  opaque: true, colorKey: null },
    imgMenuSliderKnob:   { file: 'img_menu_slider_knob.png',   width: 9,   height: 19,  opaque: true, colorKey: null }
  };

  var DIGITS = ['img0', 'img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8', 'img9'];

  // Alias lookup so callers can pass 'imgIconBurger', 'IconBurger', or 'ImgType_IconBurger'
  var ALIASES = {};
  var manifestKeys = Object.keys(MANIFEST);
  for (var i = 0; i < manifestKeys.length; i++) {
    var k = manifestKeys[i];
    ALIASES[k] = k;
    if (k.indexOf('img') === 0 && k.length > 3 && k[3] >= 'A' && k[3] <= 'Z') {
      var shortName = k.slice(3);
      ALIASES[shortName] = k;
      ALIASES['ImgType_' + shortName] = k;
    }
  }

  function resolveKey(key) {
    if (typeof key === 'number' && key >= 0 && key <= 9) {
      return DIGITS[key];
    }
    return ALIASES[key] || key;
  }

  var images = {};
  var loadPromise = null;
  var loadedBasePath = null;

  function loadImage(key, src, meta) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        if (img.naturalWidth !== meta.width || img.naturalHeight !== meta.height) {
          console.warn(
            '[BoilAssets] Dimension mismatch for ' + key + ': expected ' +
            meta.width + 'x' + meta.height + ', got ' +
            img.naturalWidth + 'x' + img.naturalHeight
          );
        }
        images[key] = img;
        resolve(img);
      };
      img.onerror = function () {
        reject(new Error('[BoilAssets] Failed to load asset: ' + key + ' (' + src + ')'));
      };
      img.src = src;
    });
  }

  var BoilAssets = {
    BASE_PATH: 'game/assets/',
    MANIFEST: MANIFEST,
    DIGITS: DIGITS,
    COLORS: COLORS,
    RAW565: RAW565,
    images: images,
    ready: false,
    rgb565ToHex: rgb565ToHex,

    resolveKey: resolveKey,

    getMeta: function (key) {
      var k = resolveKey(key);
      return MANIFEST[k] || null;
    },

    get: function (key) {
      var k = resolveKey(key);
      return images[k] || null;
    },

    getDigit: function (digit) {
      var d = digit | 0;
      return d >= 0 && d <= 9 ? (images[DIGITS[d]] || null) : null;
    },

    load: function (basePath) {
      var prefix = basePath !== undefined ? basePath : BoilAssets.BASE_PATH;
      if (prefix && prefix[prefix.length - 1] !== '/') {
        prefix += '/';
      }
      if (loadPromise && loadedBasePath === prefix) {
        return loadPromise;
      }
      loadedBasePath = prefix;
      BoilAssets.ready = false;

      var keys = Object.keys(MANIFEST);
      var promises = new Array(keys.length);
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        var meta = MANIFEST[key];
        promises[j] = loadImage(key, prefix + meta.file, meta);
      }

      loadPromise = Promise.all(promises).then(function () {
        BoilAssets.ready = true;
        return images;
      });
      return loadPromise;
    }
  };

  BoilAssets.loadAll = BoilAssets.load;

  global.BoilAssets = BoilAssets;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BoilAssets;
  }
})(typeof window !== 'undefined' ? window : globalThis);
