(() => {
  const WA = "6285936107075";
  let lang = "en";

  // Scroll progress JS fallback
  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Snappy athletic GSAP motion
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    const tl = window.gsap.timeline({ defaults: { ease: "expo.out" } });
    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "words", mask: "words" });
      splits.push(sp);
      tl.from(sp.words, { yPercent: 110, duration: 0.75, stagger: 0.045, clearProps: "transform" }, 0.05);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.75, clearProps: "transform" }, 0.05);
    }
    tl.from(".mono-tag", { y: 12, opacity: 0, duration: 0.45, clearProps: "transform,opacity" }, 0)
      .from(".hero-lead", { y: 16, opacity: 0, duration: 0.55, clearProps: "transform,opacity" }, 0.25)
      .from(".hero-ctas > *", { y: 14, opacity: 0, duration: 0.42, stagger: 0.08, clearProps: "transform,opacity" }, 0.35)
      .from(".hero-shot img", { clipPath: "inset(0 0 100% 0)", duration: 0.85, clearProps: "clipPath" }, 0.12)
      .from(".stat-cell", { y: 14, opacity: 0, duration: 0.42, stagger: 0.06, clearProps: "transform,opacity" }, 0.45);

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.72, ease: "expo.out", clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".eq-card", {
      y: 22, opacity: 0, duration: 0.55, stagger: 0.08, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".eq-grid", start: "top 84%", once: true }
    });

    window.gsap.from(".g-item", {
      y: 24, opacity: 0, duration: 0.58, stagger: 0.08, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".gym-gallery", start: "top 84%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  // Mobile nav
  const navBtn = document.getElementById("navBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  navBtn?.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    navBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
  });
  mobileMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    navBtn?.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  }));

  // Interactive Day / Weekly / Monthly Pass Selector
  const passCards = document.querySelectorAll(".pass-card");
  const rPass = document.getElementById("rPass");
  const selectPass = (idx) => {
    passCards.forEach((card) => {
      const active = Number(card.dataset.passIdx) === idx;
      card.classList.toggle("is-selected", active);
      const btn = card.querySelector(".pass-btn");
      if (btn) {
        btn.classList.toggle("btn-lime", active);
        btn.classList.toggle("btn-dark", !active);
      }
    });
    if (rPass && rPass.options[idx]) {
      rPass.selectedIndex = idx;
    }
  };
  passCards.forEach((card) => {
    const idx = Number(card.dataset.passIdx);
    card.addEventListener("click", () => selectPass(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectPass(idx); }
    });
  });

  // Default date to today
  const rDate = document.getElementById("rDate");
  if (rDate) {
    rDate.value = new Date().toISOString().split("T")[0];
  }

  const dict = window.SITE_I18N || {};

  // WhatsApp Booking Form
  document.getElementById("restuForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const pass = rPass?.options[rPass.selectedIndex]?.text || rPass?.value || "Day Pass";
    const date = rDate?.value || "";
    const time = document.getElementById("rTime")?.value.trim();
    const name = document.getElementById("rName")?.value.trim();
    const notes = document.getElementById("rNotes")?.value.trim();
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(name, pass, date, time, notes) : [
      "Hi Restu Gym Ubud,",
      name ? `My name is ${name}. I'd like to ask about:` : "I'd like to ask about:",
      `Option: ${pass}`,
      date ? `Start date: ${date}` : null,
      time ? `Preferred time: ${time}` : null,
      notes ? `Notes: ${notes}` : null,
      "Is this available? Thanks!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  // 10-Language Switcher with SplitText revert & RTL
  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}
})();
