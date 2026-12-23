(function () {
  "use strict";

  var data = window.SITE_DATA;
  var slug = document.body.dataset.projectSlug;
  var projects = data.projects;
  var idx = projects.findIndex(function (p) { return p.slug === slug; });
  if (idx < 0) return;

  var project = projects[idx];
  var prev = idx > 0 ? projects[idx - 1] : null;
  var next = idx < projects.length - 1 ? projects[idx + 1] : null;

  document.title = project.title + " — www.phack.work";

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Build header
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

  // Main content
  var main = document.getElementById("workMain");
  var copyHtml = (project.bodyHtml || []).map(function (p) {
    return "<p>" + p + "</p>";
  }).join("");

  var mediaHtml = "";

  if (project.youtubeEmbeds && project.youtubeEmbeds.length) {
    project.youtubeEmbeds.forEach(function (yt) {
      mediaHtml +=
        '<div class="work-video-wrap">' +
          '<iframe src="https://www.youtube.com/embed/' + escapeAttr(yt.id) + '?feature=oembed" ' +
          'title="' + escapeAttr(yt.title || project.title) + '" ' +
          'referrerpolicy="strict-origin-when-cross-origin" ' +
          'loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>' +
        '</div>';
    });
  }

  if (project.localVideo) {
    mediaHtml +=
      '<div class="work-video-wrap" id="localVideoSlot">' +
        '<video controls playsinline preload="metadata" poster="' + escapeAttr(project.localVideo.poster || "") + '">' +
          '<source src="' + escapeAttr(project.localVideo.src) + '" type="video/mp4">' +
        '</video>' +
      '</div>';
  }

  if (project.heroMedia) {
    var variantClass = project.heroMedia.variant === "square" ? "is-square" : "is-wide";
    mediaHtml +=
      '<div class="work-hero-media ' + variantClass + '">' +
        '<img src="' + escapeAttr(project.heroMedia.src) + '" alt="' + escapeAttr(project.heroMedia.alt || project.title) + '" data-lightbox-src="' + escapeAttr(project.heroMedia.src) + '">' +
      '</div>';
  }

  var galleryHtml = "";
  if (project.galleryRows && project.galleryRows.length) {
    galleryHtml += '<div class="work-gallery">';
    project.galleryRows.forEach(function (row) {
      var cols = Math.min(4, Math.max(1, row.length));
      galleryHtml += '<div class="gallery-row cols-' + cols + '">';
      row.forEach(function (img) {
        galleryHtml +=
          '<button type="button" class="gallery-item" data-lightbox-src="' + escapeAttr(img.src) + '" aria-label="View larger image">' +
            '<img src="' + escapeAttr(img.src) + '" alt="' + escapeAttr(img.alt || project.title) + '" loading="lazy">' +
          '</button>';
      });
      galleryHtml += '</div>';
    });
    galleryHtml += '</div>';
  }

  main.innerHTML =
    '<div class="work-intro">' +
      '<p class="work-meta-kicker">' + escapeAttr(project.studio) + ' • ' + escapeAttr(project.role) + '</p>' +
      '<h1 class="work-title">' + escapeAttr(project.title) + ' (' + escapeAttr(project.year) + ')</h1>' +
      '<div class="work-copy">' + copyHtml + '</div>' +
    '</div>' +
    mediaHtml +
    galleryHtml;

  // Graceful fallback if local MP4 hasn't been dropped into assets/video/ yet
  if (project.localVideo) {
    var slot = document.getElementById("localVideoSlot");
    var vid = slot ? slot.querySelector("video") : null;
    var srcEl = vid ? vid.querySelector("source") : null;
    function showFallback() {
      if (!slot || slot.dataset.fallbackShown) return;
      slot.dataset.fallbackShown = "1";
      slot.innerHTML =
        '<div class="video-fallback">' +
          (project.localVideo.poster ? '<img src="' + escapeAttr(project.localVideo.poster) + '" alt="">' : '') +
          '<div class="video-fallback-card">' +
            '<strong>' + escapeAttr(project.localVideo.label || "Video placeholder") + '</strong><br>' +
            'Drop the backed-up Squarespace MP4 at <code>assets/video/' + escapeAttr(project.slug) + '.mp4</code> to play it inline here.' +
          '</div>' +
        '</div>';
    }
    if (srcEl) {
      srcEl.addEventListener("error", showFallback);
    }
    if (vid) {
      vid.addEventListener("error", showFallback);
    }
  }

  // Pagination
  var pag = document.getElementById("workPagination");
  pag.innerHTML =
    (prev ? '<a class="page-nav-link" href="../' + escapeAttr(prev.slug) + '/index.html">‹ ' + escapeAttr(prev.title) + '</a>' : '<span class="page-nav-spacer"></span>') +
    (next ? '<a class="page-nav-link" href="../' + escapeAttr(next.slug) + '/index.html">' + escapeAttr(next.title) + ' ›</a>' : '<span class="page-nav-spacer"></span>');

  // Lightbox
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.id = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = '<button type="button" class="lightbox-close" id="lbClose">Close ✕</button><img id="lbImg" alt="">';
  document.body.appendChild(lb);

  var lbImg = document.getElementById("lbImg");
  function closeLb() {
    lb.classList.remove("open");
    lbImg.removeAttribute("src");
  }
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-lightbox-src]");
    if (trigger) {
      lbImg.src = trigger.getAttribute("data-lightbox-src");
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
})();
