(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BoilRenderer = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var LCD_WIDTH = 320;
  var LCD_HEIGHT = 240;

  var COLOR_ACCENT = 0xee09;
  var COLOR_BAD = 0xe062;
  var COLOR_SOFT = 0x6db5;
  var TFT_WHITE = 0xffff;
  var TFT_BLACK = 0x0000;

  function rgb565ToCss(c) {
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

  function digitTypeColor(digitType) {
    switch (digitType) {
      case 'accent':
        return COLOR_ACCENT;
      case 'no':
        return COLOR_BAD;
      case 'soft':
        return COLOR_SOFT;
      case 'norm':
      default:
        return TFT_WHITE;
    }
  }

  /**
   * Pixel-accurate 320x240 Canvas2D renderer matching Clicker_01 Drawing.cpp.
   * Preserves the M5Stack LCD retained framebuffer model (incremental draws
   * paint directly onto the persistent 320x240 surface without clearing).
   */
  function BoilRenderer(canvas, assets, font) {
    this.canvas = canvas;
    this.assets = assets || (typeof window !== 'undefined' ? window.BoilAssets : null);
    this.font = font || (typeof window !== 'undefined' ? window.BoilFont : null);

    if (canvas) {
      if (canvas.width !== LCD_WIDTH) canvas.width = LCD_WIDTH;
      if (canvas.height !== LCD_HEIGHT) canvas.height = LCD_HEIGHT;
      this.ctx = canvas.getContext('2d', { alpha: false });
      if (this.ctx) {
        this.ctx.imageSmoothingEnabled = false;
      }
    } else {
      this.ctx = null;
    }
  }

  BoilRenderer.prototype.fillRect = function (x, y, w, h, color) {
    if (!this.ctx) return;
    this.ctx.fillStyle = rgb565ToCss(color);
    this.ctx.fillRect(Math.trunc(x), Math.trunc(y), Math.trunc(w), Math.trunc(h));
  };

  BoilRenderer.prototype.clear = function (color) {
    this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, color === undefined ? TFT_BLACK : color);
  };

  /**
   * Matches gDrawImg(ImgType type, int x, int y) (`Drawing.cpp:98-210`).
   * Opaque pixel-exact blit using BoilAssets.
   */
  BoilRenderer.prototype.drawImg = function (imgType, x, y) {
    if (!this.ctx || !this.assets) return;
    var img = this.assets.get(imgType);
    if (!img) return;
    var meta = typeof this.assets.getMeta === 'function' ? this.assets.getMeta(imgType) : null;
    this.ctx.imageSmoothingEnabled = false;
    var dx = Math.trunc(x);
    var dy = Math.trunc(y);
    if (meta && meta.width && meta.height) {
      this.ctx.drawImage(img, dx, dy, meta.width, meta.height);
    } else {
      this.ctx.drawImage(img, dx, dy);
    }
  };

  /**
   * Matches gDrawTitle(int step) (`Drawing.cpp:212-275`).
   */
  BoilRenderer.prototype.drawTitle = function (step) {
    switch (step) {
      case 18:
      case 16:
      case 14:
        this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, 0x0000);
        this.drawAllTitleSteps(true, false);
        break;
      case 12:
      case 10:
        this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, 0x0000);
        this.drawAllTitleSteps(false, false);
        break;
      case 17:
      case 15:
      case 13:
        this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, 0xffff);
        this.drawAllTitleSteps(false, true);
        break;
      case 11:
      case 9:
        this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, 0xffff);
        this.drawAllTitleSteps(false, false);
        break;
      case 8:
      case 7:
      case 6:
      case 5:
      case 4:
      case 3:
        this.drawTitleStep(step, false, false);
        break;
      case 2:
        this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, 0x0000);
        break;
      case 1:
        this.drawTextCentered('to', 100, 0xffff);
        break;
      case 0:
        this.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT, 0x0000);
        this.drawTextCentered('Click', 80, 0xffff);
        break;
    }
  };

  BoilRenderer.prototype.drawAllTitleSteps = function (allWhite, allBlack) {
    for (var i = 3; i < 9; ++i) {
      this.drawTitleStep(i, allWhite, allBlack);
    }
  };

  /**
   * Matches gDrawTitleStep(int step, bool allWhite, bool allBlack) (`Drawing.cpp:283-339`).
   */
  BoilRenderer.prototype.drawTitleStep = function (step, allWhite, allBlack) {
    var col = 0xffff;
    var w = 18;
    var xo = 8;
    var yo = 62;

    switch (step) {
      case 8:
        col = allWhite ? 0xffff : (allBlack ? 0x0000 : 0xff2b);
        this.fillRect(xo, yo, w * 3, w, col);
        this.fillRect(xo + w * 6, yo, w * 2, w, col);
        this.fillRect(xo + w * 10, yo, w * 3, w, col);
        this.fillRect(xo + w * 14, yo, w, w, col);
        break;
      case 7:
        col = allWhite ? 0xffff : (allBlack ? 0x0000 : 0xff2b);
        this.fillRect(xo, yo + w, w, w, col);
        this.fillRect(xo + w * 3, yo + w, w, w, col);
        this.fillRect(xo + w * 5, yo + w, w, w, col);
        this.fillRect(xo + w * 8, yo + w, w, w, col);
        this.fillRect(xo + w * 11, yo + w, w, w, col);
        this.fillRect(xo + w * 14, yo + w, w, w, col);
        break;
      case 6:
        col = allWhite ? 0xffff : (allBlack ? 0x0000 : 0xa985);
        this.fillRect(xo, yo + w * 2, w * 3, w, col);
        this.fillRect(xo + w * 5, yo + w * 2, w, w, col);
        this.fillRect(xo + w * 8, yo + w * 2, w, w, col);
        this.fillRect(xo + w * 11, yo + w * 2, w, w, col);
        this.fillRect(xo + w * 14, yo + w * 2, w, w, col);
        break;
      case 5:
        col = allWhite ? 0xffff : (allBlack ? 0x0000 : 0x8965);
        this.fillRect(xo, yo + w * 3, w, w, col);
        this.fillRect(xo + w * 3, yo + w * 3, w, w, col);
        this.fillRect(xo + w * 5, yo + w * 3, w, w, col);
        this.fillRect(xo + w * 8, yo + w * 3, w, w, col);
        this.fillRect(xo + w * 11, yo + w * 3, w, w, col);
        this.fillRect(xo + w * 14, yo + w * 3, w, w, col);
        break;
      case 4:
        col = allWhite ? 0xffff : (allBlack ? 0x0000 : 0x4968);
        this.fillRect(xo, yo + w * 4, w, w, col);
        this.fillRect(xo + w * 3, yo + w * 4, w, w, col);
        this.fillRect(xo + w * 5, yo + w * 4, w, w, col);
        this.fillRect(xo + w * 8, yo + w * 4, w, w, col);
        this.fillRect(xo + w * 11, yo + w * 4, w, w, col);
        this.fillRect(xo + w * 14, yo + w * 4, w, w, col);
        break;
      case 3:
        col = allWhite ? 0xffff : (allBlack ? 0x0000 : 0x2107);
        this.fillRect(xo + w, yo + w * 5, w * 2, w, col);
        this.fillRect(xo + w * 6, yo + w * 5, w * 2, w, col);
        this.fillRect(xo + w * 10, yo + w * 5, w * 3, w, col);
        this.fillRect(xo + w * 14, yo + w * 5, w * 3, w, col);
        break;
    }
  };

  /**
   * Matches gDrawCircle(int x, int y, int r, uint16_t c) -> M5.Lcd.fillCircle.
   * Exact integer-pixel Adafruit_GFX / LovyanGFX midpoint filled circle (no antialiasing).
   */
  BoilRenderer.prototype.drawCircle = function (x, y, r, color) {
    if (!this.ctx) return;
    var x0 = Math.trunc(x);
    var y0 = Math.trunc(y);
    var rad = Math.trunc(r);
    if (rad < 0) return;

    this.ctx.fillStyle = rgb565ToCss(color);
    // Center vertical strip
    this.ctx.fillRect(x0, y0 - rad, 1, 2 * rad + 1);

    var f = 1 - rad;
    var ddF_x = 1;
    var ddF_y = -2 * rad;
    var dx = 0;
    var dy = rad;
    var py = dy;

    while (dx < dy) {
      if (f >= 0) {
        dy--;
        ddF_y += 2;
        f += ddF_y;
      }
      dx++;
      ddF_x += 2;
      f += ddF_x;

      if (dx < dy + 1) {
        this.ctx.fillRect(x0 + dx, y0 - dy, 1, 2 * dy + 1);
        this.ctx.fillRect(x0 - dx, y0 - dy, 1, 2 * dy + 1);
      }
      if (dy !== py) {
        this.ctx.fillRect(x0 + py, y0 - dx + 1, 1, 2 * (dx - 1) + 1);
        this.ctx.fillRect(x0 - py, y0 - dx + 1, 1, 2 * (dx - 1) + 1);
        py = dy;
      }
    }
  };

  /**
   * Text drawing (`Drawing.cpp:345-357`).
   */
  BoilRenderer.prototype.drawText = function (text, x, y, color) {
    if (!this.ctx || !this.font) return;
    this.font.drawText(this.ctx, text, Math.trunc(x), Math.trunc(y), color);
  };

  BoilRenderer.prototype.drawTextCentered = function (text, y, color) {
    if (!this.ctx || !this.font) return;
    this.font.drawTextCentered(this.ctx, text, Math.trunc(y), color, LCD_WIDTH);
  };

  BoilRenderer.prototype.drawTextRightJustified = function (text, x, y, color) {
    if (!this.ctx || !this.font) return;
    this.font.drawTextRightJustified(this.ctx, text, Math.trunc(x), Math.trunc(y), color);
  };

  /**
   * Matches gDrawCount() (`Drawing.cpp:359-391`).
   */
  BoilRenderer.prototype.drawCount = function (numberModel) {
    if (!this.ctx || !numberModel) return;
    var y = 20;
    var right = 316;
    var digitWidth = 10;
    var drawX = right - digitWidth;

    // Erase leftover leading digits/commas if digit count shrank after purchase
    if (numberModel.lastNumDigitsDrawn > numberModel.numDigits) {
      this.drawImg('SteamBar', 2, 2);
    }

    if (numberModel.numDigits === 0) {
      this.drawCountDigit(0, drawX, y);
      numberModel.lastNumDigitsDrawn = numberModel.numDigits;
      return;
    }

    for (var i = 0; i < numberModel.numDigits; ++i) {
      this.drawCountDigit(numberModel.numArray[i], drawX, y);

      var nextIndex = i + 1;
      if (nextIndex < numberModel.numDigits && nextIndex % 3 === 0) {
        drawX -= 4;
        this.fillRect(drawX, y + 10, 2, 4, TFT_WHITE);
      }

      drawX -= digitWidth;
    }

    numberModel.lastNumDigitsDrawn = numberModel.numDigits;
  };

  /**
   * Matches gDrawTotalCount(int y) (`Drawing.cpp:393-418`).
   */
  BoilRenderer.prototype.drawTotalCount = function (numberModel, y) {
    if (!this.ctx || !numberModel) return;
    var dy = Math.trunc(y);
    var digitWidth = 10;

    if (numberModel.totalNumDigits === 0) {
      this.drawCountDigit(0, 150, dy);
      return;
    }

    var numberWidth = numberModel.totalNumDigits * digitWidth;
    var numCommas = Math.trunc(Math.max(numberModel.totalNumDigits - 1, 0) / 3);
    var commaWidth = numCommas * 4;
    var right = 160 + Math.trunc((numberWidth + commaWidth) / 2);
    var drawX = right - digitWidth;

    for (var i = 0; i < numberModel.totalNumDigits; ++i) {
      this.drawCountDigit(numberModel.totalNumArray[i], drawX, dy);

      var nextIndex = i + 1;
      if (nextIndex < numberModel.totalNumDigits && nextIndex % 3 === 0) {
        drawX -= 4;
        this.fillRect(drawX, dy + 10, 2, 4, TFT_WHITE);
      }

      drawX -= digitWidth;
    }
  };

  /**
   * Matches gDrawCountDigit(int digit, int x, int y) (`Drawing.cpp:420-453`).
   */
  BoilRenderer.prototype.drawCountDigit = function (digit, x, y) {
    if (!this.ctx || !this.assets) return;
    var img = typeof this.assets.getDigit === 'function'
      ? this.assets.getDigit(digit)
      : this.assets.get(digit);
    if (!img) return;
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(img, Math.trunc(x), Math.trunc(y), 8, 12);
  };

  /**
   * Matches gDrawNumberStringLeftJustified (`Drawing.cpp:455-467`).
   */
  BoilRenderer.prototype.drawNumberStringLeftJustified = function (x, y, str, digitType) {
    this.drawText(String(str), x, Math.trunc(y) - 2, digitTypeColor(digitType));
  };

  /**
   * Matches gDrawNumberLeftJustified (`Drawing.cpp:469-484`).
   */
  BoilRenderer.prototype.drawNumberLeftJustified = function (x, y, num, digitType) {
    this.drawText(String(Math.trunc(num)), x, Math.trunc(y) - 2, digitTypeColor(digitType));
  };

  /**
   * Matches gDrawNumberRightJustified (`Drawing.cpp:486-490`).
   */
  BoilRenderer.prototype.drawNumberRightJustified = function (x, y, num, digitType) {
    if (!this.font) return;
    var s = String(Math.trunc(num));
    var w = this.font.getTextWidth(s);
    this.drawNumberLeftJustified(Math.trunc(x) - w, y, num, digitType);
  };

  return BoilRenderer;
});
