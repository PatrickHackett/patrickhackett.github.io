/* Standalone Paginated Maker's Build Journal for Tilly the Crab.
   Classic script (no ES modules, no fetch) for seamless file:/// usage. */
(function () {
  "use strict";

  const DATA = window.CLUNKY_STORY;
  if (!DATA) return;

  const PAGES = [
    { id: "home", numLabel: "00", shortLabel: "Home", title: "Home" },
    ...DATA.chapters.map((ch) => ({
      id: ch.id,
      numLabel: ch.num,
      shortLabel: ch.shortLabel,
      title: ch.num + " · " + ch.shortLabel,
      chapter: ch
    })),
    { id: "finale", numLabel: "★", shortLabel: "First Run", title: "First Run" }
  ];

  const state = {
    pageIdx: resolveInitialPage(),
    indexOpen: false,
    mediaIdxByChapter: {},
    uploadedVideoUrl: "",
    lbItems: [],
    lbIndex: 0,
    lbZoomed: false
  };

  const appEl = document.getElementById("app");
  const lightbox = document.getElementById("lightbox");
  const lbViewport = document.getElementById("lb-viewport");
  const lbImg = document.getElementById("lb-img");
  const lbTag = document.getElementById("lb-tag");
  const lbCaption = document.getElementById("lb-caption");
  const lbCounter = document.getElementById("lb-counter");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const lbZoom = document.getElementById("lb-zoom");
  const lbClose = document.getElementById("lb-close");

  let lbGroups = {};
  let suppressNextImgClick = false;
  const dragState = {
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0
  };

  function resolveInitialPage() {
    const hash = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    if (!hash || hash === "cover") return 0;
    const found = PAGES.findIndex((p) => p.id.toLowerCase() === hash);
    return found >= 0 ? found : 0;
  }

  function syncHash(pageId) {
    if (window.location.hash === "#" + pageId) return;
    if (history.replaceState) {
      history.replaceState(null, "", "#" + pageId);
    } else {
      window.location.hash = pageId;
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function registerLightboxGroups() {
    lbGroups = {
      home: [DATA.meta.heroBefore, DATA.meta.heroAfter]
    };
    DATA.chapters.forEach((ch) => {
      if (Array.isArray(ch.media) && ch.media.length) {
        lbGroups[ch.id] = ch.media;
      }
    });
    if (DATA.firstRun && Array.isArray(DATA.firstRun.gallery) && DATA.firstRun.gallery.length) {
      lbGroups.finale = DATA.firstRun.gallery;
    }
  }

  function renderHeader() {
    const buttons = PAGES.map((p, idx) => {
      const cls = [
        "page-btn",
        idx === state.pageIdx ? "is-active" : "",
        idx < state.pageIdx ? "is-done" : ""
      ]
        .filter(Boolean)
        .join(" ");
      return `
        <button
          type="button"
          class="${cls}"
          data-goto-page="${idx}"
          aria-current="${idx === state.pageIdx ? "page" : "false"}"
        >
          <span class="pb-badge">${esc(p.numLabel)}</span>
          <span class="pb-label">${esc(p.shortLabel)}</span>
        </button>`;
    }).join("");

    const indexItems = PAGES.map((p, idx) => {
      const cls = ["index-item", idx === state.pageIdx ? "is-active" : ""].filter(Boolean).join(" ");
      return `
        <button type="button" class="${cls}" data-goto-page="${idx}">
          <span class="pb-badge">${esc(p.numLabel)}</span>
          <span class="idx-lbl">${esc(p.shortLabel)}</span>
        </button>`;
    }).join("");

    return `
      <header class="journal-header">
        <div class="nav-row">
          <div class="page-nav-wrap">
            <nav class="page-nav" aria-label="Build journal pages">
              ${buttons}
            </nav>
          </div>
          <button
            type="button"
            class="index-toggle-btn${state.indexOpen ? " is-open" : ""}"
            data-toggle-index="1"
            aria-expanded="${state.indexOpen ? "true" : "false"}"
          >
            ${state.indexOpen ? "Close ✕" : "All Pages (" + PAGES.length + ") ▾"}
          </button>
        </div>
        ${state.indexOpen ? `<div class="index-drawer" aria-label="All journal pages">${indexItems}</div>` : ""}
      </header>
    `;
  }

  function renderCoverPage() {
    return `
      <section class="spread-card cover-spread" aria-label="Journal Home">
        <div class="cover-copy">
          <span class="workshop-stamp">BUILD JOURNAL · NOV–DEC 2026</span>
          <h1>${esc(DATA.meta.title)}</h1>
          <p class="cover-intro">${esc(DATA.meta.subtitle).replace(/\r?\n/g, "<br />")}</p>
        </div>

        <div class="cover-polaroids">
          <figure class="taped-polaroid tilt-left">
            <span class="washi-tape tape-pink" aria-hidden="true"></span>
            <button
              type="button"
              class="polaroid-btn"
              data-lb-group="home"
              data-lb-idx="0"
              aria-label="Enlarge original hand-drawn sketch"
            >
              <div class="polaroid-frame">
                <img src="${esc(DATA.meta.heroBefore.src)}" alt="${esc(DATA.meta.heroBefore.alt)}" />
              </div>
              <span class="zoom-badge" aria-hidden="true">Expand</span>
            </button>
          </figure>

          <span class="hand-arrow" aria-hidden="true">→</span>

          <figure class="taped-polaroid tilt-right">
            <span class="washi-tape tape-mask" aria-hidden="true"></span>
            <button
              type="button"
              class="polaroid-btn"
              data-lb-group="home"
              data-lb-idx="1"
              aria-label="Enlarge finished Tilly the Crab photo"
            >
              <div class="polaroid-frame">
                <img src="${esc(DATA.meta.heroAfter.src)}" alt="${esc(DATA.meta.heroAfter.alt)}" />
              </div>
              <span class="zoom-badge" aria-hidden="true">Expand</span>
            </button>
          </figure>
        </div>
      </section>
    `;
  }

  function getDefaultMediaIdx(ch) {
    const firstAttached = ch.media.findIndex((m) => m.kind === "attached");
    return firstAttached >= 0 ? firstAttached : 0;
  }

  function getSelectedMediaIdx(ch) {
    const stored = state.mediaIdxByChapter[ch.id];
    const raw = typeof stored === "number" ? stored : getDefaultMediaIdx(ch);
    return Math.max(0, Math.min(raw, ch.media.length - 1));
  }

  function renderMiniThumb(ch, m, idx, activeMediaIdx) {
    const isAtt = m.kind === "attached";
    return `
        <button
          type="button"
          class="mini-polaroid${isAtt ? " is-attached" : ""}${idx === activeMediaIdx ? " is-active" : ""} tilt-${idx % 2 === 0 ? "a" : "b"}"
          data-chapter-id="${esc(ch.id)}"
          data-media-idx="${idx}"
          aria-pressed="${idx === activeMediaIdx ? "true" : "false"}"
          title="${esc(m.label || m.tag)}"
        >
          <span class="mini-tape" aria-hidden="true"></span>
          <img src="${esc(m.src)}" alt="${esc(m.alt)}" />
          <span class="mini-cap">${esc(m.tag || "Fig " + (idx + 1))}</span>
        </button>`;
  }

  function renderQuoteCard(q) {
    if (!q) return "";
    const qKicker = q.label
      ? `<span class="quote-kicker">${esc(q.label)}</span>`
      : "";
    const qModel = q.model
      ? `<span class="quote-model-pill">Model: ${esc(q.model)}</span>`
      : "";
    const qHead = qKicker || qModel
      ? `<div class="quote-head">${qKicker}${qModel}</div>`
      : "";
    let qBody = "";
    if (Array.isArray(q.blocks) && q.blocks.length) {
      const lastIdx = q.blocks.length - 1;
      qBody = q.blocks
        .map((block, i) => {
          if (block && typeof block === "object" && block.type === "list") {
            return `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
          }
          const prefix = i === 0 ? "“" : "";
          const suffix = i === lastIdx ? "”" : "";
          return `<p>${prefix}${esc(block)}${suffix}</p>`;
        })
        .join("");
    } else if (q.text) {
      qBody = `<p>“${esc(q.text)}”</p>`;
    }
    return `
            <blockquote class="clipped-quote${q.tone === "crisis" ? " is-crisis" : ""}">
              <span class="clip-pin" aria-hidden="true"></span>
              ${qHead}
              ${qBody}
              <cite>— ${esc(q.meta)}</cite>
            </blockquote>`;
  }

  function renderChapterPage(ch) {
    const pageBadge = `Page ${Number(ch.num)}`;
    const themeClass = ch.theme === "meltdown" ? " is-meltdown" : "";
    const resultNoteHtml = ch.resultSummary
      ? `
            <div class="result-note">
              <span class="rn-kicker">Result</span>
              <p>${esc(ch.resultSummary)}</p>
            </div>`
      : "";

    if (Array.isArray(ch.quotes) && ch.quotes.length && (!ch.media || !ch.media.length)) {
      const quoteWallHtml = ch.quotes.map((q) => renderQuoteCard(q)).join("");
      return `
      <article class="spread-card chapter-spread${themeClass}" aria-label="${esc(pageBadge)}: ${esc(ch.title)}">
        <header class="spread-header">
          <div class="sh-meta">
            <span class="chapter-tab" style="--tab-accent:${esc(ch.accentColor)};">
              ${esc(pageBadge)}
            </span>
            <span class="sh-date">${esc(ch.dates)}</span>
          </div>
          <h1>${esc(ch.title)}</h1>
        </header>

        <div class="quotes-spread-body">
          ${resultNoteHtml}
          <div class="quote-wall">
            ${quoteWallHtml}
          </div>
        </div>
      </article>
    `;
    }

    const activeMediaIdx = getSelectedMediaIdx(ch);
    const activeMedia = ch.media[activeMediaIdx];
    const hasMulti = ch.media.length > 1;

    const attachedItems = [];
    const resultItems = [];
    ch.media.forEach((m, idx) => {
      if (m.kind === "attached") attachedItems.push({ m, idx });
      else resultItems.push({ m, idx });
    });

    const attachedGalleryHtml = attachedItems.length
      ? `
            <div class="attached-gallery" aria-label="Images attached to prompt">
              <span class="media-group-label is-attached">Attached to Prompt (${attachedItems.length})</span>
              <div class="mini-polaroid-strip">
                ${attachedItems.map(({ m, idx }) => renderMiniThumb(ch, m, idx, activeMediaIdx)).join("")}
              </div>
            </div>`
      : "";

    const showResultStrip =
      resultItems.length > 1 || (resultItems.length === 1 && attachedItems.length > 0);
    const resultGalleryHtml = showResultStrip
      ? `
            <div class="result-gallery" aria-label="Result images">
              <span class="media-group-label">Results (${resultItems.length})</span>
              <div class="mini-polaroid-strip">
                ${resultItems.map(({ m, idx }) => renderMiniThumb(ch, m, idx, activeMediaIdx)).join("")}
              </div>
            </div>`
      : "";

    const quoteHtml = renderQuoteCard(ch.quote);
    const activeKindClass = activeMedia.kind === "attached" ? " is-attached" : "";

    return `
      <article class="spread-card chapter-spread${themeClass}" aria-label="${esc(pageBadge)}: ${esc(ch.title)}">
        <header class="spread-header">
          <div class="sh-meta">
            <span class="chapter-tab" style="--tab-accent:${esc(ch.accentColor)};">
              ${esc(pageBadge)}
            </span>
            <span class="sh-date">${esc(ch.dates)}</span>
          </div>
          <h1>${esc(ch.title)}</h1>
        </header>

        <div class="spread-grid">
          <div class="spread-page spread-prompt">
            ${quoteHtml}
            ${attachedGalleryHtml}
          </div>

          <div class="spread-page spread-media">
            ${resultNoteHtml}
            <figure class="featured-polaroid${activeKindClass}">
              <span class="washi-tape tape-left" aria-hidden="true"></span>
              <span class="washi-tape tape-right" aria-hidden="true"></span>
              <div class="fp-stage-wrap">
                ${hasMulti
        ? `<button type="button" class="stage-step stage-prev" data-media-step="-1" data-chapter-id="${esc(ch.id)}" aria-label="Previous figure">‹</button>`
        : ""
      }
                <button
                  type="button"
                  class="fp-stage-btn"
                  data-lb-group="${esc(ch.id)}"
                  data-lb-idx="${activeMediaIdx}"
                  aria-label="Enlarge ${esc(activeMedia.label || activeMedia.alt)}"
                >
                  <img src="${esc(activeMedia.src)}" alt="${esc(activeMedia.alt)}" />
                  <span class="zoom-badge" aria-hidden="true">Expand</span>
                </button>
                ${hasMulti
        ? `<button type="button" class="stage-step stage-next" data-media-step="1" data-chapter-id="${esc(ch.id)}" aria-label="Next figure">›</button>`
        : ""
      }
              </div>
              <figcaption class="fp-caption">
                <div class="fp-cap-meta">
                  <span class="fig-kicker${activeKindClass}">${esc(activeMedia.tag || "Figure")}</span>
                  <span class="fig-label">${esc(activeMedia.label || "")}</span>
                  ${hasMulti ? `<span class="fig-count">${activeMediaIdx + 1} / ${ch.media.length}</span>` : ""}
                </div>
                <p>${esc(activeMedia.caption)}</p>
              </figcaption>
            </figure>

            ${resultGalleryHtml}
          </div>
        </div>
      </article>
    `;
  }

  function renderFinalePage() {
    const fr = DATA.firstRun;
    const activeVideoSrc = state.uploadedVideoUrl || fr.videoSrc;
    const hasUploaded = Boolean(state.uploadedVideoUrl);
    const finaleIconsHtml =
      Array.isArray(fr.gallery) && fr.gallery.length
        ? `
          <div class="finale-icons" aria-label="Final robot and web controller photos">
            ${fr.gallery
              .map(
                (item, idx) => `
              <button
                type="button"
                class="mini-polaroid finale-icon-btn tilt-${idx % 2 === 0 ? "a" : "b"}"
                data-lb-group="finale"
                data-lb-idx="${idx}"
                title="Enlarge ${esc(item.label || item.alt)}"
              >
                <span class="mini-tape" aria-hidden="true"></span>
                <img src="${esc(item.src)}" alt="${esc(item.alt)}" />
                <span class="mini-cap">${esc(item.tag || item.label)}</span>
              </button>`
              )
              .join("")}
          </div>`
        : "";

    return `
      <section class="spread-card finale-spread" aria-label="First Run Video">
        <header class="spread-header finale-head">
          <div class="sh-meta">
            <span class="chapter-tab" style="--tab-accent:#F55A74;">Finally</span>
            <span class="sh-date">${esc(fr.date)}</span>
          </div>
          <h1>${esc(fr.title)}</h1>
        </header>

        <div class="first-run-body">
          <figure class="taped-video-card${hasUploaded ? " is-loaded" : ""}" id="first-run-card">
            <span class="washi-tape tape-left" aria-hidden="true"></span>
            <span class="washi-tape tape-right" aria-hidden="true"></span>
            <div class="video-stage-wrap">
              <video
                class="first-run-video"
                src="${esc(activeVideoSrc)}"
                poster="${esc(fr.posterSrc)}"
                controls
                autoplay
                loop
                muted
                playsinline
                preload="auto"
                onloadedmetadata="this.closest('.taped-video-card').classList.add('is-loaded')"
                onloadeddata="this.closest('.taped-video-card').classList.add('is-loaded')"
                onerror="this.closest('.taped-video-card').classList.remove('is-loaded')"
              ></video>
              <div class="video-placeholder">
                <span class="fig-kicker">Video Slot</span>
                <strong>First Run</strong>
                <code>${esc(fr.videoSrc)}</code>
                <label class="upload-pill">
                  Preview local video
                  <input type="file" accept="video/*" data-video-input="first-run" />
                </label>
              </div>
            </div>
            <figcaption class="video-caption">
              <p>${esc(fr.caption)}</p>
            </figcaption>
          </figure>
          ${finaleIconsHtml}
        </div>
      </section>
    `;
  }

  function renderTurnFooter() {
    const prevIdx = state.pageIdx - 1;
    const nextIdx = state.pageIdx + 1;
    const prevPage = prevIdx >= 0 ? PAGES[prevIdx] : null;
    const nextPage = nextIdx < PAGES.length ? PAGES[nextIdx] : null;

    const prevBtnHtml = prevPage
      ? `<button
          type="button"
          class="turn-btn"
          data-goto-page="${prevIdx}"
        >
          ← Previous: ${esc(prevPage.title)}
        </button>`
      : "";

    return `
      <nav class="page-turn-bar" aria-label="Turn journal page">
        ${prevBtnHtml}
        <button
          type="button"
          class="turn-btn is-primary"
          data-goto-page="${nextIdx}"
          ${nextPage ? "" : "disabled"}
        >
          ${nextPage ? "Next: " + esc(nextPage.title) + " →" : "End of Journal ✓"}
        </button>
      </nav>
      <footer class="journal-footer">
        <span><strong>${esc(DATA.meta.robotName)}</strong> · ${esc(DATA.meta.dateRange)}</span>
      </footer>
    `;
  }

  function syncNavFades(navEl) {
    if (!navEl) return;
    const wrap = navEl.closest(".page-nav-wrap");
    if (!wrap) return;
    wrap.classList.toggle("can-scroll-left", navEl.scrollLeft > 4);
    wrap.classList.toggle(
      "can-scroll-right",
      navEl.scrollLeft + navEl.clientWidth < navEl.scrollWidth - 4
    );
  }

  function render(opts) {
    const scrollTop = Boolean(opts && opts.scrollTop);
    const centerNav = Boolean(opts && opts.centerNav);
    const prevNav = appEl.querySelector(".page-nav");
    const prevScrollLeft = prevNav ? prevNav.scrollLeft : null;

    registerLightboxGroups();
    const page = PAGES[state.pageIdx] || PAGES[0];
    let bodyHtml = "";
    if (page.id === "home") {
      bodyHtml = renderCoverPage();
    } else if (page.id === "finale") {
      bodyHtml = renderFinalePage();
    } else {
      bodyHtml = renderChapterPage(page.chapter);
    }

    appEl.innerHTML = renderHeader() + `<main class="journal-main">${bodyHtml}</main>` + renderTurnFooter();

    const newNav = appEl.querySelector(".page-nav");
    if (newNav) {
      if (prevScrollLeft !== null) {
        newNav.scrollLeft = prevScrollLeft;
      }
      newNav.addEventListener("scroll", () => syncNavFades(newNav), { passive: true });
      syncNavFades(newNav);
    }
    if (centerNav) {
      const activeNavBtn = appEl.querySelector(".page-nav .page-btn.is-active");
      if (activeNavBtn && activeNavBtn.scrollIntoView) {
        activeNavBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    if (page.id === "finale") {
      const videoEl = appEl.querySelector(".first-run-video");
      if (videoEl) {
        videoEl.muted = true;
        const p = videoEl.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    }
  }

  function goToPage(idx) {
    const clamped = Math.max(0, Math.min(PAGES.length - 1, idx));
    state.indexOpen = false;
    if (clamped === state.pageIdx) {
      render({ scrollTop: false, centerNav: false });
      return;
    }
    state.pageIdx = clamped;
    syncHash(PAGES[clamped].id);
    render({ scrollTop: true, centerNav: true });
  }

  function applyLightboxSize(focusRelX, focusRelY) {
    const natW = lbImg.naturalWidth;
    const natH = lbImg.naturalHeight;
    if (!natW || !natH) {
      lbImg.style.width = "";
      lbImg.style.height = "";
      return;
    }
    const styles = window.getComputedStyle(lbViewport);
    const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
    const padY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
    const availW = Math.max(1, lbViewport.clientWidth - padX);
    const availH = Math.max(1, lbViewport.clientHeight - padY);
    const fitScale = Math.min(availW / natW, availH / natH, 2.0);
    const fitW = Math.max(1, natW * fitScale);

    if (!state.lbZoomed) {
      lbImg.style.width = Math.round(fitW) + "px";
      lbImg.style.height = "auto";
      lbViewport.scrollLeft = 0;
      lbViewport.scrollTop = 0;
      return;
    }

    const zoomW = Math.round(Math.max(natW, fitW * 1.85));
    lbImg.style.width = zoomW + "px";
    lbImg.style.height = "auto";

    const rx = typeof focusRelX === "number" ? focusRelX : 0.5;
    const ry = typeof focusRelY === "number" ? focusRelY : 0.5;
    requestAnimationFrame(() => {
      if (!state.lbZoomed) return;
      lbViewport.scrollLeft = Math.max(0, lbImg.offsetLeft + rx * lbImg.clientWidth - lbViewport.clientWidth / 2);
      lbViewport.scrollTop = Math.max(0, lbImg.offsetTop + ry * lbImg.clientHeight - lbViewport.clientHeight / 2);
    });
  }

  function setLightboxZoom(zoomed, focusRelX, focusRelY) {
    state.lbZoomed = Boolean(zoomed);
    lightbox.classList.toggle("is-zoomed", state.lbZoomed);
    lbZoom.setAttribute("aria-pressed", String(state.lbZoomed));
    lbZoom.textContent = state.lbZoomed ? "Fit" : "Zoom +";
    if (!state.lbZoomed) {
      dragState.active = false;
      lbViewport.classList.remove("is-dragging");
    }
    applyLightboxSize(focusRelX, focusRelY);
  }

  function openLightbox(groupKey, index) {
    const items = lbGroups[groupKey];
    if (!items || !items.length) return;
    state.lbItems = items;
    state.lbIndex = Math.max(0, Math.min(index, items.length - 1));
    if (!lightbox.open) lightbox.showModal();
    updateLightbox();
  }

  function updateLightbox() {
    const item = state.lbItems[state.lbIndex];
    if (!item) return;
    setLightboxZoom(false);
    lbImg.src = item.src;
    lbImg.alt = item.alt || item.label || "";
    lbTag.textContent = item.tag || "";
    lbTag.hidden = !item.tag;
    lbCaption.textContent =
      (item.label ? item.label + (item.caption ? " — " : "") : "") +
      (item.caption || (!item.label ? item.alt || "" : ""));
    lbCounter.textContent = state.lbIndex + 1 + " / " + state.lbItems.length;
    const single = state.lbItems.length <= 1;
    lbPrev.hidden = single;
    lbNext.hidden = single;
    if (lbImg.complete && lbImg.naturalWidth) {
      applyLightboxSize();
    }
  }

  function stepLightbox(delta) {
    if (!state.lbItems.length) return;
    state.lbIndex = (state.lbIndex + delta + state.lbItems.length) % state.lbItems.length;
    updateLightbox();
  }

  appEl.addEventListener("click", (e) => {
    const toggleIdx = e.target.closest("[data-toggle-index]");
    if (toggleIdx) {
      state.indexOpen = !state.indexOpen;
      render({ scrollTop: false, centerNav: false });
      return;
    }

    const pageBtn = e.target.closest("[data-goto-page]");
    if (pageBtn && !pageBtn.disabled) {
      goToPage(Number(pageBtn.dataset.gotoPage));
      return;
    }

    const thumbBtn = e.target.closest(".mini-polaroid[data-chapter-id]");
    if (thumbBtn) {
      state.mediaIdxByChapter[thumbBtn.dataset.chapterId] = Number(thumbBtn.dataset.mediaIdx) || 0;
      render({ scrollTop: false, centerNav: false });
      return;
    }

    const stepBtn = e.target.closest("[data-media-step]");
    if (stepBtn) {
      const chId = stepBtn.dataset.chapterId;
      const ch = DATA.chapters.find((c) => c.id === chId);
      if (ch) {
        const cur = getSelectedMediaIdx(ch);
        const delta = Number(stepBtn.dataset.mediaStep);
        state.mediaIdxByChapter[chId] = (cur + delta + ch.media.length) % ch.media.length;
        render({ scrollTop: false, centerNav: false });
      }
      return;
    }

    const lbTrigger = e.target.closest("[data-lb-group]");
    if (lbTrigger) {
      openLightbox(lbTrigger.dataset.lbGroup, Number(lbTrigger.dataset.lbIdx) || 0);
    }
  });

  appEl.addEventListener("change", (e) => {
    const videoInput = e.target.closest("[data-video-input]");
    if (!videoInput) return;
    const file = videoInput.files && videoInput.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    state.uploadedVideoUrl = url;
    const card = videoInput.closest(".taped-video-card");
    if (card) {
      const video = card.querySelector("video");
      if (video) {
        video.src = url;
        video.load();
      }
      card.classList.add("is-loaded");
    }
  });

  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));
  lbZoom.addEventListener("click", () => setLightboxZoom(!state.lbZoomed));
  lbClose.addEventListener("click", () => lightbox.close());
  lbImg.addEventListener("load", () => {
    if (lightbox.open) applyLightboxSize();
  });
  lbImg.addEventListener("click", (e) => {
    if (suppressNextImgClick) {
      suppressNextImgClick = false;
      return;
    }
    if (state.lbZoomed) {
      setLightboxZoom(false);
      return;
    }
    const rect = lbImg.getBoundingClientRect();
    const rx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
    const ry = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
    setLightboxZoom(true, Math.max(0, Math.min(1, rx)), Math.max(0, Math.min(1, ry)));
  });
  lbViewport.addEventListener("mousedown", (e) => {
    if (!state.lbZoomed || e.button !== 0) return;
    dragState.active = true;
    dragState.moved = false;
    dragState.startX = e.clientX;
    dragState.startY = e.clientY;
    dragState.scrollLeft = lbViewport.scrollLeft;
    dragState.scrollTop = lbViewport.scrollTop;
    lbViewport.classList.add("is-dragging");
    e.preventDefault();
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragState.active) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dx, dy) > 5) {
      dragState.moved = true;
    }
    lbViewport.scrollLeft = dragState.scrollLeft - dx;
    lbViewport.scrollTop = dragState.scrollTop - dy;
  });
  window.addEventListener("mouseup", () => {
    if (!dragState.active) return;
    dragState.active = false;
    lbViewport.classList.remove("is-dragging");
    if (dragState.moved) {
      suppressNextImgClick = true;
      setTimeout(() => {
        suppressNextImgClick = false;
      }, 0);
    }
  });
  lightbox.addEventListener("close", () => setLightboxZoom(false));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  document.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (lightbox.open) {
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "z" || e.key === "Z" || e.key === "+" || e.key === "=") {
        setLightboxZoom(!state.lbZoomed);
      } else if (e.key === "-" || e.key === "0") {
        setLightboxZoom(false);
      }
      return;
    }

    if (e.key === "Escape" && state.indexOpen) {
      state.indexOpen = false;
      render({ scrollTop: false, centerNav: false });
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "[") {
      goToPage(state.pageIdx - 1);
    } else if (e.key === "ArrowRight" || e.key === "]") {
      goToPage(state.pageIdx + 1);
    } else if (e.key === "Home") {
      goToPage(0);
    } else if (e.key === "End") {
      goToPage(PAGES.length - 1);
    }
  });

  window.addEventListener("resize", () => {
    syncNavFades(appEl.querySelector(".page-nav"));
    if (lightbox.open) applyLightboxSize();
  });

  window.addEventListener("hashchange", () => {
    const nextIdx = resolveInitialPage();
    if (nextIdx !== state.pageIdx) {
      state.pageIdx = nextIdx;
      render({ scrollTop: true, centerNav: true });
    }
  });

  render({ scrollTop: false, centerNav: state.pageIdx > 0 });
})();
