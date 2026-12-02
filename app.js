(() => {
  // Replace with the couple's WhatsApp number (country code, digits only, no +)
  const COUPLE_WHATSAPP = "918511192673";
  // Shared Google Photos album for guest uploads
  const SHARE_PHOTOS_URL = "https://photos.app.goo.gl/REPLACE_WITH_ALBUM_LINK";

  // Built from reference/photos — IMG_1663 & IMG_1722 first, then the rest
  const PHOTO_FILES = [
    "photo_01.jpg",
    "photo_02.jpg",
    "photo_03.jpg",
    "photo_04.jpg",
    "photo_05.jpg",
    "photo_06.jpg",
    "photo_07.jpg",
    "photo_08.jpg",
    "photo_09.jpg",
    "photo_10.jpg",
    "photo_11.jpg",
    "photo_12.jpg",
    "photo_13.jpg",
    "photo_14.jpg",
    "photo_15.jpg",
    "photo_16.jpg",
    "photo_17.jpg",
    "photo_18.jpg",
    "photo_19.jpg",
    "photo_20.jpg",
    "photo_21.jpg",
    "photo_22.jpg",
    "photo_23.jpg",
    "photo_24.jpg",
  ];

  // family_01 = family1.jpg first; previous lead photo removed from carousel
  const FAMILY_PHOTO_FILES = [
    "family_01.jpg",
    "family_02.jpg",
    "family_03.jpg",
    "family_04.jpg",
    "family_05.jpg",
    "family_06.jpg",
    "family_07.jpg",
    "family_08.jpg",
    "family_09.jpg",
    "family_10.jpg",
    "family_11.jpg",
    "family_12.jpg",
    "family_13.jpg",
    "family_14.jpg",
    "family_15.jpg",
    "family_16.jpg",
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

  // First-visit hint: gently slide to the next event and back so guests know to swipe
  (function hintEventsSwipe() {
    const HINT_KEY = "invite-events-hint-seen";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || localStorage.getItem(HINT_KEY)) return;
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
        localStorage.setItem(HINT_KEY, "1");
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

  /* ---------- Background music: Sajna — Darshan Raval ---------- */
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const MUSIC_KEY = "invite-music-playing";
  let musicReady = false;
  let musicUnlocking = false;

  function setMusicUi(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("is-paused", !playing);
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    musicToggle.setAttribute(
      "aria-label",
      playing
        ? "Pause Sajna by Darshan Raval"
        : "Play Sajna by Darshan Raval"
    );
  }

  async function playMusic() {
    if (!bgMusic) return false;
    try {
      bgMusic.volume = 0.55;
      await bgMusic.play();
      musicReady = true;
      sessionStorage.setItem(MUSIC_KEY, "1");
      setMusicUi(true);
      return true;
    } catch (err) {
      console.warn("Music play failed:", err);
      setMusicUi(false);
      return false;
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    sessionStorage.setItem(MUSIC_KEY, "0");
    setMusicUi(false);
  }

  if (bgMusic && musicToggle) {
    setMusicUi(false);

    bgMusic.addEventListener("error", () => {
      console.warn(
        "Missing audio file. Add assets/audio/sajna-darshan-raval.mp3"
      );
      musicToggle.title = "Add Sajna MP3 to assets/audio to enable music";
      setMusicUi(false);
    });

    musicToggle.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      musicUnlocking = true;
      if (bgMusic.paused) await playMusic();
      else pauseMusic();
      // Ignore the document unlock handler that may fire around this tap
      setTimeout(() => {
        musicUnlocking = false;
      }, 400);
    });

    // Browsers block autoplay with sound — start on first page interaction
    const unlockMusic = async (e) => {
      if (musicUnlocking) return;
      if (e?.target?.closest?.("#musicToggle")) return;
      if (sessionStorage.getItem(MUSIC_KEY) === "0") return;
      if (!bgMusic.paused) return;
      const started = await playMusic();
      if (started) {
        document.removeEventListener("pointerdown", unlockMusic);
        document.removeEventListener("keydown", unlockMusic);
      }
    };

    document.addEventListener("pointerdown", unlockMusic, { passive: true });
    document.addEventListener("keydown", unlockMusic);

    bgMusic.addEventListener("play", () => setMusicUi(true));
    bgMusic.addEventListener("pause", () => {
      if (!bgMusic.ended) setMusicUi(false);
    });
  }
})();
