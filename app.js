(() => {
  // Replace with the couple's WhatsApp number (country code, digits only, no +)
  const COUPLE_WHATSAPP = "918511192673";
  // Shared Google Photos album for guest uploads
  const SHARE_PHOTOS_URL = "https://photos.app.goo.gl/REPLACE_WITH_ALBUM_LINK";

  // Remaining files in assets/photos (numeric order)
  const PHOTO_FILES = [
    "photo_00.jpg",
    "photo_01.jpg",
    "photo_02.jpg",
    "photo_03.jpg",
    "photo_4.jpg",
    "photo_15.jpg",
    "photo_17.jpg",
    "photo_23.jpg",
  ];

  // Remaining files in assets/family-photos; family_01 stays first
  const FAMILY_PHOTO_FILES = [
    "family_01.jpg",
    "family_04.jpg",
    "family_11.jpg",
    "family_12.jpeg",
    "family_14.jpg",
  ];

  /* ---------- Scroll-in observers ---------- */
  const cards = [...document.querySelectorAll(".card")];
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
      });
    },
    { threshold: 0.35 }
  );
  cards.forEach((card) => io.observe(card));

  /* ---------- Scroll unroll + petals + calendar ---------- */
  const scrollToggle = document.getElementById("scrollToggle");
  const scrollOpen = document.getElementById("scrollOpen");
  const scrollHint = document.getElementById("scrollHint");
  const petalLayer = document.getElementById("petalLayer");
  let scrollOpenState = false;

  const ROSE_COLORS = ["#9c3d4a", "#c45a4a", "#d97682", "#e08a96", "#b84d5c"];
  const LOTUS_COLORS = ["#f2c4c8", "#f7d6dc", "#ffe8ec", "#e8a0a8", "#f0b8c0"];

  function spawnPetals() {
    petalLayer.replaceChildren();
    const count = 48;
    for (let i = 0; i < count; i++) {
      const isRose = i % 2 === 0;
      const petal = document.createElement("span");
      petal.className = `petal ${isRose ? "rose" : "lotus"}`;
      const left = Math.random() * 100;
      // Start immediately; tiny stagger so they don't look like one sheet
      const delay = Math.random() * 0.12;
      const dur = 6.6 + Math.random() * 0.8; // ~7 seconds
      const size = isRose ? 12 + Math.random() * 10 : 14 + Math.random() * 12;
      const colors = isRose ? ROSE_COLORS : LOTUS_COLORS;
      petal.style.left = `${left}%`;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * (isRose ? 1.25 : 1.35)}px`;
      petal.style.background = colors[i % colors.length];
      petal.style.setProperty("--x", `${(Math.random() - 0.5) * 160}px`);
      petal.style.setProperty("--r", `${160 + Math.random() * 400}deg`);
      petal.style.animationDuration = `${dur}s`;
      petal.style.animationDelay = `${delay}s`;
      petalLayer.appendChild(petal);
      setTimeout(() => petal.remove(), (dur + delay) * 1000 + 120);
    }
  }

  function toggleScroll() {
    scrollOpenState = !scrollOpenState;
    scrollToggle.classList.toggle("is-open", scrollOpenState);
    scrollToggle.setAttribute("aria-expanded", String(scrollOpenState));
    scrollOpen.hidden = false;
    scrollHint.classList.toggle("hidden", scrollOpenState);
    if (scrollOpenState) spawnPetals();
  }

  scrollToggle.addEventListener("click", (e) => {
    if (e.target.closest("#addToCalendar")) return;
    toggleScroll();
  });

  scrollToggle.addEventListener("keydown", (e) => {
    if (e.target.closest("#addToCalendar")) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleScroll();
    }
  });

  const calendarBtn = document.getElementById("addToCalendar");
  calendarBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const title = encodeURIComponent("Meghna and Sourabh wedding");
    const details = encodeURIComponent(
      "Meghna Lohani & Sourabh Akash — celebrations at Blessings Banquets and Resort, Ranchi"
    );
    const location = encodeURIComponent("Blessings Banquets and Resort");
    // 22 Feb 2027 10:00 AM IST → 23 Feb 2027 11:00 PM IST
    const dates = "20270222T043000Z/20270223T173000Z";
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  /* ---------- Horizontal scroll helpers ---------- */
  function setupSnapDots(scroller, dotsHost) {
    const items = [...scroller.children];
    dotsHost.innerHTML = "";
    const buttons = items.map((_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", `Go to item ${i + 1}`);
      btn.addEventListener("click", () => {
        items[i].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
      dotsHost.appendChild(btn);
      return btn;
    });

    const update = () => {
      const center = scroller.scrollLeft + scroller.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      items.forEach((el, i) => {
        const mid = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(mid - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      buttons.forEach((b, i) => b.classList.toggle("active", i === best));
    };

    scroller.addEventListener("scroll", () => requestAnimationFrame(update), {
      passive: true,
    });
    update();
  }

  /* ---------- Events swipe + fullscreen ---------- */
  const eventsScroll = document.getElementById("eventsScroll");
  const eventsDots = document.getElementById("eventsDots");
  const eventOverlay = document.getElementById("eventOverlay");
  const eventOverlayBody = document.getElementById("eventOverlayBody");

  setupSnapDots(eventsScroll, eventsDots);

  // Each visit: gently slide to the next event and back so guests know to swipe
  (function hintEventsSwipe() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const cards = eventsScroll.querySelectorAll(".event-card");
    if (cards.length < 2 || !("IntersectionObserver" in window)) return;

    let timers = [];
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      timers = [];
    };
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach((evt) =>
      eventsScroll.addEventListener(evt, cancel, { once: true, passive: true })
    );

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        const start = eventsScroll.scrollLeft;
        const next = cards[1].offsetLeft - (eventsScroll.clientWidth - cards[1].offsetWidth) / 2;
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            eventsScroll.scrollTo({ left: next, behavior: "smooth" });
          }, 700),
          setTimeout(() => {
            if (cancelled) return;
            eventsScroll.scrollTo({ left: start, behavior: "smooth" });
          }, 2200)
        );
      },
      { threshold: 0.6 }
    );
    io.observe(eventsScroll);
  })();

  function openEvent(card) {
    eventOverlayBody.innerHTML = "";
    const clone = card.cloneNode(true);
    clone.removeAttribute("tabindex");
    eventOverlayBody.appendChild(clone);
    eventOverlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  eventsScroll.querySelectorAll(".event-card").forEach((card) => {
    card.addEventListener("click", () => openEvent(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEvent(card);
      }
    });
  });

  /* ---------- Photos ---------- */
  const photosScroll = document.getElementById("photosScroll");
  const photosDots = document.getElementById("photosDots");
  const photoOverlay = document.getElementById("photoOverlay");
  const photoOverlayImg = document.getElementById("photoOverlayImg");

  PHOTO_FILES.forEach((file, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "photo-card";
    btn.setAttribute("aria-label", `Open photo ${index + 1}`);
    const img = document.createElement("img");
    img.src = `assets/photos/${file}`;
    img.alt = `Meghna & Sourabh photo ${index + 1}`;
    img.loading = "lazy";
    btn.appendChild(img);
    btn.addEventListener("click", () => {
      photoOverlayImg.src = img.src;
      photoOverlay.hidden = false;
      document.body.style.overflow = "hidden";
    });
    photosScroll.appendChild(btn);
  });

  setupSnapDots(photosScroll, photosDots);

  // Advance one photo every 2 seconds, then loop
  function autoSwipePhotos(scroller) {
    if (!scroller) return;
    const cards = () => [...scroller.querySelectorAll(".photo-card")];
    if (cards().length < 2) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    let holding = false;

    const currentIndex = () => {
      const items = cards();
      const center = scroller.scrollLeft + scroller.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      items.forEach((el, i) => {
        const mid = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(mid - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    };

    const rowIsVisible = () => {
      const rect = scroller.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    };

    const advance = () => {
      if (holding || document.hidden || !rowIsVisible()) return;
      if (photoOverlay && !photoOverlay.hidden) return;
      const items = cards();
      if (items.length < 2) return;
      const next = items[(currentIndex() + 1) % items.length];
      const left = next.offsetLeft - (scroller.clientWidth - next.offsetWidth) / 2;
      scroller.scrollTo({
        left,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    const arm = () => {
      clearInterval(timer);
      timer = setInterval(advance, 2000);
    };

    scroller.addEventListener("pointerdown", () => {
      holding = true;
    }, { passive: true });
    const release = () => {
      if (!holding) return;
      holding = false;
      arm();
    };
    scroller.addEventListener("pointerup", release, { passive: true });
    scroller.addEventListener("pointercancel", release, { passive: true });

    arm();
  }

  /* ---------- Family photos ---------- */
  const familyPhotosScroll = document.getElementById("familyPhotosScroll");
  const familyPhotosDots = document.getElementById("familyPhotosDots");

  function fillPhotoScroller(scroller, dotsHost, files, folder, label) {
    if (!scroller || !dotsHost) return;
    files.forEach((file, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "photo-card";
      btn.setAttribute("aria-label", `Open ${label} ${index + 1}`);
      const img = document.createElement("img");
      img.src = `${folder}/${file}`;
      img.alt = `${label} ${index + 1}`;
      img.loading = "lazy";
      btn.appendChild(img);
      btn.addEventListener("click", () => {
        photoOverlayImg.src = img.src;
        photoOverlay.hidden = false;
        document.body.style.overflow = "hidden";
      });
      scroller.appendChild(btn);
    });
    setupSnapDots(scroller, dotsHost);
  }

  fillPhotoScroller(
    familyPhotosScroll,
    familyPhotosDots,
    FAMILY_PHOTO_FILES,
    "assets/family-photos",
    "Family photo"
  );

  autoSwipePhotos(photosScroll);
  autoSwipePhotos(familyPhotosScroll);

  /* ---------- Overlay close ---------- */
  function closeOverlays() {
    eventOverlay.hidden = true;
    photoOverlay.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeOverlays();
    });
  });

  [eventOverlay, photoOverlay].forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) {
        closeOverlays();
        return;
      }
      if (e.target.closest(".overlay-body") || e.target.closest("#photoOverlayImg")) return;
      closeOverlays();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOverlays();
  });

  /* ---------- Send wishes → WhatsApp ---------- */
  const wishesForm = document.getElementById("wishesForm");
  if (wishesForm) {
    wishesForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("wishName").value || "").trim();
      const message = (document.getElementById("wishMessage").value || "").trim();
      if (!name || !message) return;

      const text = encodeURIComponent(
        `Wedding wishes from ${name}:\n\n${message}`
      );
      const phone = COUPLE_WHATSAPP.replace(/\D/g, "");
      window.open(`https://wa.me/${phone}?text=${text}`, "_blank", "noopener,noreferrer");
    });
  }

  /* ---------- Share photos → Google Photos album ---------- */
  const sharePhotosLink = document.getElementById("sharePhotosLink");
  if (sharePhotosLink) {
    sharePhotosLink.href = SHARE_PHOTOS_URL;
  }

  /* ---------- Background music: Kudmayi (film version), from 0:10 ---------- */
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const MUSIC_START = 10;
  let musicUnlocking = false;
  let userPaused = false;
  let pausedByHide = false;

  function setMusicUi(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("is-paused", !playing);
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pause Kudmayi" : "Play Kudmayi"
    );
  }

  function whenMusicReady() {
    if (bgMusic.readyState >= 1) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const onReady = () => {
        bgMusic.removeEventListener("error", onError);
        resolve();
      };
      const onError = () => {
        bgMusic.removeEventListener("loadedmetadata", onReady);
        reject(new Error("audio failed to load"));
      };
      bgMusic.addEventListener("loadedmetadata", onReady, { once: true });
      bgMusic.addEventListener("error", onError, { once: true });
    });
  }

  function seekToStart() {
    if (bgMusic.currentTime >= MUSIC_START) return Promise.resolve();
    return new Promise((resolve) => {
      const onSeeked = () => {
        bgMusic.removeEventListener("seeked", onSeeked);
        resolve();
      };
      bgMusic.addEventListener("seeked", onSeeked);
      bgMusic.currentTime = MUSIC_START;
    });
  }

  async function playMusic() {
    if (!bgMusic) return false;
    userPaused = false;
    pausedByHide = false;
    try {
      bgMusic.volume = 0.55;
      await whenMusicReady();
      await seekToStart();
      await bgMusic.play();
      setMusicUi(true);
      return true;
    } catch (err) {
      const blocked = err && (err.name === "NotAllowedError" || err.name === "AbortError");
      if (!blocked) console.warn("Music play failed:", err);
      if (bgMusic.paused) setMusicUi(false);
      else setMusicUi(true);
      return !bgMusic.paused;
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;
    userPaused = true;
    pausedByHide = false;
    bgMusic.pause();
    setMusicUi(false);
  }

  function pauseForHide() {
    if (!bgMusic || userPaused) return;
    pausedByHide = true;
    if (!bgMusic.paused) bgMusic.pause();
    setMusicUi(false);
  }

  function resumeFromHide() {
    if (!pausedByHide || userPaused || document.hidden) return;
    playMusic();
  }

  if (bgMusic && musicToggle) {
    setMusicUi(false);

    bgMusic.addEventListener("error", () => {
      console.warn("Missing Kudmayi audio file in assets/audio");
      musicToggle.title = "Add the Kudmayi MP3 to assets/audio to enable music";
      setMusicUi(false);
    });

    musicToggle.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      musicUnlocking = true;
      if (bgMusic.paused) await playMusic();
      else pauseMusic();
      setTimeout(() => {
        musicUnlocking = false;
      }, 400);
    });

    // Browsers often block sound until the first tap
    const unlockMusic = async (e) => {
      if (musicUnlocking) return;
      if (e?.target?.closest?.("#musicToggle")) return;
      if (userPaused || document.hidden) return;
      if (!bgMusic.paused) return;
      const started = await playMusic();
      if (started) {
        document.removeEventListener("pointerdown", unlockMusic);
        document.removeEventListener("keydown", unlockMusic);
      }
    };

    document.addEventListener("pointerdown", unlockMusic, { passive: true });
    document.addEventListener("keydown", unlockMusic);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pauseForHide();
      else resumeFromHide();
    });
    document.addEventListener("freeze", pauseForHide);
    document.addEventListener("resume", resumeFromHide);
    window.addEventListener("pagehide", pauseForHide);
    window.addEventListener("pageshow", resumeFromHide);

    bgMusic.addEventListener("play", () => setMusicUi(true));
    bgMusic.addEventListener("ended", () => {
      bgMusic.currentTime = MUSIC_START;
      if (!userPaused) playMusic();
    });
    bgMusic.addEventListener("pause", () => {
      if (!bgMusic.ended) setMusicUi(false);
    });

    // Start as soon as the page is open. The button only pauses and resumes.
    playMusic();
  }
})();
