/**
 * Sanjith & Swathi — Royal 3D Wedding Invitation Controller
 * Handles:
 *  - 3D Double-Door Opening + Wax Seal Crack & Split + Golden Foil Confetti Burst
 *  - Ambient Drifting Crimson Rose Petals & Glowing Gold Dust Motes (Canvas 2D)
 *  - 3D Parallax Hero Layers & Interactive Card Tilt
 *  - Scroll-Linked Reveals & Auto-Scroll Cinematic Mode with Progress Ring
 *  - Live Muhurtham Countdown (20 January 2027, 11:00 AM IST)
 *  - Dummy Indian Wedding Music Controls & Track Switcher
 *  - Calendar (.ics) Download, Google Maps Deep-Links, Address Copy, Lightbox, RSVP Wishes Wall
 */

(() => {
  const doorStage = document.getElementById("door-stage");
  const doorViewport = document.getElementById("door-viewport");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const tapOpenBtn = document.getElementById("tap-open-btn");
  const skipIntroBtn = document.getElementById("skip-intro-btn");
  const lightBurst = document.getElementById("light-burst");
  const heroBgLayer = document.getElementById("hero-bg-layer");
  const heroCoupleLayer = document.getElementById("hero-couple-layer");

  const musicBtn = document.getElementById("music-btn");
  const navMenuBtn = document.getElementById("nav-menu-btn");
  const lotusPopover = document.getElementById("lotus-popover");
  const autoscrollBtn = document.getElementById("autoscroll-btn");
  const autoscrollPill = document.getElementById("autoscroll-pill");
  const autoscrollIcon = document.getElementById("autoscroll-icon");
  const scrollProgressCircle = document.getElementById("scroll-progress-circle");

  const toastEl = document.getElementById("toast");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-cap");
  const lightboxClose = document.getElementById("lightbox-close");

  let isOpened = false;
  let isOpening = false;
  let autoScrolling = false;
  let autoScrollRAF = null;

  /* ---------------------------------------------------------
     TOAST HELPER
  --------------------------------------------------------- */
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------------------------------------------------------
     CANVAS FX: GOLDEN CONFETTI BURST + FALLING ROSE PETALS + DUST
  --------------------------------------------------------- */
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  let cw = 0, ch = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

  const confetti = [];
  const petals = [];
  const motes = [];

  function resizeCanvas() {
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Ambient floating golden dust motes
  for (let i = 0; i < 42; i++) {
    motes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.9 + Math.random() * 2.1,
      vy: -(0.12 + Math.random() * 0.25),
      vx: (Math.random() - 0.5) * 0.22,
      a: 0.18 + Math.random() * 0.55,
      tw: Math.random() * Math.PI * 2
    });
  }

  function spawnPetal(startTop = false) {
    return {
      x: Math.random() * cw,
      y: startTop ? -24 - Math.random() * 40 : Math.random() * ch,
      rx: 6 + Math.random() * 6,
      ry: 3.5 + Math.random() * 4,
      vy: 0.55 + Math.random() * 0.95,
      vx: -0.35 + Math.random() * 0.7,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.035,
      sway: Math.random() * Math.PI * 2,
      vSway: 0.015 + Math.random() * 0.025,
      depth: 0.5 + Math.random() * 0.7,
      hue: Math.random() > 0.3 ? "#8d1d29" : "#b32a37"
    };
  }
  for (let i = 0; i < 16; i++) petals.push(spawnPetal(false));

  function triggerGoldBurst(originX = cw / 2, originY = ch / 2, count = 115) {
    const colors = ["#f8e3a3", "#e2b95b", "#c9963a", "#fff3cf", "#a87324", "#9a202c"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 9.8;
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (1.8 + Math.random() * 2.5),
        size: 3 + Math.random() * 8.5,
        isSpark: i % 3 === 0,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        gravity: 0.14 + Math.random() * 0.1,
        drag: 0.975,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function renderFX() {
    ctx.clearRect(0, 0, cw, ch);

    // 1. Golden Dust Motes
    for (const m of motes) {
      m.y += m.vy;
      m.x += m.vx + Math.sin(m.tw) * 0.15;
      m.tw += 0.025;
      if (m.y < -10) { m.y = ch + 10; m.x = Math.random() * cw; }
      if (m.x < -10) m.x = cw + 10;
      if (m.x > cw + 10) m.x = -10;
      const alpha = m.a * (0.55 + 0.45 * Math.sin(m.tw * 1.4));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3);
      g.addColorStop(0, `rgba(255, 228, 152, ${alpha})`);
      g.addColorStop(1, "rgba(255, 210, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Drifting 3D Crimson Rose Petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.sway += p.vSway;
      p.x += p.vx + Math.sin(p.sway) * 0.65 * p.depth;
      p.y += p.vy * p.depth;
      p.rot += p.vRot;
      if (p.y > ch + 28) petals[i] = spawnPetal(true);
      if (p.x < -30) p.x = cw + 20;
      if (p.x > cw + 30) p.x = -20;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.sway * 0.9) * 0.65 + 0.35, 1);
      ctx.globalAlpha = isOpened ? 0.68 : 0.45;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.rx * p.depth, p.ry * p.depth, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle light highlight on petal edge
      ctx.fillStyle = "rgba(255, 195, 185, 0.25)";
      ctx.beginPath();
      ctx.ellipse(-p.rx * 0.25, -p.ry * 0.2, p.rx * 0.4 * p.depth, p.ry * 0.28 * p.depth, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Golden Foil Confetti Shards & Sparks from Wax Seal Burst
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vx *= c.drag;
      c.vy = c.vy * c.drag + c.gravity;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vRot;
      c.life -= c.decay;
      if (c.life <= 0) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life);
      if (c.isSpark) {
        const sg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.size * 1.9);
        sg.addColorStop(0, "#fff8d6");
        sg.addColorStop(0.45, c.color);
        sg.addColorStop(1, "rgba(255,220,120,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.size * 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(Math.cos(c.rot * 2.2), 1);
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.moveTo(-c.size * 0.6, -c.size * 0.4);
        ctx.lineTo(c.size * 0.65, -c.size * 0.25);
        ctx.lineTo(c.size * 0.4, c.size * 0.55);
        ctx.lineTo(-c.size * 0.5, c.size * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(renderFX);
  }
  renderFX();

  /* ---------------------------------------------------------
     STAGE 1: 3D DOUBLE-DOOR OPENING SEQUENCE
  --------------------------------------------------------- */
  function openDoors(skip = false) {
    if (isOpening || isOpened) return;
    isOpening = true;

    // Unlock & play soothing Indian wedding music immediately on user gesture!
    if (window.royalAudio) {
      window.royalAudio.ringTempleBell(0.75);
      setTimeout(() => window.royalAudio.playSparkleChime(), 160);
      const started = window.royalAudio.start();
      if (started) musicBtn.classList.add("playing");
    }

    if (skip) {
      isOpened = true;
      isOpening = false;
      doorStage.classList.add("hidden");
      document.body.classList.remove("locked");
      document.body.classList.add("opened");
      observeReveals();
      return;
    }

    // 1. Crack & split 3D Ganesha Wax Seal + Gold Foil Burst
    const rect = waxSealBtn.getBoundingClientRect();
    triggerGoldBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 130);
    doorStage.classList.add("cracking");

    // 2. Swing Left & Right 3D Doors open + Golden Flash
    setTimeout(() => {
      doorStage.classList.add("opening");
      lightBurst.classList.add("flash");
      triggerGoldBurst(cw / 2, ch * 0.48, 65);
    }, 340);

    // 3. Soften flash & reveal main Hero Temple Arch
    setTimeout(() => {
      lightBurst.classList.remove("flash");
      lightBurst.classList.add("fade");
      document.body.classList.remove("locked");
      document.body.classList.add("opened");
    }, 1050);

    // 4. Cleanly hide closed door layer
    setTimeout(() => {
      doorStage.classList.add("hidden");
      lightBurst.classList.remove("fade");
      isOpened = true;
      isOpening = false;
      observeReveals();
    }, 2350);
  }

  function replayDoors() {
    stopAutoScroll();
    lotusPopover.hidden = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    isOpened = false;
    isOpening = false;
    document.body.classList.remove("opened");
    document.body.classList.add("locked");
    doorStage.classList.remove("hidden", "cracking", "opening");
    showToast("Tap the Ganesha seal to open again");
  }

  waxSealBtn.addEventListener("click", () => openDoors(false));
  tapOpenBtn.addEventListener("click", () => openDoors(false));
  skipIntroBtn.addEventListener("click", () => openDoors(true));
  document.getElementById("replay-door-btn").addEventListener("click", replayDoors);
  document.getElementById("pop-replay-btn").addEventListener("click", replayDoors);

  // Subtle 3D tilt on closed door stage responding to pointer
  doorViewport.addEventListener("pointermove", (e) => {
    if (isOpening || isOpened) return;
    const r = doorViewport.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    waxSealBtn.style.transform = `translate(calc(-50% + ${nx * 10}px), calc(-50% + ${ny * 10}px)) rotateY(${nx * 18}deg) rotateX(${-ny * 16}deg)`;
  });
  doorViewport.addEventListener("pointerleave", () => {
    waxSealBtn.style.transform = "";
  });

  /* ---------------------------------------------------------
     SCROLL REVEAL, PARALLAX DEPTH & PROGRESS RING
  --------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
  );

  function observeReveals() {
    document.querySelectorAll(".reveal-up").forEach((el) => revealObserver.observe(el));
  }
  observeReveals();

  const RING_CIRC = 2 * Math.PI * 24;
  function updateScrollEffects() {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, scrollTop / maxScroll));
    scrollProgressCircle.style.strokeDashoffset = String(RING_CIRC * (1 - pct));

    // Hero 3D parallax depth
    if (scrollTop < window.innerHeight * 1.2) {
      heroBgLayer.style.transform = `translate3d(0, ${scrollTop * 0.28}px, 0)`;
      heroCoupleLayer.style.transform = `translate3d(-50%, ${scrollTop * 0.08}px, 0)`;
    }
  }
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Interactive 3D Tilt on Photo & Family Cards
  document.querySelectorAll(".tilt-3d").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${nx * 8}deg) rotateX(${-ny * 7}deg) translateZ(6px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  /* ---------------------------------------------------------
     AUTO-SCROLL CINEMATIC MODE
  --------------------------------------------------------- */
  const PLAY_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  const PAUSE_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;

  function setAutoScrollUI(active) {
    autoscrollPill.classList.toggle("active", active);
    autoscrollIcon.innerHTML = active ? PAUSE_SVG : PLAY_SVG;
  }

  function stopAutoScroll() {
    autoScrolling = false;
    if (autoScrollRAF) {
      cancelAnimationFrame(autoScrollRAF);
      autoScrollRAF = null;
    }
    setAutoScrollUI(false);
  }

  function startAutoScroll() {
    if (autoScrolling) return;
    autoScrolling = true;
    setAutoScrollUI(true);
    let last = performance.now();
    const speedPxPerSec = 52;

    function step(now) {
      if (!autoScrolling) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 2) {
        stopAutoScroll();
        return;
      }
      window.scrollBy(0, speedPxPerSec * dt);
      autoScrollRAF = requestAnimationFrame(step);
    }
    autoScrollRAF = requestAnimationFrame(step);
  }

  function toggleAutoScroll() {
    if (autoScrolling) stopAutoScroll();
    else startAutoScroll();
  }

  autoscrollBtn.addEventListener("click", toggleAutoScroll);
  autoscrollPill.addEventListener("click", toggleAutoScroll);
  setAutoScrollUI(false);

  // Stop auto-scroll gracefully if user manually interacts
  window.addEventListener("wheel", () => { if (autoScrolling) stopAutoScroll(); }, { passive: true });
  window.addEventListener("touchstart", () => { if (autoScrolling) stopAutoScroll(); }, { passive: true });

  /* ---------------------------------------------------------
     MUSIC CONTROLS & LOTUS QUICK-NAV POPOVER
  --------------------------------------------------------- */
  musicBtn.addEventListener("click", () => {
    if (!window.royalAudio) return;
    const playing = window.royalAudio.toggle();
    musicBtn.classList.toggle("playing", playing);
    const t = window.royalAudio.getCurrentTrack();
    showToast(playing ? `Playing: ${t.name}` : "Music paused");
  });

  navMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    lotusPopover.hidden = !lotusPopover.hidden;
  });

  document.addEventListener("click", (e) => {
    if (!lotusPopover.hidden && !lotusPopover.contains(e.target) && e.target !== navMenuBtn) {
      lotusPopover.hidden = true;
    }
  });

  lotusPopover.querySelectorAll(".pop-links a").forEach((a) => {
    a.addEventListener("click", () => {
      lotusPopover.hidden = true;
      stopAutoScroll();
    });
  });

  document.querySelectorAll(".track-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.track);
      document.querySelectorAll(".track-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const t = window.royalAudio.setTrack(idx);
      if (!window.royalAudio.isPlaying) {
        window.royalAudio.start();
        musicBtn.classList.add("playing");
      }
      showToast(`Now Playing: ${t.name}`);
    });
  });

  /* ---------------------------------------------------------
     LIVE MUHURTHAM COUNTDOWN (20 JAN 2027, 11:00 AM IST)
  --------------------------------------------------------- */
  const targetTime = new Date("2027-01-20T11:00:00+05:30").getTime();
  const elDays = document.getElementById("cd-days");
  const elHours = document.getElementById("cd-hours");
  const elMins = document.getElementById("cd-mins");
  const elSecs = document.getElementById("cd-secs");

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      elDays.textContent = "00";
      elHours.textContent = "00";
      elMins.textContent = "00";
      elSecs.textContent = "00";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    elDays.textContent = String(d).padStart(2, "0");
    elHours.textContent = String(h).padStart(2, "0");
    elMins.textContent = String(m).padStart(2, "0");
    elSecs.textContent = String(s).padStart(2, "0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------
     MAPS, COPY ADDRESS & SAVE THE DATE (.ICS)
  --------------------------------------------------------- */
  document.querySelectorAll("[data-map]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = encodeURIComponent(btn.dataset.map);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank", "noopener");
    });
  });

  document.getElementById("copy-venue-btn").addEventListener("click", async () => {
    const addr = "Mahalakshmi Sabhabhavana Hall, NH-66, Uchila, Kapu Taluk, Udupi District, Karnataka";
    try {
      await navigator.clipboard.writeText(addr);
      showToast("Venue address copied!");
    } catch (_) {
      showToast("Uchila, Udupi District, Karnataka");
    }
  });

  const eventsICS = {
    mehendi: {
      title: "Mehendi — Sanjith & Swathi",
      start: "20270118T133000Z",
      end: "20270118T170000Z",
      loc: "Varshini House, Tachchani, Talapady, Mangaluru",
      desc: "Henna, music and laughter — Ritesh & Swathi Wedding Celebration"
    },
    wedding: {
      title: "Wedding Muhurtham — Sanjith & Swathi",
      start: "20270120T053000Z",
      end: "20270120T090000Z",
      loc: "Mahalakshmi Sabhabhavana Hall, Uchila",
      desc: "Meena Lagnam Muhurtham · 11:00 AM IST"
    },
    reception: {
      title: "Wedding Reception — Ritesh & Swathi",
      start: "20270124T053000Z",
      end: "20270124T093000Z",
      loc: "Kotecha Hall, Uppinangady Road, Puttur",
      desc: "A celebration with family and friends"
    }
  };

  document.querySelectorAll("[data-ics]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ev = eventsICS[btn.dataset.ics];
      if (!ev) return;
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Ritesh & Swathi//Wedding Invite//EN",
        "BEGIN:VEVENT",
        `DTSTART:${ev.start}`,
        `DTEND:${ev.end}`,
        `SUMMARY:${ev.title}`,
        `LOCATION:${ev.loc}`,
        `DESCRIPTION:${ev.desc}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${btn.dataset.ics}-ritesh-swathi.ics`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Calendar invite saved!");
    });
  });

  /* ---------------------------------------------------------
     LIGHTBOX GALLERY
  --------------------------------------------------------- */
  document.querySelectorAll("[data-lightbox]").forEach((el) => {
    el.addEventListener("click", () => {
      lightboxImg.src = el.dataset.lightbox;
      lightboxCap.textContent = el.dataset.caption || "";
      lightbox.hidden = false;
    });
  });
  function closeLightbox() { lightbox.hidden = true; }
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------------------------------------------------------
     INTERACTIVE RSVP & BLESSINGS WALL (LOCALSTORAGE)
  --------------------------------------------------------- */
  const rsvpForm = document.getElementById("rsvp-form");
  const wishesWall = document.getElementById("wishes-wall");
  const STORAGE_KEY = "ritesh_swathi_wishes_v1";

  const defaultWishes = [
    {
      name: "Meera & Karthik",
      status: "Joyfully Attending",
      guests: "2",
      msg: "Heartiest congratulations! Wishing you both a lifetime of love and harmony."
    },
    {
      name: "Prakash Family",
      status: "Joyfully Attending",
      guests: "4",
      msg: "May Shree Mahalakshmi bless this beautiful union always."
    }
  ];

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return Array.isArray(saved) && saved.length ? saved : defaultWishes;
    } catch (_) {
      return defaultWishes;
    }
  }

  function renderWishes() {
    const list = loadWishes();
    wishesWall.innerHTML = "";
    list.slice(0, 6).forEach((w) => {
      const item = document.createElement("div");
      item.className = "wish-item";
      const head = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = w.name;
      const meta = document.createElement("span");
      meta.className = "wish-meta";
      meta.textContent = `· ${w.status}`;
      head.appendChild(strong);
      head.appendChild(meta);
      item.appendChild(head);
      if (w.msg) {
        const p = document.createElement("p");
        p.textContent = `“${w.msg}”`;
        item.appendChild(p);
      }
      wishesWall.appendChild(item);
    });
  }
  renderWishes();

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("guest-name").value.trim();
    const status = document.getElementById("guest-status").value;
    const guests = document.getElementById("guest-count").value;
    const msg = document.getElementById("guest-message").value.trim();
    if (!name) return;

    const list = loadWishes();
    list.unshift({ name, status, guests, msg });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (_) {}
    renderWishes();
    rsvpForm.reset();

    triggerGoldBurst(cw / 2, ch * 0.55, 75);
    if (window.royalAudio) window.royalAudio.playSparkleChime();
    showToast(`Thank you, ${name}! Blessings received.`);
  });
})();
