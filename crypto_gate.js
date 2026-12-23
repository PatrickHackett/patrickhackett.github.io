/* ============================================================================
   phack.work — Client-Side AES-256-GCM Passphrase Gate & Chunked Media Loader
   Zero backend, zero ES modules, zero fetch() calls.
   ============================================================================ */

(function () {
  "use strict";

  window.PHACK_ENCRYPTED_GATES = window.PHACK_ENCRYPTED_GATES || {};
  window.PHACK_ENCRYPTED_PAYLOADS = window.PHACK_ENCRYPTED_PAYLOADS || {};
  window.PHACK_ENCRYPTED_MEDIA = window.PHACK_ENCRYPTED_MEDIA || {};

  function b64ToBytes(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function isSupported() {
    return Boolean(window.crypto && window.crypto.subtle);
  }

  function deriveAesKey(passphrase, saltB64, iterations) {
    var encoder = new TextEncoder();
    var saltBytes = b64ToBytes(saltB64);
    return window.crypto.subtle
      .importKey("raw", encoder.encode(passphrase), { name: "PBKDF2" }, false, ["deriveKey"])
      .then(function (baseKey) {
        return window.crypto.subtle.deriveKey(
          {
            name: "PBKDF2",
            salt: saltBytes,
            iterations: iterations || 600000,
            hash: "SHA-256"
          },
          baseKey,
          { name: "AES-GCM", length: 256 },
          false,
          ["decrypt"]
        );
      });
  }

  function verifyGate(slug, passphrase) {
    if (!isSupported()) {
      return Promise.reject(new Error("INSECURE_CONTEXT"));
    }
    var gate = window.PHACK_ENCRYPTED_GATES[slug] || window.PHACK_ENCRYPTED_PAYLOADS[slug];
    if (!gate || !gate.ciphertext || !gate.salt || !gate.iv) {
      return Promise.reject(new Error("NO_PAYLOAD"));
    }
    return deriveAesKey(passphrase, gate.salt, gate.iterations)
      .then(function (aesKey) {
        return window.crypto.subtle.decrypt(
          { name: "AES-GCM", iv: b64ToBytes(gate.iv) },
          aesKey,
          b64ToBytes(gate.ciphertext)
        );
      })
      .then(function () {
        return true;
      })
      .catch(function (err) {
        if (err && (err.message === "INSECURE_CONTEXT" || err.message === "NO_PAYLOAD")) {
          throw err;
        }
        throw new Error("INVALID_PASSPHRASE");
      });
  }

  function unlockPage(slug, passphrase) {
    if (!isSupported()) {
      return Promise.reject(new Error("INSECURE_CONTEXT"));
    }
    var payload = window.PHACK_ENCRYPTED_PAYLOADS[slug];
    if (!payload || !payload.ciphertext || !payload.salt || !payload.iv) {
      return Promise.reject(new Error("NO_PAYLOAD"));
    }
    var decoder = new TextDecoder();
    var derivedKey = null;

    return deriveAesKey(passphrase, payload.salt, payload.iterations)
      .then(function (aesKey) {
        derivedKey = aesKey;
        return window.crypto.subtle.decrypt(
          { name: "AES-GCM", iv: b64ToBytes(payload.iv) },
          aesKey,
          b64ToBytes(payload.ciphertext)
        );
      })
      .then(function (plainBuffer) {
        return {
          html: decoder.decode(plainBuffer),
          key: derivedKey,
          mediaIds: payload.mediaIds || []
        };
      })
      .catch(function (err) {
        if (err && (err.message === "INSECURE_CONTEXT" || err.message === "NO_PAYLOAD")) {
          throw err;
        }
        throw new Error("INVALID_PASSPHRASE");
      });
  }

  function loadMediaScript(slug, mediaId) {
    var existing = window.PHACK_ENCRYPTED_MEDIA[slug] && window.PHACK_ENCRYPTED_MEDIA[slug][mediaId];
    if (existing) {
      return Promise.resolve(existing);
    }
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "media/" + encodeURIComponent(mediaId) + ".js";
      s.onload = function () {
        var chunk = window.PHACK_ENCRYPTED_MEDIA[slug] && window.PHACK_ENCRYPTED_MEDIA[slug][mediaId];
        if (chunk) {
          resolve(chunk);
        } else {
          reject(new Error("MEDIA_MISSING"));
        }
      };
      s.onerror = function () {
        reject(new Error("MEDIA_LOAD_ERROR"));
      };
      document.head.appendChild(s);
    });
  }

  function decryptMediaChunk(slug, mediaId, key) {
    return loadMediaScript(slug, mediaId).then(function (chunk) {
      return window.crypto.subtle
        .decrypt(
          { name: "AES-GCM", iv: b64ToBytes(chunk.iv) },
          key,
          b64ToBytes(chunk.ciphertext)
        )
        .then(function (plainBuffer) {
          var blob = new Blob([plainBuffer], { type: chunk.mime || "application/octet-stream" });
          return URL.createObjectURL(blob);
        });
    });
  }

  function storageKey(slug) {
    return "phack_unlock_" + slug;
  }

  function savePassphrase(slug, passphrase) {
    try {
      window.sessionStorage.setItem(storageKey(slug), passphrase);
    } catch (e) { /* ignore storage errors */ }
  }

  function getSavedPassphrase(slug) {
    try {
      return window.sessionStorage.getItem(storageKey(slug)) || "";
    } catch (e) {
      return "";
    }
  }

  function clearPassphrase(slug) {
    try {
      window.sessionStorage.removeItem(storageKey(slug));
    } catch (e) { /* ignore storage errors */ }
  }

  window.PHACK_CRYPTO = {
    isSupported: isSupported,
    verifyGate: verifyGate,
    unlockPage: unlockPage,
    decrypt: function (slug, passphrase) {
      return unlockPage(slug, passphrase).then(function (res) { return res.html; });
    },
    decryptMediaChunk: decryptMediaChunk,
    savePassphrase: savePassphrase,
    getSavedPassphrase: getSavedPassphrase,
    clearPassphrase: clearPassphrase
  };
})();
