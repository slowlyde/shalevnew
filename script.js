document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const prefersReduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-reduced-motion");

  // Arena Sparks Canvas (Blue & White)
  const canvas = document.getElementById("arenaCanvas");
  const ctx = canvas?.getContext("2d");
  const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35, active: false };
  let sparks = [];

  const resizeCanvas = () => {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const initSparks = () => {
    const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    sparks = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6 - 0.2,
      r: Math.random() * 2.1 + 0.7,
      hue: Math.random() > 0.35 ? "77,163,255" : "255,255,255",
      a: Math.random() * 0.6 + 0.2
    }));
  };

  resizeCanvas();
  initSparks();
  window.addEventListener("resize", () => { resizeCanvas(); initSparks(); });

  const renderCanvas = () => {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!prefersReduced()) {
      for (const s of sparks) {
        if (pointer.active) {
          const dx = pointer.x - s.x;
          const dy = pointer.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            s.vx += (dx / dist) * 0.035;
            s.vy += (dy / dist) * 0.035;
          }
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy *= 0.985;
        if (s.x < 0) s.x = canvas.width;
        if (s.x > canvas.width) s.x = 0;
        if (s.y < 0) s.y = canvas.height;
        if (s.y > canvas.height) s.y = 0;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.hue},${s.a})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(renderCanvas);
  };
  requestAnimationFrame(renderCanvas);

  // Cursor Glow
  const cursorGlow = document.getElementById("cursorGlow");
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    if (cursorGlow && !prefersReduced()) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  }, { passive: true });

  // Scroll Progress
  const scrollProgress = document.getElementById("scrollProgress");
  const updateScroll = () => {
    if (!scrollProgress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Impact Ripple on buttons/links
  document.querySelectorAll(".ripple-btn").forEach((el) => {
    el.addEventListener("pointerdown", (e) => {
      if (prefersReduced()) return;
      const rect = el.getBoundingClientRect();
      const wave = document.createElement("span");
      wave.className = "ripple-wave";
      wave.style.left = `${e.clientX - rect.left}px`;
      wave.style.top = `${e.clientY - rect.top}px`;
      wave.style.width = wave.style.height = `${Math.max(rect.width, rect.height) * 0.55}px`;
      el.appendChild(wave);
      setTimeout(() => wave.remove(), 650);
    });
  });

  // Spotlight Cards
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (prefersReduced()) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    });
  });

  // 3D Tilt on Hero Image
  const heroTilt = document.getElementById("heroTilt");
  if (heroTilt) {
    heroTilt.addEventListener("pointermove", (e) => {
      if (prefersReduced()) return;
      const rect = heroTilt.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -9;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
      heroTilt.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    heroTilt.addEventListener("pointerleave", () => { heroTilt.style.transform = ""; });
  }

  // Decode Text on Hover
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/|-";
  document.querySelectorAll(".decode-text").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      if (prefersReduced() || el.dataset.decoding === "1") return;
      el.dataset.decoding = "1";
      const original = el.textContent || "";
      let frame = 0;
      const timer = setInterval(() => {
        el.textContent = original
          .split("")
          .map((ch, idx) => (ch === " " || idx < frame ? original[idx] : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join("");
        frame += 1.6;
        if (frame >= original.length) {
          clearInterval(timer);
          el.textContent = original;
          delete el.dataset.decoding;
        }
      }, 24);
    });
  });

  // Mobile Nav
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => { menuToggle.setAttribute("aria-expanded", "false"); mobileNav.hidden = true; })
    );
  }

  // Accessibility Panel
  const a11yToggle = document.getElementById("a11yToggle");
  const a11yPanel = document.getElementById("a11yPanel");
  const a11yClose = document.getElementById("a11yClose");
  const a11yStatus = document.getElementById("a11yStatus");
  const a11yContrast = document.getElementById("a11yContrast");
  const a11yDyslexia = document.getElementById("a11yDyslexia");
  const a11yLinks = document.getElementById("a11yLinks");
  const a11yMotion = document.getElementById("a11yMotion");
  const a11yReset = document.getElementById("a11yReset");

  const defaultA11y = { scale: 1, contrast: false, dyslexia: false, links: false, motion: false };
  let a11yState = { ...defaultA11y };
  try {
    const saved = JSON.parse(localStorage.getItem("shalev_a11y_v2") || "null");
    if (saved) a11yState = { ...defaultA11y, ...saved };
  } catch (_) {}

  const applyA11y = (msg = "") => {
    document.documentElement.style.setProperty("--font-scale", String(a11yState.scale));
    document.documentElement.classList.toggle("a11y-contrast", a11yState.contrast);
    document.documentElement.classList.toggle("a11y-dyslexia", a11yState.dyslexia);
    document.documentElement.classList.toggle("a11y-links", a11yState.links);
    document.documentElement.classList.toggle("a11y-reduced-motion", a11yState.motion);
    a11yContrast?.setAttribute("aria-pressed", String(a11yState.contrast));
    a11yDyslexia?.setAttribute("aria-pressed", String(a11yState.dyslexia));
    a11yLinks?.setAttribute("aria-pressed", String(a11yState.links));
    a11yMotion?.setAttribute("aria-pressed", String(a11yState.motion));
    try { localStorage.setItem("shalev_a11y_v2", JSON.stringify(a11yState)); } catch (_) {}
    if (a11yStatus && msg) a11yStatus.textContent = msg;
  };
  applyA11y();

  a11yToggle?.addEventListener("click", () => {
    if (!a11yPanel) return;
    const open = !a11yPanel.hidden;
    a11yPanel.hidden = open;
    a11yToggle.setAttribute("aria-expanded", String(!open));
    if (!open) a11yClose?.focus();
  });
  a11yClose?.addEventListener("click", () => {
    if (!a11yPanel || !a11yToggle) return;
    a11yPanel.hidden = true;
    a11yToggle.setAttribute("aria-expanded", "false");
    a11yToggle.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && a11yPanel && !a11yPanel.hidden) {
      a11yPanel.hidden = true;
      a11yToggle?.setAttribute("aria-expanded", "false");
      a11yToggle?.focus();
    }
  });

  document.querySelector("[data-a11y='font-up']")?.addEventListener("click", () => {
    a11yState.scale = Math.min(1.35, Number((a11yState.scale + 0.1).toFixed(2)));
    applyA11y(`גודל טקסט: ${Math.round(a11yState.scale * 100)}%`);
  });
  document.querySelector("[data-a11y='font-down']")?.addEventListener("click", () => {
    a11yState.scale = Math.max(0.85, Number((a11yState.scale - 0.1).toFixed(2)));
    applyA11y(`גודל טקסט: ${Math.round(a11yState.scale * 100)}%`);
  });
  a11yContrast?.addEventListener("click", () => { a11yState.contrast = !a11yState.contrast; applyA11y("ניגודיות גבוהה עודכנה"); });
  a11yDyslexia?.addEventListener("click", () => { a11yState.dyslexia = !a11yState.dyslexia; applyA11y("גופן קריא עודכן"); });
  a11yLinks?.addEventListener("click", () => { a11yState.links = !a11yState.links; applyA11y("הדגשת קישורים עודכנה"); });
  a11yMotion?.addEventListener("click", () => { a11yState.motion = !a11yState.motion; applyA11y("עצירת אפקטים עודכנה"); });
  a11yReset?.addEventListener("click", () => { a11yState = { ...defaultA11y }; applyA11y("הגדרות הנגישות אופסו"); });

  // Active Nav & Reveal
  const navLinks = Array.from(document.querySelectorAll(".main-nav a"));
  const sections = navLinks.map((a) => document.getElementById((a.getAttribute("href") || "").slice(1))).filter(Boolean);
  const updateActiveNav = () => {
    const pos = window.scrollY + 130;
    let current = sections[0]?.id || "";
    sections.forEach((sec) => { if (sec.offsetTop <= pos) current = sec.id; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced()) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); } });
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Hero Image Fallback & Aspect Fit
  const heroImg = document.querySelector("[data-fallback-hide='true']");
  const heroPlaceholder = heroImg?.parentElement?.querySelector(".media-placeholder");
  if (heroImg && heroPlaceholder) {
    const syncAspect = () => {
      if (!heroImg.naturalWidth || !heroImg.naturalHeight) return;
      const ratio = heroImg.naturalWidth / heroImg.naturalHeight;
      heroImg.classList.toggle("hero-img--contain", ratio < 0.9);
    };
    const showPlaceholder = () => { heroImg.style.display = "none"; heroPlaceholder.style.display = "flex"; };
    const showMedia = () => { syncAspect(); heroPlaceholder.style.display = "none"; heroImg.style.display = "block"; };
    if (heroImg.complete && heroImg.naturalWidth > 0) showMedia(); else showPlaceholder();
    heroImg.addEventListener("load", showMedia);
    heroImg.addEventListener("error", showPlaceholder);
  }

  // Translations
  const translations = {
    en: {
      skip_link: "Skip to main content", skip_tips: "Skip to tips & glove check",
      nav_home: "Home", nav_tips: "Tips & Gloves", nav_about: "About", nav_contact: "Channels",
      a11y_short: "A11y", a11y_title: "Accessibility Tools",
      a11y_font_up: "Increase text (+)", a11y_font_down: "Decrease text (-)",
      a11y_contrast: "High contrast", a11y_font: "Readable font",
      a11y_links: "Underline links", a11y_motion: "Stop effects", a11y_reset: "Reset settings",
      hero_badge: "Ashkelon • Bag Work • Social", hero_subname: "SHALEV ARZUAN • MUAY THAI ARENA",
      hero_lead: "Sharp fundamentals, structured bag work, and short clips — no clutter.",
      cta_instagram: "Instagram", cta_tiktok: "TikTok",
      hero_slot_title: "Heavy Bag Photo", hero_slot_desc: "Place an image at assets/hero.jpg to display it here.",
      hero_caption_left: "Shalev Arzuan", hero_caption_right: "Ashkelon",
      tips_eyebrow: "01 / TIPS & GLOVE CHECK", tips_title: "Bag Tips & Glove Check",
      tip1_title: "Wraps & Gloves First", tip1_desc: "Never hit a heavy bag bare-knuckled. Good wraps stabilize wrists and knuckles.",
      tip2_title: "Front Two Knuckles", tip2_desc: "On straight punches, land cleanly with the first two knuckles on a tight fist.",
      tip3_title: "60% Power & Breathing", tip3_desc: "Steady pace, short exhales on punches, and hands up for accuracy and stamina.",
      tip4_title: "Proper Range", tip4_desc: "Stand where your arm nearly extends without leaning forward.",
      checker_eyebrow: "GLOVE CHECK", checker_title: "Glove Size Estimate (oz) by Age, Weight & Height",
      checker_desc: "General bag estimate — always test fit with hand wraps.",
      label_age: "Age (yrs)", label_weight: "Weight (kg)", label_height: "Height (cm)",
      btn_check_glove: "Check Recommended Glove Size",
      result_idle: "Result will appear here after entering age, weight, and height.",
      about_eyebrow: "02 / ABOUT", about_title: "About Shalev Arzuan",
      about_p1: "Shalev Arzuan, 22, from Ashkelon, is a boxing and Muay Thai content creator. This site is for beginners only to learn initial strike techniques, based on practical bag work, short clips, and basic gear estimates.",
      about_p2: "Included here: stance, straight punches, weight transfer, range, wrist protection, and glove size estimates (oz) by age, weight, and height.",
      about_p3: "Not included: 1-on-1 coaching, in-person classes, advanced sparring, or medical advice.",
      contact_eyebrow: "03 / CHANNELS", contact_title: "Follow the Clips",
      location_label: "Location:", location_value: "Ashkelon, Israel",
      footer_sub: "Ashkelon", footer_rights: "All rights reserved."
    }
  };

  const heDefaults = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => { const k = el.getAttribute("data-i18n"); if (k) heDefaults[k] = el.textContent || ""; });

  let currentLang = "he";
  const langToggle = document.getElementById("langToggle");
  const langCode = document.getElementById("langCode");
  langToggle?.addEventListener("click", () => {
    currentLang = currentLang === "he" ? "en" : "he";
    const isEn = currentLang === "en";
    document.documentElement.lang = isEn ? "en" : "he";
    document.documentElement.dir = isEn ? "ltr" : "rtl";
    if (langCode) langCode.textContent = isEn ? "HE" : "EN";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (k) el.textContent = isEn ? translations.en[k] || heDefaults[k] : heDefaults[k];
    });
  });

  // Glove Checker
  const gloveForm = document.getElementById("gloveForm");
  const gloveResult = document.getElementById("gloveResult");

  const getGloveRecommendation = (age, weightKg, heightCm) => {
    const effectiveWeight = weightKg + (heightCm - 165) * 0.18;
    if (age < 12 || weightKg < 38) return { oz: "8 oz – 10 oz", noteHe: "מתאים לצעירים או משקל קל — חשוב סגירה יציבה על פרק כף היד.", noteEn: "For younger or lighter frames — ensure firm wrist support." };
    if (effectiveWeight < 55) return { oz: "10 oz – 12 oz", noteHe: "מתאים למשקל קל-בינוני; מומלץ למדוד עם תחבושות.", noteEn: "Fits lighter-medium weights; test fit with wraps." };
    if (effectiveWeight < 78) return { oz: "12 oz – 14 oz", noteHe: "טווח מצוין לשק: 12oz למהירות, 14oz ליותר ריפוד.", noteEn: "Great bag range: 12oz for speed, 14oz for extra padding." };
    return { oz: "14 oz – 16 oz", noteHe: "מומלץ לשמירה טובה יותר על פרק כף היד והמפרקים על השק.", noteEn: "Recommended for extra wrist and knuckle protection on a bag." };
  };

  gloveForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!gloveResult) return;
    const age = Number(document.getElementById("userAge")?.value);
    const weight = Number(document.getElementById("userWeight")?.value);
    const height = Number(document.getElementById("userHeight")?.value);
    const valid = Number.isFinite(age) && age >= 6 && age <= 90 && Number.isFinite(weight) && weight >= 20 && weight <= 180 && Number.isFinite(height) && height >= 100 && height <= 230;
    gloveResult.textContent = "";
    if (!valid) {
      const err = document.createElement("p");
      err.className = "result-error";
      err.textContent = currentLang === "en" ? "Enter valid values: age (6–90), weight (20–180 kg), height (100–230 cm)." : "נא להזין נתונים תקינים: גיל (6–90), משקל (20–180 ק״ג), גובה (100–230 ס״מ).";
      gloveResult.appendChild(err);
      return;
    }
    const { oz, noteHe, noteEn } = getGloveRecommendation(age, weight, height);
    const badge = document.createElement("span");
    badge.className = "result-badge";
    badge.textContent = currentLang === "en" ? `Age ${age} • ${weight} kg • ${height} cm` : `גיל ${age} • ${weight} ק״ג • ${height} ס״מ`;
    const ozEl = document.createElement("p");
    ozEl.className = "result-oz ltr";
    ozEl.textContent = currentLang === "en" ? `Suggested Bag Glove: ${oz}` : `המלצה משוערת לשק: ${oz}`;
    const noteEl = document.createElement("p");
    noteEl.className = "result-note";
    noteEl.textContent = currentLang === "en" ? noteEn : noteHe;
    gloveResult.append(badge, ozEl, noteEl);
  });
});