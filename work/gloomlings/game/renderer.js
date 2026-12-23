// Gloomlings 200x200 1-bit E-Ink Renderer
// Faithful port of Drawing.h, Drawing.cpp, and M5Unified/OpenFontRender primitives.
// Classic browser IIFE exposing window.GloomlingsRenderer.
(function (global) {
  'use strict';

  var TFT_BLACK = 0x0000;
  var TFT_WHITE = 0xFFFF;
  var DEFAULT_WIDTH = 200;
  var DEFAULT_HEIGHT = 200;

  // Authentic 1-bit e-ink colors tuned to the real Gloomlings M5CoreInk display photos.
  // Deep matte charcoal black and warm chalky off-white e-ink capsules.
  var DEFAULT_BG_RGB = [23, 24, 23];     // #171817
  var DEFAULT_FG_RGB = [232, 230, 222];  // #e8e6de

  // Calibrated to match real ESP32 OpenFontRender + 1-bit EPD hardware output
  // (verified visually against gloomlings_pic_001_sm.png & gloomlings_pic_004_sm.png):
  // - Simpletown at 16px + threshold 140 snaps strokes cleanly to crisp 1px pixel stems
  //   with clean column spacing across 3-column Treasure/Path labels.
  // - Zentras at 23px + threshold 136 preserves crisp gothic serifs matching hardware scale.
  var FONT_REGULAR_NAME = 'Simpletown';
  var FONT_REGULAR_SIZE = 16;
  var FONT_REGULAR_ASCENDER = 11;

  var FONT_HERO_NAME = 'Zentras';
  var FONT_HERO_SIZE = 23;
  var FONT_HERO_ASCENDER = 28;

  var DEFAULT_ALPHA_THRESHOLD_REGULAR = 140;
  var DEFAULT_ALPHA_THRESHOLD_HERO = 136;

  function parseColorToRgb(value, fallback) {
    if (Array.isArray(value) && value.length >= 3) {
      return [value[0] & 0xFF, value[1] & 0xFF, value[2] & 0xFF];
    }
    if (typeof value === 'string') {
      var hex = value.trim().replace(/^#/, '');
      if (hex.length === 3) {
        return [
          parseInt(hex[0] + hex[0], 16),
          parseInt(hex[1] + hex[1], 16),
          parseInt(hex[2] + hex[2], 16)
        ];
      }
      if (hex.length === 6) {
        return [
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16)
        ];
      }
    }
    return fallback.slice();
  }

  function GloomlingsRenderer(canvas, assets, options) {
    var opts = options || {};
    this.assets = assets || global.GLOOMLINGS_ASSETS || null;

    var constants = (this.assets && this.assets.CONSTANTS) ? this.assets.CONSTANTS : {};
    this.width = constants.DISPLAY_WIDTH || DEFAULT_WIDTH;
    this.height = constants.DISPLAY_HEIGHT || DEFAULT_HEIGHT;
    this.whiteOnBlack = (typeof constants.WHITE_ON_BLACK === 'boolean') ? constants.WHITE_ON_BLACK : true;

    this.canvas = canvas || null;
    this.ctx = null;
    this.imageData = null;

    // 1-bit monochrome framebuffer: 0 = TFT_BLACK, 1 = TFT_WHITE.
    this.pixels = new Uint8Array(this.width * this.height);

    this.bgRgb = parseColorToRgb(opts.bgColor, DEFAULT_BG_RGB);
    this.fgRgb = parseColorToRgb(opts.fgColor, DEFAULT_FG_RGB);

    this.fontRegular = opts.fontRegular || FONT_REGULAR_NAME;
    this.fontHero = opts.fontHero || FONT_HERO_NAME;
    this.fontRegularSize = (typeof opts.fontRegularSize === 'number') ? opts.fontRegularSize : FONT_REGULAR_SIZE;
    this.fontHeroSize = (typeof opts.fontHeroSize === 'number') ? opts.fontHeroSize : FONT_HERO_SIZE;
    this.fontRegularAscender = (typeof opts.fontRegularAscender === 'number') ? opts.fontRegularAscender : FONT_REGULAR_ASCENDER;
    this.fontHeroAscender = (typeof opts.fontHeroAscender === 'number') ? opts.fontHeroAscender : FONT_HERO_ASCENDER;
    this.alphaThreshold = (typeof opts.alphaThreshold === 'number') ? opts.alphaThreshold : DEFAULT_ALPHA_THRESHOLD_REGULAR;
    this.alphaThresholdHero = (typeof opts.alphaThresholdHero === 'number')
      ? opts.alphaThresholdHero
      : ((typeof opts.alphaThreshold === 'number') ? opts.alphaThreshold : DEFAULT_ALPHA_THRESHOLD_HERO);

    this.einkFlashEnabled = (opts.einkFlashEnabled !== undefined) ? Boolean(opts.einkFlashEnabled) : true;
    this.einkFlashDurationMs = (typeof opts.einkFlashDurationMs === 'number') ? opts.einkFlashDurationMs : 55;
    this.onEinkFlash = (typeof opts.onEinkFlash === 'function') ? opts.onEinkFlash : null;

    this._writeDepth = 0;
    this._pendingFullRefresh = false;
    this._hasPresentedOnce = false;
    this._flashTimer = null;
    this._sleeping = false;

    this._textCanvas = null;
    this._textCtx = null;
    this._textPadX = 12;
    this._textPadY = 16;

    if (this.canvas) {
      if (this.canvas.width !== this.width) {
        this.canvas.width = this.width;
      }
      if (this.canvas.height !== this.height) {
        this.canvas.height = this.height;
      }
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      if (this.ctx) {
        this.ctx.imageSmoothingEnabled = false;
        this.imageData = this.ctx.createImageData(this.width, this.height);
      }
    }

    this._initTextCanvas();
  }

  GloomlingsRenderer.TFT_BLACK = TFT_BLACK;
  GloomlingsRenderer.TFT_WHITE = TFT_WHITE;

  GloomlingsRenderer.prototype._initTextCanvas = function () {
    if (typeof document === 'undefined' || !document.createElement) {
      return;
    }
    this._textCanvas = document.createElement('canvas');
    this._textCanvas.width = 256;
    this._textCanvas.height = 80;
    this._textCtx = this._textCanvas.getContext('2d', { willReadFrequently: true });
  };

  GloomlingsRenderer.prototype._colorToBit = function (color) {
    if (color === TFT_BLACK || color === 0 || color === false) {
      return 0;
    }
    return 1;
  };

  // --- Drawing.h / Drawing.cpp color helpers ---

  GloomlingsRenderer.prototype.gFgColor = function () {
    return this.whiteOnBlack ? TFT_WHITE : TFT_BLACK;
  };

  GloomlingsRenderer.prototype.gBgColor = function () {
    return this.whiteOnBlack ? TFT_BLACK : TFT_WHITE;
  };

  // --- M5.Display batching & framebuffer presentation ---

  GloomlingsRenderer.prototype.startWrite = function () {
    this._writeDepth += 1;
  };

  GloomlingsRenderer.prototype.endWrite = function () {
    if (this._writeDepth > 0) {
      this._writeDepth -= 1;
    }
    if (this._writeDepth === 0) {
      this.flush();
    }
  };

  GloomlingsRenderer.prototype._cancelFlash = function () {
    if (this._flashTimer !== null) {
      clearTimeout(this._flashTimer);
      this._flashTimer = null;
    }
  };

  GloomlingsRenderer.prototype._blitFramebuffer = function (invert) {
    if (!this.ctx || !this.imageData) {
      return;
    }
    var pixels = this.pixels;
    var data = this.imageData.data;
    var fg = this.fgRgb;
    var bg = this.bgRgb;
    var len = pixels.length;

    for (var i = 0, o = 0; i < len; i++, o += 4) {
      var isLit = invert ? (pixels[i] === 0) : (pixels[i] !== 0);
      var rgb = isLit ? fg : bg;
      data[o] = rgb[0];
      data[o + 1] = rgb[1];
      data[o + 2] = rgb[2];
      data[o + 3] = 255;
    }

    this.ctx.putImageData(this.imageData, 0, 0);
  };

  GloomlingsRenderer.prototype.flush = function () {
    var shouldFlash = this._pendingFullRefresh && this.einkFlashEnabled && this._hasPresentedOnce;
    this._pendingFullRefresh = false;
    this._hasPresentedOnce = true;

    this._cancelFlash();

    if (shouldFlash && this.einkFlashDurationMs > 0) {
      if (this.onEinkFlash) {
        try {
          this.onEinkFlash();
        } catch (err) {
          // Ignore callback errors so rendering never breaks.
        }
      }
      this._blitFramebuffer(true);
      var self = this;
      this._flashTimer = setTimeout(function () {
        self._flashTimer = null;
        self._blitFramebuffer(false);
      }, this.einkFlashDurationMs);
      return;
    }

    this._blitFramebuffer(false);
  };

  GloomlingsRenderer.prototype.display = function () {
    this.flush();
  };

  GloomlingsRenderer.prototype.sleep = function () {
    this._sleeping = true;
    this._cancelFlash();
    // E-ink retains the final crisp frame on sleep.
    this._blitFramebuffer(false);
  };

  GloomlingsRenderer.prototype.wakeup = function () {
    this._sleeping = false;
  };

  GloomlingsRenderer.prototype.setEinkFlashEnabled = function (enabled) {
    this.einkFlashEnabled = Boolean(enabled);
    if (!this.einkFlashEnabled) {
      this._cancelFlash();
      this._blitFramebuffer(false);
    }
  };

  // --- M5.Display drawing primitives ---

  GloomlingsRenderer.prototype.clear = function (color) {
    var bit = this._colorToBit(color !== undefined ? color : this.gBgColor());
    this.pixels.fill(bit);
    this._pendingFullRefresh = true;
    if (this._writeDepth === 0) {
      this.flush();
    }
  };

  GloomlingsRenderer.prototype.fillScreen = function (color) {
    this.clear(color);
  };

  GloomlingsRenderer.prototype.drawPixel = function (x, y, color) {
    var ix = x | 0;
    var iy = y | 0;
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) {
      return;
    }
    this.pixels[iy * this.width + ix] = this._colorToBit(color);
  };

  GloomlingsRenderer.prototype.drawFastHLine = function (x, y, w, color) {
    var iy = y | 0;
    if (iy < 0 || iy >= this.height || w <= 0) {
      return;
    }
    var x0 = x | 0;
    var x1 = x0 + (w | 0);
    if (x0 < 0) x0 = 0;
    if (x1 > this.width) x1 = this.width;
    if (x0 >= x1) return;

    var bit = this._colorToBit(color);
    var rowOffset = iy * this.width;
    this.pixels.fill(bit, rowOffset + x0, rowOffset + x1);
  };

  GloomlingsRenderer.prototype.fillRect = function (x, y, width, height, color) {
    var w = width | 0;
    var h = height | 0;
    if (w <= 0 || h <= 0) {
      return;
    }
    var x0 = x | 0;
    var y0 = y | 0;
    var x1 = x0 + w;
    var y1 = y0 + h;

    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > this.width) x1 = this.width;
    if (y1 > this.height) y1 = this.height;
    if (x0 >= x1 || y0 >= y1) {
      return;
    }

    var bit = this._colorToBit(color);
    var stride = this.width;
    for (var py = y0; py < y1; py++) {
      var rowOffset = py * stride;
      this.pixels.fill(bit, rowOffset + x0, rowOffset + x1);
    }

    if (this._writeDepth === 0) {
      this.flush();
    }
  };

  GloomlingsRenderer.prototype.drawRect = function (x, y, width, height, color) {
    var ix = x | 0;
    var iy = y | 0;
    var w = width | 0;
    var h = height | 0;
    if (w <= 0 || h <= 0) {
      return;
    }
    this.startWrite();
    this.drawFastHLine(ix, iy, w, color);
    this.drawFastHLine(ix, iy + h - 1, w, color);
    for (var py = iy; py < iy + h; py++) {
      this.drawPixel(ix, py, color);
      this.drawPixel(ix + w - 1, py, color);
    }
    this.endWrite();
  };

  GloomlingsRenderer.prototype.drawLine = function (x0, y0, x1, y1, color) {
    var ix0 = x0 | 0;
    var iy0 = y0 | 0;
    var ix1 = x1 | 0;
    var iy1 = y1 | 0;
    var dx = Math.abs(ix1 - ix0);
    var dy = Math.abs(iy1 - iy0);
    var sx = ix0 < ix1 ? 1 : -1;
    var sy = iy0 < iy1 ? 1 : -1;
    var err = dx - dy;

    this.startWrite();
    while (true) {
      this.drawPixel(ix0, iy0, color);
      if (ix0 === ix1 && iy0 === iy1) {
        break;
      }
      var e2 = err * 2;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
    this.endWrite();
  };

  GloomlingsRenderer.prototype.fillCircle = function (cx, cy, r, color) {
    var icx = cx | 0;
    var icy = cy | 0;
    var ir = r | 0;
    if (ir < 0) return;

    this.startWrite();
    var r2 = ir * ir;
    for (var dy = -ir; dy <= ir; dy++) {
      var span = Math.floor(Math.sqrt(r2 - dy * dy));
      this.drawFastHLine(icx - span, icy + dy, span * 2 + 1, color);
    }
    this.endWrite();
  };

  // --- Drawing.cpp bitmap & rect functions ---

  GloomlingsRenderer.prototype.gIsPixelSet = function (byteArray, arraySize, index) {
    var byteIndex = index >> 3;
    var bitPosition = 7 - (index & 7);
    if (byteIndex >= 0 && byteIndex < arraySize) {
      var bitMask = 1 << bitPosition;
      return (byteArray[byteIndex] & bitMask) !== 0;
    }
    return false;
  };

  GloomlingsRenderer.prototype.gStampImg = function (img, size, width, x, y, scale) {
    this.startWrite();

    var fgColor = this.gFgColor();
    var bgColor = this.gBgColor();
    var ix = x | 0;
    var iy = y | 0;
    var iscale = scale | 0;
    var numPixels = size * 8;

    for (var i = 0; i < numPixels; i++) {
      var posx = ix + ((i % width) * iscale);
      var posy = iy + (Math.floor(i / width) * iscale);
      var bit = this.gIsPixelSet(img, size, i);
      var color = bit ? fgColor : bgColor;
      this.fillRect(posx, posy, iscale, iscale, color);
    }

    this.endWrite();
  };

  GloomlingsRenderer.prototype.gStampImgRows = function (img, size, width, x, y, scale, rowMin, rowMax) {
    this.startWrite();

    var fgColor = this.gFgColor();
    var bgColor = this.gBgColor();
    var ix = x | 0;
    var iy = y | 0;
    var iscale = scale | 0;
    var numPixels = size * 8;

    for (var i = 0; i < numPixels; i++) {
      var posx = ix + ((i % width) * iscale);
      var posy = iy + (Math.floor(i / width) * iscale);
      if (posy >= rowMin && posy <= rowMax) {
        var bit = this.gIsPixelSet(img, size, i);
        var color = bit ? fgColor : bgColor;
        this.fillRect(posx, posy, iscale, iscale, color);
      }
    }

    this.endWrite();
  };

  GloomlingsRenderer.prototype.gDrawImg = function (type, x, y, scale) {
    if (!this.assets || !this.assets.IMAGES) {
      return;
    }
    var entry = this.assets.IMAGES[type];
    if (!entry) {
      return;
    }
    this.gStampImg(entry.bytes, entry.size, entry.width, x, y, scale);
  };

  GloomlingsRenderer.prototype.gDrawImgRows = function (type, x, y, scale, rowMin, rowMax) {
    if (!this.assets || !this.assets.IMAGES) {
      return;
    }
    var entry = this.assets.IMAGES[type];
    if (!entry) {
      return;
    }
    this.gStampImgRows(entry.bytes, entry.size, entry.width, x, y, scale, rowMin, rowMax);
  };

  GloomlingsRenderer.prototype.gDrawRect = function (x, y, width, height, color) {
    this.startWrite();
    this.fillRect(x, y, width, height, color);
    this.endWrite();
  };

  // --- 1-bit monochrome text rendering matching OpenFontRender ---

  GloomlingsRenderer.prototype._getFontSpec = function (isHero) {
    var size = isHero ? this.fontHeroSize : this.fontRegularSize;
    var family = isHero ? this.fontHero : this.fontRegular;
    return size + 'px "' + family + '", monospace';
  };

  GloomlingsRenderer.prototype.getTextWidth = function (s, isHero) {
    var str = (s === null || s === undefined) ? '' : String(s);
    if (str.length === 0) {
      return 0;
    }
    if (!this._textCtx) {
      return str.length * (isHero ? 12 : 9);
    }
    var ctx = this._textCtx;
    ctx.font = this._getFontSpec(isHero);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    var metrics = ctx.measureText(str);
    var advanceW = Math.round(metrics.width);
    if (typeof metrics.actualBoundingBoxRight === 'number' && metrics.actualBoundingBoxRight > advanceW) {
      return Math.ceil(metrics.actualBoundingBoxRight);
    }
    return advanceW;
  };

  GloomlingsRenderer.prototype._drawTextInternal = function (s, x, y, color, isHero) {
    var str = (s === null || s === undefined) ? '' : String(s);
    if (str.length === 0 || !this._textCtx || !this._textCanvas) {
      return;
    }

    var ctx = this._textCtx;
    var canvas = this._textCanvas;
    var padX = this._textPadX;
    var padY = this._textPadY;
    var ascender = isHero ? this.fontHeroAscender : this.fontRegularAscender;

    ctx.font = this._getFontSpec(isHero);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    var metrics = ctx.measureText(str);
    var rightExtent = Math.ceil(Math.max(metrics.width, metrics.actualBoundingBoxRight || 0));
    var regionW = Math.min(512, Math.max(32, rightExtent + padX * 2 + 8));
    var regionH = isHero ? 72 : 48;

    if (canvas.width < regionW) {
      canvas.width = regionW;
    }
    if (canvas.height < regionH) {
      canvas.height = regionH;
    }

    // Re-apply font settings in case canvas resize reset context state.
    ctx.clearRect(0, 0, regionW, regionH);
    ctx.font = this._getFontSpec(isHero);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(str, padX, padY + ascender);

    var imgData = ctx.getImageData(0, 0, regionW, regionH);
    var data = imgData.data;
    var threshold = isHero ? this.alphaThresholdHero : this.alphaThreshold;
    var bit = this._colorToBit(color);
    var baseX = Math.trunc(x) - padX;
    var baseY = Math.trunc(y) - padY;
    var w = this.width;
    var h = this.height;
    var pixels = this.pixels;

    this.startWrite();
    for (var py = 0; py < regionH; py++) {
      var destY = baseY + py;
      if (destY < 0 || destY >= h) {
        continue;
      }
      var rowOut = destY * w;
      var rowIn = py * regionW;
      for (var px = 0; px < regionW; px++) {
        var alpha = data[(rowIn + px) * 4 + 3];
        if (alpha >= threshold) {
          var destX = baseX + px;
          if (destX >= 0 && destX < w) {
            pixels[rowOut + destX] = bit;
          }
        }
      }
    }
    this.endWrite();
  };

  GloomlingsRenderer.prototype.gDrawText = function (s, x, y, c) {
    this._drawTextInternal(s, x, y, c, false);
  };

  GloomlingsRenderer.prototype.gDrawHeroText = function (s, x, y, c) {
    this._drawTextInternal(s, x, y, c, true);
  };

  GloomlingsRenderer.prototype.gDrawTextCentered = function (s, x, y, c) {
    var width = this.getTextWidth(s, false);
    this.gDrawText(s, (x | 0) - Math.trunc(width / 2), y, c);
  };

  GloomlingsRenderer.prototype.gDrawHeroTextCentered = function (s, x, y, c) {
    var width = this.getTextWidth(s, true);
    this.gDrawHeroText(s, (x | 0) - Math.trunc(width / 2), y, c);
  };

  GloomlingsRenderer.prototype.gDrawTextRightJustified = function (s, x, y, c) {
    var width = this.getTextWidth(s, false);
    this.gDrawText(s, (x | 0) - width, y, c);
  };

  GloomlingsRenderer.prototype.destroy = function () {
    this._cancelFlash();
  };

  global.GloomlingsRenderer = GloomlingsRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
