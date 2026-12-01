(() => {
  // Replace with the couple's WhatsApp number (country code, digits only, no +)
  const COUPLE_WHATSAPP = "918511192673";
  // Shared Google Photos album for guest uploads
  const SHARE_PHOTOS_URL = "https://photos.app.goo.gl/REPLACE_WITH_ALBUM_LINK";

  const PHOTO_FILES = [
    "photo_04.jpg",
    "photo_07.jpg",
    "photo_16.jpg",
    "photo_05.jpg",
    "photo_06.jpg",
    "photo_02.jpg",
    "photo_03.jpg",
    "photo_17.jpg",
    "photo_18.jpg",
    "photo_19.jpg",
    "photo_20.jpg",
    "photo_21.jpg",
    "photo_14.jpg",
    "photo_15.jpg",
    "photo_09.jpg",
    "photo_10.jpg",
  ];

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
    // 22 Feb 2027 9:00 AM IST → 23 Feb 2027 11:00 PM IST
    const dates = "20270222T033000Z/20270223T173000Z";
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
    btn.addEventListener("click", closeOverlays);
  });

  [eventOverlay, photoOverlay].forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeOverlays();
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
})();
