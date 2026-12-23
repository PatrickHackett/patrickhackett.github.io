(function () {
  "use strict";

  var data = window.SITE_DATA;
  var cryptoGate = window.PHACK_CRYPTO;
  var slug = document.body.dataset.projectSlug;
  var projects = data.projects;
  var idx = projects.findIndex(function (p) { return p.slug === slug; });
  if (idx < 0) return;

  var project = projects[idx];
  var prev = idx > 0 ? projects[idx - 1] : null;
  var next = idx < projects.length - 1 ? projects[idx + 1] : null;

  document.title = project.title + " — Private Archive — www.phack.work";

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Track created blob URLs so re-locking cleans them up
  var activeBlobUrls = [];
  function revokeBlobs() {
    activeBlobUrls.forEach(function (u) {
      try { URL.revokeObjectURL(u); } catch (e) { }
    });
    activeBlobUrls = [];
  }

  // Header
  var header = document.getElementById("workHeader");
  header.innerHTML =
    '<div class="work-brand">' +
    '<a class="work-back" href="../../index.html">← www.phack.work</a>' +
    '<button type="button" class="night-toggle" id="nightToggle" aria-pressed="false" aria-label="Toggle starry night mode">' +
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"/>' +
    '</svg>' +
    '</button>' +
    '</div>' +
    '<div class="work-header-tools">' +
    '<button type="button" class="lock-reset-btn" id="lockResetBtn" style="display:none;">Lock Page</button>' +
    '<button type="button" class="work-email-pill" id="emailBtn">' +
    '<span>' + escapeAttr(data.profile.email) + '</span>' +
    '<span class="stamp" aria-hidden="true">COPIED</span>' +
    '</button>' +
    '</div>';

  if (window.SITE_NIGHT) {
    window.SITE_NIGHT.init(document.getElementById("nightToggle"));
  }

  var emailBtn = document.getElementById("emailBtn");
  emailBtn.addEventListener("click", function () {
    window.copyEmail(data.profile.email, function () {
      emailBtn.classList.remove("stamped");
      void emailBtn.offsetWidth;
      emailBtn.classList.add("stamped");
      setTimeout(function () { emailBtn.classList.remove("stamped"); }, 1200);
    });
  });

  var lockResetBtn = document.getElementById("lockResetBtn");
  var main = document.getElementById("workMain");

  function hydrateEncryptedVideos(container, key) {
    var slots = Array.prototype.slice.call(container.querySelectorAll(".enc-video-slot[data-enc-video]"));
    slots.forEach(function (slot) {
      var videoMediaId = slot.getAttribute("data-enc-video");
      var posterMediaId = slot.getAttribute("data-enc-poster");
      var duration = slot.getAttribute("data-duration") || "";
      var autoload = slot.getAttribute("data-autoload") === "true";
      var posterBlobUrl = "";

      slot.classList.add("work-video-wrap");
      slot.innerHTML =
        '<div class="enc-video-cover">' +
        '<button type="button" class="enc-video-play-btn">' +
        '<span class="enc-play-tri">▶</span>' +
        '<span>Play Video' + (duration ? ' · ' + escapeAttr(duration) : '') + '</span>' +
        '</button>' +
        '</div>';

      var cover = slot.querySelector(".enc-video-cover");
      var playBtn = slot.querySelector(".enc-video-play-btn");

      function loadVideo(shouldAutoplay) {
        if (slot.dataset.loading === "1") return;
        slot.dataset.loading = "1";
        playBtn.disabled = true;
        playBtn.innerHTML = '<span>Decrypting video…</span>';

        cryptoGate.decryptMediaChunk(slug, videoMediaId, key)
          .then(function (videoBlobUrl) {
            activeBlobUrls.push(videoBlobUrl);
            var vid = document.createElement("video");
            vid.controls = true;
            vid.playsInline = true;
            vid.preload = "metadata";
            if (posterBlobUrl) vid.poster = posterBlobUrl;
            vid.src = videoBlobUrl;
            slot.innerHTML = "";
            slot.appendChild(vid);
            if (shouldAutoplay) {
              vid.play().catch(function () { });
            }
          })
          .catch(function () {
            slot.dataset.loading = "0";
            playBtn.disabled = false;
            playBtn.innerHTML = '<span>Failed to decrypt — Retry</span>';
          });
      }

      playBtn.addEventListener("click", function () {
        loadVideo(true);
      });

      if (posterMediaId) {
        cryptoGate.decryptMediaChunk(slug, posterMediaId, key)
          .then(function (url) {
            posterBlobUrl = url;
            activeBlobUrls.push(url);
            var img = document.createElement("img");
            img.src = url;
            img.alt = "";
            img.className = "enc-video-poster-img";
            cover.insertBefore(img, playBtn);
          })
          .catch(function () { });
      }

      if (autoload) {
        loadVideo(false);
      }
    });
  }

  function hydrateEncryptedMedia(container, key) {
    hydrateEncryptedVideos(container, key);

    var imgs = Array.prototype.slice.call(container.querySelectorAll("img[data-enc-media]"));
    var loops = Array.prototype.slice.call(container.querySelectorAll("video[data-enc-loop]"));
    var total = imgs.length + loops.length;
    if (!total) return;

    var statusEl = document.getElementById("mediaDecryptStatus");
    var done = 0;
    function tick(failed) {
      done += 1;
      if (!statusEl) return;
      if (done === total) {
        statusEl.textContent = failed
          ? "Unlocked (some media chunks failed to load)"
          : "Unlocked";
      } else {
        statusEl.textContent = "Decrypting media (" + done + "/" + total + ")…";
      }
    }
    if (statusEl) {
      statusEl.textContent = "Decrypting media (0/" + total + ")…";
    }

    var anyFailed = false;
    imgs.forEach(function (img) {
      var mediaId = img.getAttribute("data-enc-media");
      cryptoGate.decryptMediaChunk(slug, mediaId, key)
        .then(function (blobUrl) {
          activeBlobUrls.push(blobUrl);
          img.src = blobUrl;
          img.removeAttribute("data-enc-media");
          var btn = img.closest(".gallery-item");
          if (btn) {
            btn.setAttribute("data-lightbox-src", blobUrl);
          } else {
            img.setAttribute("data-lightbox-src", blobUrl);
          }
          tick(anyFailed);
        })
        .catch(function () {
          anyFailed = true;
          tick(anyFailed);
        });
    });

    loops.forEach(function (vid) {
      var mediaId = vid.getAttribute("data-enc-loop");
      cryptoGate.decryptMediaChunk(slug, mediaId, key)
        .then(function (blobUrl) {
          activeBlobUrls.push(blobUrl);
          vid.src = blobUrl;
          vid.removeAttribute("data-enc-loop");
          vid.play().catch(function () { });
          var btn = vid.closest(".gallery-item");
          if (btn) {
            btn.setAttribute("data-lightbox-video", blobUrl);
          } else {
            vid.setAttribute("data-lightbox-video", blobUrl);
          }
          tick(anyFailed);
        })
        .catch(function () {
          anyFailed = true;
          tick(anyFailed);
        });
    });
  }

  function showUnlocked(result) {
    revokeBlobs();
    lockResetBtn.style.display = "inline-flex";
    main.innerHTML =
      '<div class="work-intro">' +
      '<p class="work-meta-kicker">' + escapeAttr(project.studio) + ' • ' + escapeAttr(project.year) + '</p>' +
      '<h1 class="work-title">' + escapeAttr(project.title) + ' (' + escapeAttr(project.year) + ')</h1>' +
      '</div>' +
      '<div class="unlocked-badge-row">' +
      '<span class="unlocked-badge" id="mediaDecryptStatus">Unlocked</span>' +
      '</div>' +
      '<div class="unlocked-shell">' +
      '<div class="unlocked-content" id="unlockedContent"></div>' +
      '</div>';

    var container = document.getElementById("unlockedContent");
    container.innerHTML = result.html;
    hydrateEncryptedMedia(container, result.key);
  }

  function showGate(initialMsg) {
    revokeBlobs();
    lockResetBtn.style.display = "none";
    main.innerHTML =
      '<div class="work-intro">' +
      '<p class="work-meta-kicker">' + escapeAttr(project.studio) + ' • ' + escapeAttr(project.year) + '</p>' +
      '<h1 class="work-title">' + escapeAttr(project.title) + ' (' + escapeAttr(project.year) + ')</h1>' +
      '</div>' +
      '<div class="lock-gate-wrap" id="lockGateWrap">' +
      '<p class="lock-gate-note">' + escapeAttr(project.privateNote || "This page is encrypted client-side. Enter the passphrase to decrypt and view it in your browser.") + '</p>' +
      '<form class="lock-gate-form" id="lockGateForm">' +
      '<input type="password" class="lock-gate-input" id="lockGateInput" placeholder="Enter passphrase" autocomplete="off" required>' +
      '<button type="submit" class="lock-gate-submit" id="lockGateSubmit" aria-label="Unlock">→</button>' +
      '</form>' +
      '<p class="lock-gate-status" id="lockGateStatus" role="status" aria-live="polite">' + escapeAttr(initialMsg || "") + '</p>' +
      '</div>';

    var wrap = document.getElementById("lockGateWrap");
    var form = document.getElementById("lockGateForm");
    var input = document.getElementById("lockGateInput");
    var submitBtn = document.getElementById("lockGateSubmit");
    var status = document.getElementById("lockGateStatus");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var pw = input.value;
      if (!pw) return;
      submitBtn.disabled = true;
      submitBtn.textContent = "…";
      status.textContent = "";

      cryptoGate.unlockPage(slug, pw)
        .then(function (result) {
          cryptoGate.savePassphrase(slug, pw);
          showUnlocked(result);
        })
        .catch(function (err) {
          submitBtn.disabled = false;
          submitBtn.textContent = "→";
          wrap.classList.remove("shake");
          void wrap.offsetWidth;
          wrap.classList.add("shake");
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

  lockResetBtn.addEventListener("click", function () {
    cryptoGate.clearPassphrase(slug);
    showGate("Page locked.");
  });

  // Pagination
  var pag = document.getElementById("workPagination");
  pag.innerHTML =
    (prev ? '<a class="page-nav-link" href="../' + escapeAttr(prev.slug) + '/index.html">‹ ' + escapeAttr(prev.title) + '</a>' : '<span class="page-nav-spacer"></span>') +
    (next ? '<a class="page-nav-link" href="../' + escapeAttr(next.slug) + '/index.html">' + escapeAttr(next.title) + ' ›</a>' : '<span class="page-nav-spacer"></span>');

  // Lightbox (works cleanly with decrypted Blob URLs for images/GIFs and looping MP4s)
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.id = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML =
    '<button type="button" class="lightbox-close" id="lbClose">Close ✕</button>' +
    '<img id="lbImg" alt="">' +
    '<video id="lbVid" autoplay loop muted playsinline controls style="display:none;"></video>';
  document.body.appendChild(lb);

  var lbImg = document.getElementById("lbImg");
  var lbVid = document.getElementById("lbVid");
  function closeLb() {
    lb.classList.remove("open");
    lbImg.removeAttribute("src");
    lbImg.style.display = "none";
    lbVid.pause();
    lbVid.removeAttribute("src");
    lbVid.load();
    lbVid.style.display = "none";
  }
  document.addEventListener("click", function (e) {
    var vidTrigger = e.target.closest("[data-lightbox-video]");
    if (vidTrigger) {
      lbImg.removeAttribute("src");
      lbImg.style.display = "none";
      lbVid.src = vidTrigger.getAttribute("data-lightbox-video");
      lbVid.style.display = "block";
      lbVid.play().catch(function () { });
      lb.classList.add("open");
      return;
    }
    var trigger = e.target.closest("[data-lightbox-src]");
    if (trigger) {
      lbVid.pause();
      lbVid.removeAttribute("src");
      lbVid.style.display = "none";
      lbImg.src = trigger.getAttribute("data-lightbox-src");
      lbImg.style.display = "block";
      lb.classList.add("open");
      return;
    }
    if (e.target === lb || e.target.id === "lbClose") {
      closeLb();
    }
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lb.classList.contains("open")) closeLb();
  });

  // Auto-unlock if passphrase was already entered in the root drawer this session
  var saved = cryptoGate ? cryptoGate.getSavedPassphrase(slug) : "";
  if (saved) {
    main.innerHTML =
      '<div class="work-intro">' +
      '<p class="work-meta-kicker">Decrypting locally…</p>' +
      '<h1 class="work-title">' + escapeAttr(project.title) + ' (' + escapeAttr(project.year) + ')</h1>' +
      '</div>';
    cryptoGate.unlockPage(slug, saved)
      .then(function (result) {
        showUnlocked(result);
      })
      .catch(function () {
        cryptoGate.clearPassphrase(slug);
        showGate("Session unlock expired or passphrase changed — please enter it again.");
      });
  } else {
    showGate("");
  }
})();
