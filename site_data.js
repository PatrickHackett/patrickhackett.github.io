/* ============================================================================
   phack.work — Real Portfolio Data, Web Audio Micro-SFX & Clipboard Helper
   Populates the root editorial index, slide-over drawer, and /work/<slug>/ pages.
   Zero build step, zero ES modules, zero fetch() calls.
   ============================================================================ */

(function () {
  "use strict";

  var _scriptEl = document.currentScript;
  var _scriptSrc = _scriptEl ? (_scriptEl.getAttribute("src") || "") : "";
  var ROOT_PREFIX = _scriptSrc.replace(/site_data\.js(?:\?.*)?$/, "");
  function asset(rel) { return ROOT_PREFIX + "assets/" + rel; }

  window.SITE_DATA = {
    profile: {
      email: "patrickhackett@pm.me"
    },

    projects: [
      {
        slug: "gloomlings",
        title: "Gloomlings",
        year: "2025",
        category: "Personal Hardware",
        pageType: "microsite",
        locked: false,
        url: "work/gloomlings/index.html",
        studio: "Personal Hardware",
        role: "Creator",
        platform: "Arduino",
        thumb: asset("gloomlings_004_bright_square.png"),
        drawerHero: asset("gloomlings_pic_001_sm.png"),
        drawerSummary: "Premium fidget gadget with a fully realized clicker-roguelike video game built in.",
        highlights: [
          "1\" 200×200 E Ink display with 20+ hour battery life and USB-C charging",
          "Blue switch main button with click-reactive LED",
          "Adventure RPG with an illustrated instruction manual",
          "I made this before AI was cool"
        ],
        fullPageLabel: "Open Full Product Page →"
      },
      {
        slug: "boil",
        title: "BOIL",
        year: "2025",
        category: "Personal Hardware",
        pageType: "microsite",
        locked: false,
        url: "work/boil/index.html",
        studio: "Personal Hardware",
        role: "Creator",
        platform: "Arduino",
        thumb: asset("boil_05_05.png"),
        drawerHero: asset("boil_product_03.png"),
        drawerSummary: "Premium fidget gadget with a fully realized clicker-style video game built in.",
        highlights: [
          "ESP32 microcontroller with 2\" 320×240 capacitive LCD touch screen",
          "Lithium battery with USB-C charging and 50M-click mechanical switch",
          "Full progression of upgrades, multipliers, and endgame art",
          "I made this before AI was cool"
        ],
        fullPageLabel: "Open Full Product Page →"
      },
      {
        slug: "tilt-brush",
        title: "Tilt Brush",
        year: "2015 - 2021",
        category: "Virtual Reality",
        pageType: "standard",
        locked: false,
        url: "work/tilt-brush/index.html",
        studio: "Skillman & Hackett / Google",
        role: "Co-Creator",
        platform: "HTC Vive, Oculus Rift, PSVR, Quest",
        thumb: asset("tilt_brush.png"),
        drawerHero: asset("tilt_brush_3.jpg"),
        drawerSummary: "Virtual reality painting application built for HTC Vive, Oculus Rift, PSVR, and Oculus Quest.",
        drawerDetails: "Evergreen showcase and darling of the virtual reality industry for several years, winning numerous awards, and ultimately open sourced in 2021, followed by Open Brush.",
        highlights: [
          "Co-designed with Drew Skillman and built with an exceptional team",
          "Shipped across HTC Vive, Oculus Rift, PSVR, and Oculus Quest",
          "Open sourced in 2021 and carried forward by Open Brush"
        ],
        bodyHtml: [
          "Virtual reality painting application built for HTC Vive, Oculus Rift, PSVR, and Oculus Quest.",
          "Evergreen showcase and darling of the virtual reality industry for several years, winning numerous <a href=\"https://en.wikipedia.org/wiki/Tilt_Brush\" target=\"_blank\" rel=\"noopener noreferrer\">awards</a>, and ultimately open sourced in 2021, followed by <a href=\"https://openbrush.app/\" target=\"_blank\" rel=\"noopener noreferrer\">Open Brush</a>.",
          "Designed with <a href=\"https://blog.drewskillman.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Drew Skillman</a> and built with an exceptional team."
        ],
        youtubeEmbeds: [
          { id: "TckqNdrdbgk", title: "Tilt Brush: Painting from a new perspective" }
        ],
        galleryRows: [
          [
            { src: asset("tilt_brush_3.jpg"), alt: "Tilt Brush VR painting showcase 3" },
            { src: asset("tilt_brush_5.jpg"), alt: "Tilt Brush VR painting showcase 5" },
            { src: asset("tilt_brush_6.jpg"), alt: "Tilt Brush VR painting showcase 6" }
          ],
          [
            { src: asset("tilt_brush_1.jpg"), alt: "Tilt Brush VR painting showcase 1" },
            { src: asset("tilt_brush_2.jpg"), alt: "Tilt Brush VR painting showcase 2" },
            { src: asset("tilt_brush_4.jpg"), alt: "Tilt Brush VR painting showcase 4" }
          ],
          [
            { src: asset("tilt_brush_peter_chan.png"), alt: "Tilt Brush artwork by Peter Chan" },
            { src: asset("tilt_brush_artist.jpg"), alt: "Tilt Brush artist creation" },
            { src: asset("tilt_brush_sougwen.png"), alt: "Tilt Brush artwork by Sougwen Chung" }
          ]
        ]
      },
      {
        slug: "slimeball",
        title: "Slimeball!",
        year: "2022",
        category: "Mixed Reality",
        pageType: "standard",
        locked: false,
        url: "work/slimeball/index.html",
        studio: "Meta",
        role: "Programming & Design",
        platform: "Meta Quest Pro",
        thumb: asset("slimeball.png"),
        drawerHero: asset("slimeball_1.jpg"),
        drawerSummary: "Tiny game built to showcase the just released Meta Quest Pro.",
        highlights: [
          "Hand, face, and eye tracking, spatial anchors, and mixed reality passthrough showcase",
          "Built in three months",
          "Designed and built with Ashley Pinnick and Drew Skillman"
        ],
        bodyHtml: [
          "Tiny game built to showcase the just released Meta Quest Pro.",
          "Created over three months given the directives to show off hand tracking, face tracking, eye tracking, mixed reality passthrough, spatial anchors, and competitive multiplayer.",
          "Designed and built with Ashley Pinnick and <a href=\"https://blog.drewskillman.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Drew Skillman</a>."
        ],
        localVideo: {
          src: asset("video/slimeball.mp4"),
          poster: asset("slimeball_1.jpg"),
          label: "Slimeball! gameplay video (66s)"
        },
        galleryRows: [
          [
            { src: asset("slimeball_1.jpg"), alt: "Slimeball! screenshot 1" },
            { src: asset("slimeball_2.jpg"), alt: "Slimeball! screenshot 2" }
          ],
          [
            { src: asset("slimeball_3.jpg"), alt: "Slimeball! screenshot 3" },
            { src: asset("slimeball_4.jpg"), alt: "Slimeball! screenshot 4" }
          ]
        ]
      },
      {
        slug: "spa",
        title: "Space Pirate Arena",
        year: "2021",
        category: "Virtual Reality",
        pageType: "standard",
        locked: false,
        url: "work/spa/index.html",
        studio: "I-Illusions",
        role: "Programming & Design",
        platform: "Meta Quest",
        thumb: asset("spt_dx_cover.png"),
        drawerHero: asset("spt_arena_gameplay.png"),
        drawerSummary: "The first consumer available, arena-scale virtual reality experience.",
        highlights: [
          "Arena-scale wireless VR multiplayer for consumer headsets",
          "Gameplay programming and design over an 8-month development cycle",
          "Built with the I-Illusions team as part of Space Pirate Trainer DX"
        ],
        bodyHtml: [
          "The first consumer available, arena-scale virtual reality experience.",
          "Space Pirate Arena is an update to the award winning Space Pirate Trainer (2015) developed by <a href=\"https://i-illusions.com/\" target=\"_blank\" rel=\"noopener noreferrer\">I-Illusions</a>. I contributed Gameplay Programming and Design to the 8 month development."
        ],
        youtubeEmbeds: [
          { id: "PqcjPVy3tDo", title: "Space Pirate Arena trailer" }
        ],
        galleryRows: [
          [
            { src: asset("spt_arena_gameplay.png"), alt: "Space Pirate Arena gameplay" },
            { src: asset("spt_dx_arena_6.png"), alt: "Space Pirate Arena layout" }
          ],
          [
            { src: asset("spt_arena.png"), alt: "Space Pirate Arena environment" },
            { src: asset("spt_avatar_1.png"), alt: "Space Pirate Arena avatar" }
          ]
        ]
      },
      {
        slug: "sandh",
        title: "Skillman & Hackett",
        year: "2014",
        category: "Studio / Prototyping",
        pageType: "standard",
        locked: false,
        url: "work/sandh/index.html",
        studio: "Skillman & Hackett",
        role: "Co-Founder",
        platform: "AR / VR Prototypes",
        thumb: asset("sandh_logo.png"),
        drawerSummary: "Augmented and Virtual Reality consulting and prototyping studio, created with Drew Skillman.",
        highlights: [
          "Co-founded with Drew Skillman in 2014",
          "Partnered with Oculus, Leap Motion, and Google",
          "Independent prototypes culminated in Tilt Brush"
        ],
        bodyHtml: [
          "Augmented and Virtual Reality consulting and prototyping studio, created with <a href=\"https://blog.drewskillman.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Drew Skillman</a>.",
          "Worked with Oculus, Leap Motion, and Google, while building independent prototypes. Ultimately lead to the creation of <a href=\"../tilt-brush/index.html\">Tilt Brush</a>."
        ],
        youtubeEmbeds: [
          { id: "g4M1ZRLovjM", title: "Skillman & Hackett Prototypes (Summer 2014)" }
        ],
        galleryRows: []
      },
      {
        slug: "kinect-party",
        title: "Kinect Party",
        year: "2012",
        category: "Xbox 360",
        pageType: "standard",
        locked: false,
        url: "work/kinect-party/index.html",
        studio: "Double Fine Productions",
        role: "Gameplay Programmer & Designer",
        platform: "Xbox 360 + Kinect",
        thumb: asset("kinect_party_cover.png"),
        drawerHero: asset("kinect_party_hot_lava.jpg"),
        drawerSummary: "The pinnacle of software for Microsoft Kinect — a masterwork in natural motion experiences.",
        highlights: [
          "Full-body living room AR/motion toys for Xbox 360 Kinect",
          "Built with a tight team of ~8 at Double Fine Productions"
        ],
        bodyHtml: [
          "Kinect Party is the sequel to Double Fine Happy Action Theater (2012) and the two compose a masterwork in natural motion experiences.",
          "A Microsoft Kinect game created for Xbox 360, I was Gameplay Programmer and Designer on a team of 8-ish at <a href=\"https://www.doublefine.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Double Fine Productions</a>."
        ],
        youtubeEmbeds: [
          { id: "YdNnVqvXk2Y", title: "Kinect Party trailer" }
        ],
        galleryRows: [
          [
            { src: asset("kinect_party_gameplay.gif"), alt: "Kinect Party animated gameplay" },
            { src: asset("kinect_party_hot_lava.jpg"), alt: "Happy Action Theater Hot Lava mode" }
          ],
          [
            { src: asset("kinect_party_living_room.jfif"), alt: "Kinect Party living room play" },
            { src: asset("kinect_party_scene.jfif"), alt: "Kinect Party gameplay scene" }
          ],
          [
            { src: asset("kinect_party_testimonial.png"), alt: "Kinect Party player testimonial" }
          ]
        ]
      },
      {
        slug: "dropchord",
        title: "Dropchord",
        year: "2013",
        category: "Leap Motion",
        pageType: "standard",
        locked: false,
        url: "work/dropchord/index.html",
        studio: "Double Fine Productions",
        role: "Project Lead, Designer & Programmer",
        platform: "Leap Motion & Mobile",
        thumb: asset("dropchord_cover.png"),
        drawerHero: asset("dropchord_13.jpg"),
        drawerSummary: "Music-based puzzle game created for the Leap Motion Controller and mobile devices.",
        highlights: [
          "Shipped in 4 months with a team of ~6 at Double Fine"
        ],
        bodyHtml: [
          "Project Lead, Designer, and Gameplay Programmer on a music-based puzzle game created for the Leap Motion Controller and mobile devices.",
          "Developed over 4 months on a team of 6-ish at <a href=\"https://www.doublefine.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Double Fine Productions</a>."
        ],
        youtubeEmbeds: [
          { id: "Njj0cheJUDw", title: "Dropchord trailer 1" },
          { id: "wI6W738-gI4", title: "Dropchord trailer 2" }
        ],
        galleryRows: [
          [
            { src: asset("dropchord_13.jpg"), alt: "Dropchord screenshot 13" },
            { src: asset("dropchord_04.jpg"), alt: "Dropchord screenshot 04" },
            { src: asset("dropchord_05.jpg"), alt: "Dropchord screenshot 05" }
          ]
        ]
      },
      {
        slug: "bandido",
        title: "Bandido",
        year: "2021",
        category: "Mobile",
        pageType: "standard",
        locked: false,
        url: "work/bandido/index.html",
        studio: "Helvetiq",
        role: "Solo Developer",
        platform: "iOS & Android",
        thumb: asset("bandido_cover.png"),
        drawerHero: asset("bandido.gif"),
        drawerSummary: "Mobile game adaptation of the best-selling card game, Bandido, by Helvetiq.",
        highlights: [
          "Official digital adaptation of Helvetiq's card game Bandido",
          "Solo build: programming, art, audio, UI, QA, and publishing",
          "[Was?] Available on Google Play and the iOS App Store"
        ],
        bodyHtml: [
          "Mobile game adaptation of the best-selling card game, Bandido, by <a href=\"https://helvetiq.com/ch_en/bandido\" target=\"_blank\" rel=\"noopener noreferrer\">Helvetiq</a>.",
          "All programming, art, audio, UI, QA, and publishing done by me.",
          "Buy it on <a href=\"https://apps.apple.com/us/app/bandido/id1590716175\" target=\"_blank\" rel=\"noopener noreferrer\">iOS</a>. (no longer on Google Play)"
        ],
        heroMedia: {
          src: asset("bandido.gif"),
          alt: "Bandido animated gameplay preview",
          variant: "square"
        },
        galleryRows: [
          [
            { src: asset("bandido_screencap_0.png"), alt: "Bandido mobile screenshot 1" },
            { src: asset("bandido_screencap_6.png"), alt: "Bandido mobile screenshot 2" },
            { src: asset("bandido_screencap_9.png"), alt: "Bandido mobile screenshot 3" },
            { src: asset("bandido_screencap_12.png"), alt: "Bandido mobile screenshot 4" }
          ]
        ]
      },
      {
        slug: "rumble-box",
        title: "Rumble Box",
        year: "2005",
        category: "Indie Game",
        pageType: "standard",
        locked: false,
        url: "work/rumble-box/index.html",
        studio: "DigiPen Senior Project",
        role: "Co-Creator & Programmer",
        platform: "Windows",
        thumb: asset("rumble_box_cover.png"),
        drawerSummary: "Senior year final project at The DigiPen Institute of Technology.",
        highlights: [
          "2006 Slamdance Finalist & Best Physics Winner",
          "2006 IGF Finalist — Innovation in Game Design (Pro category)",
          "Co-created with Joe Bourrie"
        ],
        bodyHtml: [
          "Senior year final project at The DigiPen Institute of Technology.",
          "Designed and built with <a href=\"https://www.threads.net/@syncoplaygames\" target=\"_blank\" rel=\"noopener noreferrer\">Joe Bourrie</a>.",
          "2006 Slamdance Finalist<br>2006 Slamdance Best Physics Winner<br>2006 IGF Finalist, Innovation in Game Design (Professional Category)"
        ],
        heroMedia: {
          src: asset("rumble_box_cover.png"),
          alt: "Rumble Box Tournament Edition cover",
          variant: "wide"
        },
        galleryRows: [
          [
            { src: asset("rumble_box_bonus_stage.png"), alt: "Rumble Box bonus stage" },
            { src: asset("rumble_box_arena.jpg"), alt: "Rumble Box arena screenshot" }
          ],
          [
            { src: asset("rumble_box_autumn.png"), alt: "Rumble Box autumn stage" },
            { src: asset("rumble_box_battle.png"), alt: "Rumble Box physics battle" }
          ]
        ]
      },
      {
        slug: "tilly-the-crab",
        title: "Tilly the Crab",
        year: "2026",
        category: "Personal Hardware",
        pageType: "microsite",
        locked: false,
        url: "work/tilly-the-crab/index.html",
        studio: "Personal Hardware",
        role: "Creator",
        platform: "Arduino",
        thumb: asset("tilly.jpg"),
        drawerHero: asset("tilly.jpg"),
        drawerSummary: "Personal crab robot for your home.",
        highlights: [
          "ESP32 microcontroller with battery for days",
          "Local Wi-Fi connection for controlling from the web",
          "An exploration in using Gemini to make physical toys"
        ],
        fullPageLabel: "Read the dev log →"
      },
      {
        slug: "maui",
        title: "Maui Simulator",
        year: "2023",
        category: "Private Archive",
        pageType: "locked",
        locked: true,
        url: "work/maui/index.html",
        studio: "Personal Project",
        role: "Creator",
        platform: "Playdate",
        thumb: asset("maui.png"),
        drawerSummary: "Personal project for Playdate.",
        drawerDetails: "",
        privateNote: "This project is currently private.",
        highlights: [
        ],
      },
      {
        slug: "brutal-legend",
        title: "Brütal Legend",
        year: "2009",
        category: "Xbox 360 - PS3",
        pageType: "standard",
        locked: false,
        url: "work/brutal-legend/index.html",
        studio: "Double Fine Productions",
        role: "Gameplay Programmer",
        platform: "Xbox 360 & PlayStation 3",
        thumb: asset("brutal_legend.png"),
        drawerSummary: "Adventure / real-time strategy epic for the Xbox 360 and PlayStation 3.",
        highlights: [
          "Created by Tim Schafer, starring Jack Black",
          "Xbox 360 & PlayStation 3 release with a team of ~80",
          "Objectively the single greatest video game soundtrack of all time"
        ],
        bodyHtml: [
          "Gameplay Programmer on the adventure / real-time strategy epic for the Xbox 360 and PlayStation 3. Created by Tim Schafer, starring Jack Black, and containing the single greatest <a href=\"https://brutallegend.fandom.com/wiki/Soundtrack#Additional_Songs\" target=\"_blank\" rel=\"noopener noreferrer\">video game soundtrack</a> of all time.",
          "I was on the project for the last ~12 months on a team of 80-ish at <a href=\"https://www.doublefine.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Double Fine Productions</a>."
        ],
        youtubeEmbeds: [
          { id: "apbgshuBe6M", title: "Brütal Legend trailer" }
        ],
        galleryRows: []
      },
      {
        slug: "autonomous",
        title: "Autonomous",
        year: "2013",
        category: "Leap Motion",
        pageType: "standard",
        locked: false,
        url: "work/autonomous/index.html",
        studio: "Double Fine Productions",
        role: "Gameplay Programmer",
        platform: "Leap Motion Controller",
        thumb: asset("autonomous_cover.png"),
        drawerHero: asset("autonomous_2.jpg"),
        drawerSummary: "Action / survival game for the Leap Motion Controller.",
        highlights: [
          "Started as an internal Double Fine game jam prototype",
          "Productionized in a few months with a team of ~8",
        ],
        bodyHtml: [
          "Gameplay Programmer on an action / survival game for the Leap Motion Controller.",
          "Initially prototyped in an internal game jam at <a href=\"https://www.doublefine.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Double Fine Productions</a>; then later productionized over a short number of months with a team of ~8.",
          "<a href=\"https://leepetty.com/info\" target=\"_blank\" rel=\"noopener noreferrer\">A Lee Petty joint.</a>"
        ],
        youtubeEmbeds: [
          { id: "h8xIHgbJH2U", title: "Autonomous trailer" }
        ],
        galleryRows: [
          [
            { src: asset("autonomous_2.jpg"), alt: "Autonomous screenshot 2" },
            { src: asset("autonomous_3.jpg"), alt: "Autonomous screenshot 3" },
            { src: asset("autonomous_1.jpg"), alt: "Autonomous screenshot 1" }
          ]
        ]
      },
      {
        slug: "iron-brigade",
        title: "Iron Brigade",
        year: "2011",
        category: "Xbox 360",
        pageType: "standard",
        locked: false,
        url: "work/iron-brigade/index.html",
        studio: "Double Fine Productions",
        role: "Lead Gameplay Programmer",
        platform: "Xbox 360",
        thumb: asset("iron_brigade.png"),
        drawerSummary: "Co-op tower defense shooter created for the Xbox 360.",
        highlights: [
          "Lead Gameplay Programmer",
          "Developed over ~18 months on a team of 15-ish"
        ],
        bodyHtml: [
          "Lead Gameplay Programmer on a co-op tower defense shooter created for the Xbox 360.",
          "Developed over ~18 months on a team of 15-ish at <a href=\"https://www.doublefine.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Double Fine Productions</a>."
        ],
        youtubeEmbeds: [
          { id: "VURQJDfQn3s", title: "Iron Brigade trailer" }
        ],
        galleryRows: []
      },
      {
        slug: "valve",
        title: "Valve",
        year: "2021",
        category: "Private Archive",
        pageType: "locked",
        locked: true,
        url: "work/valve/index.html",
        studio: "Valve",
        role: "Prototyping",
        platform: "Confidential",
        thumb: asset("valve.png"),
        privateNote: "This project is private.",
      },
      {
        slug: "google",
        title: "Google",
        year: "2021",
        category: "Private Archive",
        pageType: "locked",
        locked: true,
        url: "work/google/index.html",
        studio: "Google",
        role: "Prototyping",
        platform: "Confidential",
        thumb: asset("google.png"),
        privateNote: "This project is private",
      },
      {
        slug: "meta",
        title: "Meta",
        year: "2022",
        category: "Private Archive",
        pageType: "locked",
        locked: true,
        url: "work/meta/index.html",
        studio: "Meta",
        role: "Prototyping",
        platform: "Confidential",
        thumb: asset("meta.png"),
        privateNote: "This project is private.",
      }
    ]
  };

  /* --------------------------------------------------------------------------
     Clipboard Helper
     -------------------------------------------------------------------------- */
  window.copyEmail = function (email, onDone) {
    var done = function () { if (onDone) onDone(); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { }
      document.body.removeChild(ta);
      done();
    }
  };

  /* --------------------------------------------------------------------------
     Starry Night Dark Mode (Easter Egg)
     Persists in localStorage across pages; zero CPU when light mode is active.
     -------------------------------------------------------------------------- */
  var NIGHT_KEY = "phack_night_mode";

  function getNightStored() {
    try {
      return window.localStorage.getItem(NIGHT_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setNightStored(on) {
    try {
      window.localStorage.setItem(NIGHT_KEY, on ? "1" : "0");
    } catch (e) { }
  }

  var nightCanvas = null;
  var nightCtx = null;
  var nightStars = [];
  var nightMeteor = null;
  var nightNextMeteor = 0;
  var nightRaf = 0;
  var nightWidth = 0;
  var nightHeight = 0;
  var nightRunning = false;
  var nightButtons = [];
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function makeStars(w, h) {
    var count = Math.min(180, Math.max(90, Math.round((w * h) / 11500)));
    var tints = [
      [255, 252, 240],
      [235, 242, 255],
      [255, 244, 214],
      [220, 232, 255]
    ];
    nightStars = [];
    for (var i = 0; i < count; i += 1) {
      var tint = tints[Math.floor(Math.random() * tints.length)];
      var bright = Math.random() < 0.14;
      nightStars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: bright ? 1.05 + Math.random() * 0.75 : 0.45 + Math.random() * 0.75,
        baseAlpha: bright ? 0.58 + Math.random() * 0.34 : 0.18 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 1.35,
        rgb: tint
      });
    }
  }

  function resizeNightCanvas() {
    if (!nightCanvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    nightWidth = window.innerWidth;
    nightHeight = window.innerHeight;
    nightCanvas.width = Math.round(nightWidth * dpr);
    nightCanvas.height = Math.round(nightHeight * dpr);
    nightCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars(nightWidth, nightHeight);
    if (nightRunning && reducedMotion) {
      drawNightFrame(performance.now());
    }
  }

  function ensureNightCanvas() {
    if (nightCanvas) return;
    nightCanvas = document.createElement("canvas");
    nightCanvas.id = "starfield";
    nightCanvas.className = "starfield";
    nightCanvas.setAttribute("aria-hidden", "true");
    nightCtx = nightCanvas.getContext("2d");
    document.body.insertBefore(nightCanvas, document.body.firstChild);
    resizeNightCanvas();
    window.addEventListener("resize", resizeNightCanvas, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!nightRunning) return;
      if (document.hidden) {
        if (nightRaf) cancelAnimationFrame(nightRaf);
        nightRaf = 0;
      } else if (!reducedMotion && !nightRaf) {
        nightRaf = requestAnimationFrame(loopNight);
      }
    });
  }

  function drawNightFrame(now) {
    if (!nightCtx) return;
    var t = now * 0.001;
    nightCtx.clearRect(0, 0, nightWidth, nightHeight);

    // Subtle upper-sky radial glow
    var glow = nightCtx.createRadialGradient(
      nightWidth * 0.18, 0, 10,
      nightWidth * 0.18, 0, Math.max(nightWidth, nightHeight) * 0.72
    );
    glow.addColorStop(0, "rgba(72, 98, 168, 0.18)");
    glow.addColorStop(0.55, "rgba(28, 42, 78, 0.08)");
    glow.addColorStop(1, "rgba(11, 15, 26, 0)");
    nightCtx.fillStyle = glow;
    nightCtx.fillRect(0, 0, nightWidth, nightHeight);

    // Twinkling stars
    for (var i = 0; i < nightStars.length; i += 1) {
      var st = nightStars[i];
      var twinkle = reducedMotion
        ? 1
        : 0.62 + 0.38 * Math.sin(t * st.speed + st.phase);
      var alpha = Math.max(0.06, Math.min(1, st.baseAlpha * twinkle));
      nightCtx.fillStyle =
        "rgba(" + st.rgb[0] + "," + st.rgb[1] + "," + st.rgb[2] + "," + alpha.toFixed(3) + ")";
      nightCtx.beginPath();
      nightCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      nightCtx.fill();

      if (st.r > 1.35 && alpha > 0.65) {
        nightCtx.fillStyle =
          "rgba(" + st.rgb[0] + "," + st.rgb[1] + "," + st.rgb[2] + "," + (alpha * 0.16).toFixed(3) + ")";
        nightCtx.beginPath();
        nightCtx.arc(st.x, st.y, st.r * 3.1, 0, Math.PI * 2);
        nightCtx.fill();
      }
    }

    // Rare subtle shooting star
    if (!reducedMotion) {
      if (!nightMeteor && now > nightNextMeteor) {
        if (nightNextMeteor > 0) {
          nightMeteor = {
            x: Math.random() * nightWidth * 0.72 + nightWidth * 0.08,
            y: Math.random() * nightHeight * 0.38 + 18,
            vx: 4.6 + Math.random() * 2.2,
            vy: 1.9 + Math.random() * 1.1,
            life: 0,
            maxLife: 48
          };
        }
        nightNextMeteor = now + 15000 + Math.random() * 14000;
      }
      if (nightMeteor) {
        nightMeteor.x += nightMeteor.vx;
        nightMeteor.y += nightMeteor.vy;
        nightMeteor.life += 1;
        var p = nightMeteor.life / nightMeteor.maxLife;
        var ma = Math.sin(p * Math.PI) * 0.55;
        var tailX = nightMeteor.x - nightMeteor.vx * 16;
        var tailY = nightMeteor.y - nightMeteor.vy * 16;
        var grad = nightCtx.createLinearGradient(nightMeteor.x, nightMeteor.y, tailX, tailY);
        grad.addColorStop(0, "rgba(255, 248, 224," + ma.toFixed(3) + ")");
        grad.addColorStop(1, "rgba(255, 248, 224, 0)");
        nightCtx.strokeStyle = grad;
        nightCtx.lineWidth = 1.25;
        nightCtx.beginPath();
        nightCtx.moveTo(nightMeteor.x, nightMeteor.y);
        nightCtx.lineTo(tailX, tailY);
        nightCtx.stroke();
        if (nightMeteor.life >= nightMeteor.maxLife) {
          nightMeteor = null;
        }
      }
    }
  }

  function loopNight(now) {
    if (!nightRunning || document.hidden) {
      nightRaf = 0;
      return;
    }
    drawNightFrame(now);
    nightRaf = requestAnimationFrame(loopNight);
  }

  function updateNightButtons(on) {
    nightButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("title", on ? "Back to daylight" : "Starry night mode");
    });
  }

  function setNightEnabled(on, persist) {
    nightRunning = Boolean(on);
    document.documentElement.classList.toggle("night-mode", nightRunning);
    document.body.classList.toggle("night-mode", nightRunning);
    updateNightButtons(nightRunning);
    if (persist) setNightStored(nightRunning);

    if (nightRunning) {
      ensureNightCanvas();
      nightNextMeteor = performance.now() + 9000 + Math.random() * 9000;
      drawNightFrame(performance.now());
      if (!reducedMotion && !nightRaf && !document.hidden) {
        nightRaf = requestAnimationFrame(loopNight);
      }
    } else if (nightRaf) {
      cancelAnimationFrame(nightRaf);
      nightRaf = 0;
    }
  }

  window.SITE_NIGHT = {
    isEnabled: function () { return nightRunning; },
    setEnabled: function (on) { setNightEnabled(on, true); },
    init: function (toggleBtn) {
      if (toggleBtn && nightButtons.indexOf(toggleBtn) < 0) {
        nightButtons.push(toggleBtn);
        toggleBtn.addEventListener("click", function () {
          setNightEnabled(!nightRunning, true);
        });
      }
      setNightEnabled(getNightStored(), false);
    }
  };

  // Apply persisted night mode immediately on load (avoids white flash on subpages)
  if (getNightStored()) {
    document.documentElement.classList.add("night-mode");
  }
})();
