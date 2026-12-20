document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Scroll Progress Bar
  const scrollProgress = document.getElementById("scrollProgress");
  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Spotlight effect on cards
  const prefersReduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-reduced-motion");

  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (prefersReduced()) return;
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", `${x.toFixed(1)}%`);
      card.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  });

  // Subtle 3D tilt on Hero photo
  const heroTilt = document.getElementById("heroTilt");
  if (heroTilt) {
    heroTilt.addEventListener("pointermove", (e) => {
      if (prefersReduced()) return;
      const rect = heroTilt.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      heroTilt.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    heroTilt.addEventListener("pointerleave", () => {
      heroTilt.style.transform = "";
    });
  }

  // Mobile Menu
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const closeMobileNav = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMobileNav));
  }

  // Accessibility Panel + persistence
  const a11yToggle = document.getElementById("a11yToggle");
  const a11yPanel = document.getElementById("a11yPanel");
  const a11yClose = document.getElementById("a11yClose");
  const a11yStatus = document.getElementById("a11yStatus");
  const a11yContrast = document.getElementById("a11yContrast");
  const a11yDyslexia = document.getElementById("a11yDyslexia");
  const a11yLinks = document.getElementById("a11yLinks");
  const a11yMotion = document.getElementById("a11yMotion");
  const a11yReset = document.getElementById("a11yReset");

  const defaultA11y = {
    scale: 1,
    contrast: false,
    dyslexia: false,
    links: false,
    motion: false
  };

  let a11yState = { ...defaultA11y };
  try {
    const saved = JSON.parse(localStorage.getItem("shalev_a11y") || "null");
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

    try {
      localStorage.setItem("shalev_a11y", JSON.stringify(a11yState));
    } catch (_) {}

    if (a11yStatus && msg) a11yStatus.textContent = msg;
  };

  applyA11y();

  a11yToggle?.addEventListener("click", () => {
    if (!a11yPanel) return;
    const isOpen = !a11yPanel.hidden;
    a11yPanel.hidden = isOpen;
    a11yToggle.setAttribute("aria-expanded", String(!isOpen));
    if (!isOpen) a11yClose?.focus();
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

  document.querySelectorAll("[data-a11y='font-up']").forEach((btn) =>
    btn.addEventListener("click", () => {
      a11yState.scale = Math.min(1.35, Number((a11yState.scale + 0.1).toFixed(2)));
      applyA11y(`גודל טקסט: ${Math.round(a11yState.scale * 100)}%`);
    })
  );

  document.querySelectorAll("[data-a11y='font-down']").forEach((btn) =>
    btn.addEventListener("click", () => {
      a11yState.scale = Math.max(0.85, Number((a11yState.scale - 0.1).toFixed(2)));
      applyA11y(`גודל טקסט: ${Math.round(a11yState.scale * 100)}%`);
    })
  );

  a11yContrast?.addEventListener("click", () => {
    a11yState.contrast = !a11yState.contrast;
    applyA11y("ניגודיות גבוהה עודכנה");
  });

  a11yDyslexia?.addEventListener("click", () => {
    a11yState.dyslexia = !a11yState.dyslexia;
    applyA11y("גופן קריא עודכן");
  });

  a11yLinks?.addEventListener("click", () => {
    a11yState.links = !a11yState.links;
    applyA11y("הדגשת קישורים עודכנה");
  });

  a11yMotion?.addEventListener("click", () => {
    a11yState.motion = !a11yState.motion;
    applyA11y("מצב הפחתת תנועה עודכן");
  });

  a11yReset?.addEventListener("click", () => {
    a11yState = { ...defaultA11y };
    applyA11y("הגדרות הנגישות אופסו");
  });

  // Active Nav on Scroll
  const navLinks = Array.from(document.querySelectorAll(".main-nav a"));
  const sections = navLinks
    .map((a) => document.getElementById((a.getAttribute("href") || "").slice(1)))
    .filter(Boolean);

  const updateActiveNav = () => {
    const pos = window.scrollY + 130;
    let current = sections[0]?.id || "";
    sections.forEach((sec) => {
      if (sec.offsetTop <= pos) current = sec.id;
    });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // Reveal on Scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced()) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Hero Image Fallback
  const heroImg = document.querySelector("[data-fallback-hide='true']");
  const heroPlaceholder = heroImg?.parentElement?.querySelector(".media-placeholder");
  if (heroImg && heroPlaceholder) {
    const showPlaceholder = () => {
      heroImg.style.display = "none";
      heroPlaceholder.style.display = "flex";
    };
    const showMedia = () => {
      heroPlaceholder.style.display = "none";
      heroImg.style.display = "block";
    };
    if (heroImg.complete && heroImg.naturalWidth > 0) showMedia();
    else showPlaceholder();
    heroImg.addEventListener("load", showMedia);
    heroImg.addEventListener("error", showPlaceholder);
  }

  // Translations (without room references)
  const translations = {
    en: {
      skip_link: "Skip to main content",
      skip_tips: "Skip to tips & glove check",
      nav_home: "Home",
      nav_tips: "Tips & Gloves",
      nav_about: "About",
      nav_contact: "Channels",
      a11y_short: "A11y",
      a11y_title: "Accessibility Tools",
      a11y_font_up: "Increase text (+)",
      a11y_font_down: "Decrease text (-)",
      a11y_contrast: "High contrast",
      a11y_font: "Readable font",
      a11y_links: "Underline links",
      a11y_motion: "Stop motion",
      a11y_reset: "Reset settings",
      hero_badge: "Ashkelon • Bag Work • Social",
      hero_subname: "Shalev Arzuan • MUAY THAI",
      hero_lead: "Clean fundamentals, structured bag work, and short clips — no clutter.",
      cta_instagram: "Instagram",
      cta_tiktok: "TikTok",
      hero_slot_title: "Heavy Bag Photo",
      hero_slot_desc: "Place an image at assets/hero.jpg to display it here.",
      hero_caption_left: "Shalev Arzuan",
      hero_caption_right: "Ashkelon",
      tips_eyebrow: "01 / TIPS & GLOVE CHECK",
      tips_title: "Bag Tips & Glove Check",
      tip1_title: "Wraps & Gloves First",
      tip1_desc: "Never hit a heavy bag bare-knuckled. Good wraps stabilize wrists and knuckles.",
      tip2_title: "Front Two Knuckles",
      tip2_desc: "On straight punches, land cleanly with the first two knuckles on a tight fist.",
      tip3_title: "60% Power & Breathing",
      tip3_desc: "Steady pace, short exhales on punches, and hands up for accuracy and stamina.",
      tip4_title: "Proper Range",
      tip4_desc: "Stand where your arm nearly extends without leaning forward.",
      checker_eyebrow: "GLOVE CHECK",
      checker_title: "Glove Size Estimate (oz) by Age, Weight & Height",
      checker_desc: "General bag estimate — always test fit with hand wraps.",
      label_age: "Age (yrs)",
      label_weight: "Weight (kg)",
      label_height: "Height (cm)",
      btn_check_glove: "Check Recommended Glove Size",
      result_idle: "Result will appear here after entering age, weight, and height.",
      about_eyebrow: "02 / ABOUT",
      about_title: "Shalev Arzuan — Muay Thai",
      about_p1: "I'm Shalev Arzuan from Ashkelon, sharing training clips, Muay Thai basics, and practical bag tips.",
      about_p2: "Plan: fundamentals, fixing common mistakes, and daily consistency.",
      contact_eyebrow: "03 / CHANNELS",
      contact_title: "Follow the Clips",
      location_label: "Location:",
      location_value: "Ashkelon, Israel",
      footer_sub: "Ashkelon",
      footer_rights: "All rights reserved."
    }
  };

  const heDefaults = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) heDefaults[key] = el.textContent || "";
  });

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
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      el.textContent = isEn ? translations.en[key] || heDefaults[key] : heDefaults[key];
    });
  });

  // Glove Checker
  const gloveForm = document.getElementById("gloveForm");
  const gloveResult = document.getElementById("gloveResult");

  const getGloveRecommendation = (age, weightKg, heightCm) => {
    const effectiveWeight = weightKg + (heightCm - 165) * 0.18;
    let oz = "12 oz";
    let noteHe = "מידה נוחה לעבודת שק ולבניית טכניקה.";
    let noteEn = "Comfortable bag size for building clean technique.";

    if (age < 12 || weightKg < 38) {
      oz = "8 oz – 10 oz";
      noteHe = "מתאים לצעירים או משקל קל — חשוב סגירה יציבה על פרק כף היד.";
      noteEn = "For younger or lighter frames — ensure firm wrist support.";
    } else if (effectiveWeight < 55) {
      oz = "10 oz – 12 oz";
      noteHe = "מתאים למשקל קל-בינוני; מומלץ למדוד עם תחבושות.";
      noteEn = "Fits lighter-medium weights; test fit with wraps.";
    } else if (effectiveWeight < 78) {
      oz = "12 oz – 14 oz";
      noteHe = "טווח מצוין לשק: 12oz למהירות, 14oz ליותר ריפוד.";
      noteEn = "Great bag range: 12oz for speed, 14oz for extra padding.";
    } else {
      oz = "14 oz – 16 oz";
      noteHe = "מומלץ לשמירה טובה יותר על פרק כף היד והמפרקים על השק.";
      noteEn = "Recommended for extra wrist and knuckle protection on a bag.";
    }

    return { oz, noteHe, noteEn };
  };

  gloveForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!gloveResult) return;

    const age = Number(document.getElementById("userAge")?.value);
    const weight = Number(document.getElementById("userWeight")?.value);
    const height = Number(document.getElementById("userHeight")?.value);

    const valid =
      Number.isFinite(age) && age >= 6 && age <= 90 &&
      Number.isFinite(weight) && weight >= 20 && weight <= 180 &&
      Number.isFinite(height) && height >= 100 && height <= 230;

    gloveResult.textContent = "";

    if (!valid) {
      const err = document.createElement("p");
      err.className = "result-error";
      err.textContent =
        currentLang === "en"
          ? "Enter valid values: age (6–90), weight (20–180 kg), height (100–230 cm)."
          : "נא להזין נתונים תקינים: גיל (6–90), משקל (20–180 ק״ג), גובה (100–230 ס״מ).";
      gloveResult.appendChild(err);
      return;
    }

    const { oz, noteHe, noteEn } = getGloveRecommendation(age, weight, height);
    const badge = document.createElement("span");
    badge.className = "result-badge";
    badge.textContent =
      currentLang === "en" ? `Age ${age} • ${weight} kg • ${height} cm` : `גיל ${age} • ${weight} ק״ג • ${height} ס״מ`;

    const ozEl = document.createElement("p");
    ozEl.className = "result-oz ltr";
    ozEl.textContent = currentLang === "en" ? `Suggested Bag Glove: ${oz}` : `המלצה משוערת לשק: ${oz}`;

    const noteEl = document.createElement("p");
    noteEl.className = "result-note";
    noteEl.textContent = currentLang === "en" ? noteEn : noteHe;

    gloveResult.append(badge, ozEl, noteEl);
  });
});