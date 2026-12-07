// Conditional Popover API polyfill for older browsers
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WHATSAPP_NUMBER = "966557996331";

/* ===========================
   Responsive Navbar Measurement
   =========================== */
const navbar = document.getElementById("navbar");
const navContainer = navbar?.querySelector(".nav-container");
const navMenu = document.getElementById("nav-menu");
const allMenuLinks = Array.from(document.querySelectorAll("#nav-menu a"));
const navLinks = Array.from(document.querySelectorAll("#nav-menu a[href^='#']"));

let lastMeasuredWidth = 0;

function updateNavbarLayout() {
  if (!navbar || !navContainer || !navMenu) return;

  const wasOpen = navMenu.matches(":popover-open");
  navbar.classList.add("is-measuring");
  navbar.classList.add("is-wide");
  navMenu.removeAttribute("popover");

  const fitsInline = navContainer.scrollWidth <= navContainer.clientWidth + 1;

  if (fitsInline) {
    navbar.classList.add("is-wide");
    navMenu.removeAttribute("popover");
  } else {
    navbar.classList.remove("is-wide");
    navMenu.setAttribute("popover", "auto");
    if (wasOpen && typeof navMenu.showPopover === "function") {
      try {
        navMenu.showPopover();
      } catch {
        // Ignore if popover is already open
      }
    }
  }

  requestAnimationFrame(() => {
    navbar.classList.remove("is-measuring");
  });
}

if (navbar && navContainer && navMenu) {
  updateNavbarLayout();

  if (typeof ResizeObserver !== "undefined") {
    let navTimerId = 0;
    const ro = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width ?? window.innerWidth;
      const isWide = navbar.classList.contains("is-wide");
      if (isWide || width > lastMeasuredWidth + 2 || Math.abs(width - lastMeasuredWidth) > 12) {
        lastMeasuredWidth = width;
        clearTimeout(navTimerId);
        navTimerId = setTimeout(updateNavbarLayout, 0);
      }
    });
    ro.observe(document.documentElement);
  } else {
    window.addEventListener("resize", updateNavbarLayout);
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(updateNavbarLayout).catch(() => {});
  }

  allMenuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (!navbar.classList.contains("is-wide") && navMenu.matches(":popover-open")) {
        navMenu.hidePopover?.();
      }
    });
  });
}

/* ===========================
   Navbar Scroll State & Scrollspy
   =========================== */
const sections = Array.from(document.querySelectorAll("main section[id]"));

function handleScroll() {
  if (navbar) {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  }

  if (sections.length === 0 || navLinks.length === 0) return;

  const scrollPos = window.scrollY + 130;
  let currentId = sections[0]?.id ?? "hero";

  for (const section of sections) {
    if (section.offsetTop <= scrollPos) {
      currentId = section.id;
    }
  }

  navLinks.forEach((link) => {
    const hrefId = link.getAttribute("href")?.slice(1);
    const matches = hrefId === currentId || (currentId === "packages" && hrefId === "about");
    if (matches) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

/* ===========================
   Hero Background Slider & Particles
   =========================== */
const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
let activeSlide = 0;

if (heroSlides.length > 1 && !prefersReducedMotion) {
  setInterval(() => {
    heroSlides[activeSlide].classList.remove("is-active");
    activeSlide = (activeSlide + 1) % heroSlides.length;
    heroSlides[activeSlide].classList.add("is-active");
  }, 6000);
}

const particlesContainer = document.querySelector(".hero-particles");
if (particlesContainer && !prefersReducedMotion) {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 16; i += 1) {
    const dot = document.createElement("span");
    dot.className = "hero-particle";
    const size = 3 + (i % 4) * 1.5;
    dot.style.inlineSize = `${size}px`;
    dot.style.blockSize = `${size}px`;
    dot.style.insetInlineStart = `${(i * 6.3 + 4) % 94}%`;
    dot.style.insetBlockEnd = `${(i * 7) % 25}%`;
    dot.style.setProperty("--duration", `${10 + (i % 5) * 2.5}s`);
    dot.style.animationDelay = `${-(i * 0.9)}s`;
    fragment.appendChild(dot);
  }
  particlesContainer.appendChild(fragment);
}

/* ===========================
   Animated Stats Counter
   =========================== */
const statNumbers = Array.from(document.querySelectorAll(".stat-number[data-count]"));
let statsAnimated = false;

function runStatsCounter() {
  if (statsAnimated) return;
  statsAnimated = true;

  statNumbers.forEach((el) => {
    const target = Number(el.dataset.count || 0);
    if (!target || prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  });
}

const heroStats = document.querySelector(".hero-stats");
if (heroStats && "IntersectionObserver" in window) {
  const statsObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        runStatsCounter();
        statsObserver.disconnect();
      }
    },
    { threshold: 0.25 }
  );
  statsObserver.observe(heroStats);
} else {
  runStatsCounter();
}

/* ===========================
   Progressive Scroll Reveal
   =========================== */
const revealElements = Array.from(document.querySelectorAll(".reveal"));

if (revealElements.length > 0 && !prefersReducedMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-reveal-enabled");

  const revealImmediately = () => {
    const vh = window.innerHeight || 900;
    revealElements.forEach((el, index) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.95) {
        el.classList.add("revealed");
      } else {
        el.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
      }
    });
  };

  revealImmediately();

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
  );

  revealElements.forEach((el) => {
    if (!el.classList.contains("revealed")) {
      revealObserver.observe(el);
    }
  });

  // Safety fallback so no section remains hidden on slow scroll
  setTimeout(() => {
    revealElements.forEach((el) => el.classList.add("revealed"));
  }, 1800);
}

/* ===========================
   Native <dialog> Lightbox
   =========================== */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxDesc = document.getElementById("lightbox-desc");
const lightboxCounter = document.getElementById("lightbox-counter");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
const filterButtons = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));

let currentGalleryIndex = 0;

function getVisibleGalleryItems() {
  return galleryItems.filter((item) => !item.hidden);
}

function renderLightboxItem(index) {
  const visibleItems = getVisibleGalleryItems();
  const item = visibleItems[index];
  if (!item || !lightboxImg || !lightboxTitle || !lightboxDesc || !lightboxCounter) return;

  currentGalleryIndex = index;
  lightboxImg.src = item.dataset.src || "";
  lightboxImg.alt = item.dataset.title || "";
  lightboxTitle.textContent = item.dataset.title || "";
  lightboxDesc.textContent = item.dataset.desc || "";
  lightboxCounter.textContent = `${index + 1} / ${visibleItems.length}`;
}

function showLightbox(item) {
  if (!lightbox) return;
  const visibleItems = getVisibleGalleryItems();
  const index = Math.max(0, visibleItems.indexOf(item));
  renderLightboxItem(index);
  if (typeof lightbox.showModal === "function") {
    lightbox.showModal();
  } else {
    lightbox.setAttribute("open", "");
  }
}

function stepLightbox(delta) {
  const visibleItems = getVisibleGalleryItems();
  if (visibleItems.length === 0) return;
  const nextIndex = (currentGalleryIndex + delta + visibleItems.length) % visibleItems.length;
  renderLightboxItem(nextIndex);
}

galleryItems.forEach((item) => {
  item.addEventListener("click", () => showLightbox(item));
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selected = btn.dataset.filter || "all";

    filterButtons.forEach((other) => {
      other.setAttribute("aria-pressed", other === btn ? "true" : "false");
    });

    galleryItems.forEach((item) => {
      const category = item.dataset.category || "";
      const match = selected === "all" || category === selected;
      item.hidden = !match;
      if (match) {
        item.classList.add("revealed");
      }
    });
  });
});

lightboxClose?.addEventListener("click", () => lightbox?.close());
lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
lightboxNext?.addEventListener("click", () => stepLightbox(1));

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

lightbox?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    stepLightbox(1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    stepLightbox(-1);
  }
});

/* ===========================
   Accessible WhatsApp Form
   =========================== */
const contactForm = document.getElementById("contact-form");
const clientNameInput = document.getElementById("client-name");
const clientPhoneInput = document.getElementById("client-phone");
const serviceSelect = document.getElementById("service-type");
const citySelect = document.getElementById("city-name");
const executionSelect = document.getElementById("execution-type");
const detailsInput = document.getElementById("project-details");

const nameError = document.getElementById("name-error");
const phoneError = document.getElementById("phone-error");
const serviceError = document.getElementById("service-error");
const formStatus = document.getElementById("form-status");

function setFieldError(input, errorEl, message) {
  if (!input || !errorEl) return;
  if (message) {
    input.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
  } else {
    input.removeAttribute("aria-invalid");
    errorEl.textContent = "";
  }
}

function normalizePhone(raw) {
  return raw.replace(/[\s\-()+]/g, "");
}

function isValidSaudiPhone(raw) {
  const digits = normalizePhone(raw);
  return /^(05\d{8}|5\d{8}|9665\d{8}|009665\d{8})$/.test(digits);
}

if (contactForm) {
  [clientNameInput, clientPhoneInput, serviceSelect].forEach((field) => {
    field?.addEventListener("input", () => {
      if (field === clientNameInput) setFieldError(clientNameInput, nameError, "");
      if (field === clientPhoneInput) setFieldError(clientPhoneInput, phoneError, "");
      if (field === serviceSelect) setFieldError(serviceSelect, serviceError, "");
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = clientNameInput?.value.trim() || "";
    const phone = clientPhoneInput?.value.trim() || "";
    const service = serviceSelect?.value.trim() || "";
    const city = citySelect?.value.trim() || "القصيم";
    const execution = executionSelect?.value.trim() || "توريد وتركيب متكامل";
    const details = detailsInput?.value.trim() || "";

    let valid = true;

    if (name.length < 2) {
      setFieldError(clientNameInput, nameError, "يرجى إدخال الاسم الكريم.");
      valid = false;
    } else {
      setFieldError(clientNameInput, nameError, "");
    }

    if (!isValidSaudiPhone(phone)) {
      setFieldError(clientPhoneInput, phoneError, "يرجى إدخال رقم جوال صحيح (مثال: 05XXXXXXXX).");
      valid = false;
    } else {
      setFieldError(clientPhoneInput, phoneError, "");
    }

    if (!service) {
      setFieldError(serviceSelect, serviceError, "يرجى اختيار الخدمة المطلوبة.");
      valid = false;
    } else {
      setFieldError(serviceSelect, serviceError, "");
    }

    if (!valid) {
      const firstInvalid = contactForm.querySelector("[aria-invalid='true']");
      firstInvalid?.focus();
      if (formStatus) formStatus.textContent = "";
      return;
    }

    const lines = [
      "السلام عليكم ورحمة الله وبركاته",
      "طلب معاينة وتسعيرة من الموقع:",
      `الاسم: ${name}`,
      `الجوال: ${phone}`,
      `الخدمة المطلوبة: ${service}`,
      `المدينة: ${city} - القصيم`,
      `نظام التنفيذ: ${execution}`,
    ];

    if (details) {
      lines.push(`التفاصيل: ${details}`);
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    if (formStatus) {
      formStatus.textContent = "تم تجهيز الطلب بنجاح، جاري فتح محادثة واتساب...";
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}
