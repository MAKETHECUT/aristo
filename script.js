document.addEventListener("DOMContentLoaded", function () {
    if (typeof Weglot !== "undefined") {
        let currentLang = Weglot.getCurrentLang();

        // Store the initial language if not already set
        if (!sessionStorage.getItem("currentLang")) {
            sessionStorage.setItem("currentLang", currentLang);
        }

        Weglot.on("languageChanged", function (newLang) {
            if (newLang !== sessionStorage.getItem("currentLang")) {
                sessionStorage.setItem("currentLang", newLang);

                // Trigger a full page reload to apply the language change
                window.location.href = window.location.href.split("?")[0]; // Remove query parameters for a clean reload
            }
        });
    }
});


/* ==============================================
  Fail-Safe Language Pre-Load with SplitType Integration
============================================== */

const PREFERRED_LANGUAGE_KEY = "preferredLanguage";

// Show a blocking overlay to prevent rendering until language is applied
const loadingOverlay = document.createElement("div");
loadingOverlay.style.position = "fixed";
loadingOverlay.style.top = 0;
loadingOverlay.style.left = 0;
loadingOverlay.style.width = "100vw";
loadingOverlay.style.height = "100dvh";
loadingOverlay.style.backgroundColor = "#111111";
loadingOverlay.style.zIndex = 9999999999999999;
document.body.appendChild(loadingOverlay);

// Initialize Weglot
Weglot.initialize({
    api_key: "wg_6ab99236a7639c25a5bcb5ab4e736da65",
    cache: true,
    detection: false, // Disable auto-detection to ensure stored language is enforced
});

// Enforce language settings before showing the page
document.addEventListener("DOMContentLoaded", () => {
    if (typeof Weglot === "undefined") return;

    const storedLanguage = localStorage.getItem(PREFERRED_LANGUAGE_KEY) || "en";

    const enforceLanguage = () => {
        const currentLang = Weglot.getCurrentLang();

        // Force language switch if needed
        if (currentLang !== storedLanguage) {
            Weglot.switchTo(storedLanguage);

            // Wait for the language to fully switch before proceeding
            setTimeout(() => {
                window.location.reload(); // Reload to ensure language is fully applied
            }, 100);
        } else {
            // Apply language settings and initialize content
            updateLanguageSettings(storedLanguage);

            // Delay SplitType until language is applied
            setTimeout(() => {
                removeLoadingOverlay(); // Show the page
                initializeSplitText(); // Initialize animations after language is set
            }, 300);
        }
    };

    // Wait for Weglot to fully initialize
    const checkWeglotReady = setInterval(() => {
        if (Weglot.getCurrentLang()) {
            clearInterval(checkWeglotReady);
            enforceLanguage();
        }
    }, 50);

    // Listen for language changes
    Weglot.on("languageChanged", (newLang) => {
        localStorage.setItem(PREFERRED_LANGUAGE_KEY, newLang);
        updateLanguageSettings(newLang);

        revertSplitText(); // Reset SplitType
        initializeSplitText(); // Reinitialize SplitType
    });
});

// Update language-specific settings
function updateLanguageSettings(lang) {
    const isHebrew = lang === "he";

    // Set language and direction attributes
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", isHebrew ? "rtl" : "ltr");

    // Apply exclusions for LTR and RTL
    const forceLTR = [".gallery", ".slider", ".home-logos-marquee", ".marquee"];
    const forceRTL = [".product-gallery .slider"];

    forceLTR.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => el.setAttribute("dir", "ltr"));
    });

    forceRTL.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => el.setAttribute("dir", isHebrew ? "rtl" : "ltr"));
    });

    // Apply font styles dynamically based on language
    document.querySelectorAll("*").forEach((el) => {
        const content = el.textContent.trim();
        el.style.fontFamily =
            isHebrew && /[\u0590-\u05FF]/.test(content) ? "var(--secondery-font)" : "var(--primary-font)";
    });

    // Adjust paragraph font family
    document.querySelectorAll("p").forEach((p) => {
        p.style.fontFamily = isHebrew ? "'Noto Sans Hebrew', sans-serif" : "'DM Sans', sans-serif";
    });
  
  
  

    // Adjust form alignment and font for Hebrew
    document.querySelectorAll("#email-form label, #email-form input:not([type='submit']), #email-form textarea").forEach((el) => {
        el.style.textAlign = isHebrew ? "right" : "";
        el.style.fontFamily = isHebrew ? "'Noto Sans Hebrew', sans-serif" : "";
    });
}

// Remove loading overlay to show the page
function removeLoadingOverlay() {
    if (loadingOverlay) {
        loadingOverlay.style.opacity = 0;
        setTimeout(() => loadingOverlay.remove(), 300); // Fade-out effect
    }
}

// ==============================================
// SplitType Animation Logic with Smoother Animations (Desktop Only)
// ==============================================
gsap.registerPlugin(SplitText, ScrollTrigger);

let splitInstances = []; // Store SplitText instances for cleanup

function initializeSplitText() {
    if (window.innerWidth <= 767) return; // Only run on screens wider than 767px

    const headings = gsap.utils
        .toArray("h1,h2,h3,h4,h5,h6,p,.logo,.links,.burger,.footer-links")
        .filter(title => !title.closest(".catalog-content, .brands-catalog"));

    headings.forEach(title => title.style.visibility = "hidden");

    setTimeout(() => {
        headings.forEach((title, index) => {
            setTimeout(() => {
                title.style.visibility = "visible";

                const childSplit = new SplitText(title, { type: "lines", linesClass: "split-child" });
                const parentSplit = new SplitText(title, { type: "lines", linesClass: "split-parent" });
                splitInstances.push(childSplit, parentSplit);

                gsap.fromTo(
                    childSplit.lines,
                    { yPercent: 150, opacity: 0 },
                    {
                        scrollTrigger: {
                            trigger: title,
                            start: "top 100%",
                            end: "bottom 100%",
                            toggleActions: "play none none none",
                        },
                        duration: 1.3,
                        yPercent: 0,
                        ease: "power4.out",
                        stagger: 0.1,
                        opacity: 1,
                    }
                );
            }, index * 0);
        });
    }, 100);
}

function revertSplitText() {
    // Revert all SplitText instances
    splitInstances.forEach(instance => instance.revert());
    splitInstances = [];
}





/* ==============================================
       PAGE LOADING COVER
    ============================================== */


    window.addEventListener('load', () => {
      const overlay = document.getElementById('pagecover');
      overlay.style.opacity = '0';

      overlay.addEventListener('transitionend', () => {
        overlay.style.display = 'none';
      });
    });



window.onload = function () {
  
      /* ==============================================
       Page Transition Logic
    ============================================== */
  
      const links = document.querySelectorAll("a[href]");
    const overlay = document.createElement("div");
    overlay.className = "page-overlay-first";
    document.body.appendChild(overlay);

    const overlaySecond = document.createElement("div");
    overlaySecond.className = "page-overlay-second";
    document.body.appendChild(overlaySecond);

    let lastUrl = "";
    let preloadedPages = {};

    // Page Transition Function
    function pageTransition(url) {
        gsap.set(".page-overlay-first", { bottom: 0, top: "auto", height: "0dvh" });
        gsap.to(".page-overlay-first", { height: "100.1dvh", duration:1, ease: "expo.inOut" });
        gsap.to(".page-overlay-second", { opacity: 0.4, duration: 0.7, ease: "power2.inOut" });
        gsap.to(".menu-open a", { opacity: 0.2, duration: 0.4, ease: "power4.out" });
        gsap.to(".userway_buttons_wrapper, .weglot-container", { opacity: 0, duration: 0.85, ease: "power4.out" });

        gsap.to(".hero h1, .catalog-container, .product-catalog, .blog-container, .contact-section, .page.brand", {
            scale: 1.1, y: -100, transformOrigin: "center center", duration: 1.5, delay: -0.3, ease: "power4.inOut"
        });

        const yValue = window.innerWidth <= 650 ? -500 : -500;
        gsap.to(".hero, .wrapper, .footer, .menu-open", {
            y: yValue, scale: 1.1, transformOrigin: "center center", duration: 1, delay: -0, ease: "power4.inOut"
        });

        // Adjust timeout based on screen size
        const timeout = window.innerWidth <= 650 ? 1000 : 950;

        setTimeout(() => {
            window.location.href = url;
        }, timeout);
    }

    // Prefetch function
    function prefetchPage(href) {
        if (!preloadedPages[href]) {
            fetch(href, { method: "GET" })
                .then(() => preloadedPages[href] = true)
                .catch(() => console.warn(`Prefetch failed for: ${href}`));
        }
    }

    // Navigate with Animation
    function navigateWithAnimation(event) {
        const url = this.getAttribute("href");
        const target = this.getAttribute("target");

        if (target === "_blank" || url.startsWith("#") || url.startsWith("mailto:") || url.startsWith("https://wa.me") || url.includes("=") || url.includes("?")) return;

        event.preventDefault();

        if (url === lastUrl) return;
        lastUrl = url;

        setTimeout(() => lastUrl = "", 500);

        history.pushState({}, "", url);
        pageTransition(url);
    }

    // Add prefetching and navigation logic to links
    links.forEach((link) => {
        const href = link.getAttribute("href");

        if (href && !href.startsWith("http") && !href.startsWith("#") && href !== "") {
            // Prefetch on hover/touch
            link.addEventListener("mouseenter", () => prefetchPage(href));
            link.addEventListener("touchstart", () => prefetchPage(href));

            // Click event for navigation
            link.addEventListener("click", navigateWithAnimation);
        }
    });

    // Handle back/forward navigation
    window.addEventListener("popstate", () => {
        const currentURL = document.location.pathname;
        pageTransition(currentURL);
    });
  
  
    gsap.to(".page-overlay-first", { 
      height: "0dvh", 
      duration: 1.1,
      delay:0.1,
      ease: "expo.inOut" 
    });
  
  
  
  
  
  
  
   
    /* ==============================================
       Page Animations
    ============================================== */



    gsap.from(".product-gallery .slider", {
      y: 3000,
      transformOrigin: "center center",
      duration: 1.8,
      ease: "power4.inOut",
      /*
      immediateRender: false
      */
    });



    gsap.to(".hero", { yPercent: -10, opacity: 0, scale: 1.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
    gsap.from(".gallery-slide img", { yPercent: -10, scale: 1.5, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1.01 } });
    
  
  
document.querySelectorAll(".container-image img, .branch-image img, .grid-image img").forEach(img => {
    gsap.set(img, { transformOrigin: "center center" });
    gsap.from(img, {
        yPercent: -20,
        ease: "none",
        scrollTrigger: {
            trigger: img,
            start: "top 100%",
            end: "bottom",
            scrub: 1.01
        }
    });
});


    gsap.utils.toArray(".grid-image, .home-brand-logo").forEach(element => {
        gsap.fromTo(element, { clipPath: "inset(9% 9% 9% 9%)", yPercent: 10, opacity: 1 }, { scrollTrigger: { trigger: element, start: "top 90%", end: "bottom 10%" }, duration: 2, clipPath: "inset(0% 0% 0% 0%)", yPercent: 0, ease: "power4.out" });
    });

    gsap.utils.toArray(".home-brand-logo img").forEach(element => {
        gsap.fromTo(element, { clipPath: "inset(100% 100% 100% 100%)", yPercent: 10, opacity: 1 }, { scrollTrigger: { trigger: element, start: "top 90%", end: "bottom 10%" }, duration: 1, clipPath: "inset(0% 0% 0% 0%)", yPercent: 0, ease: "power4.out" });
    });

    gsap.from(".expertise .niche", { yPercent: 100, opacity: 0, duration: 1.8, ease: "power4.out", stagger: 0.050, scrollTrigger: { trigger: ".expertise", start: "top 90%", end: "bottom 10%" } });

  
  
   gsap.from(".hero h1, .catalog-container, .product-catalog, .blog-container, .contact-section, .page.brand", {
    scale: 1.1, 
    transformOrigin: "center center", 
    duration: 1.5,
     delay:-0.3,
    ease: "power4.inOut",
    immediateRender: false 
  });
   
  
  
  
  
  
  
  
    /* ==============================================
       Lenis Smooth Scrolling Initialization
    ============================================== */

    const lenis = new Lenis({
        duration: 1,
        orientation: "vertical",
        smoothWheel: true,
        smoothTouch: false,
        touchMultiplier: 1.5,
        easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
        useOverscroll: true,
        useControls: true,
        useAnchor: true,
        useRaf: true,
        infinite: false,
    });

    // Ensure Lenis updates continuously
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Elements to toggle scrolling
    const mobileMenuElement = document.querySelector(".mobile-menu");

    let isScrollDisabled = false;

    function toggleScroll() {
        if (isScrollDisabled) {
            lenis.start(); // Re-enable Lenis scrolling
            console.log("Lenis enabled");
        } else {
            lenis.stop(); // Disable Lenis scrolling
            console.log("Lenis disabled");
        }
        isScrollDisabled = !isScrollDisabled;
    }

    // Add event listeners to toggle Lenis scrolling
    mobileMenuElement?.addEventListener("click", toggleScroll);
  
  
    /* ==============================================
       Resize Logic
    ============================================== */ 
  
  
    let lastWidth = window.innerWidth;
    window.addEventListener("resize", () => {
        const currentWidth = window.innerWidth;
        if ((lastWidth > 767 && currentWidth <= 767) || (lastWidth <= 767 && currentWidth > 767)) {
            window.location.reload();
        }
        lastWidth = currentWidth;
    });

 
    /* ==============================================
       Hide Show Navbar with Threshold
    ============================================== */

    let lastScrollTop = 0;
    let isThrottled = false;
    const scrollThreshold = 50; // Minimum scroll distance to trigger hide/show

    window.addEventListener("scroll", function () {
        const menuLinks = document.querySelector(".menu .links");

        // Check if .open class is active, if so, disable scroll logic
        if (menuLinks.classList.contains("open")) {
            return; // Stop execution if .open is active
        }

        if (!isThrottled) {
            isThrottled = true;
            setTimeout(() => {
                const st = window.pageYOffset || document.documentElement.scrollTop;

                // Check if the scroll distance exceeds the threshold
                if (Math.abs(st - lastScrollTop) > scrollThreshold) {
                    document.querySelector(".navigation").classList.toggle("hide", st > lastScrollTop);
                    lastScrollTop = st <= 0 ? 0 : st;
                }

                isThrottled = false;
            }, 0); // Adjust delay as needed (100ms in this case)
        }
    });


  


  
    /* ==============================================
     Custom Cursor Script
    ============================================== */
    const cursor = document.querySelector('#cursor');
    const mouse = { x: -100, y: -100 };
    let isMoving = false;

    gsap.set(cursor, { xPercent: -50, yPercent: -50 });

    window.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        isMoving = true;
    });

    animateCursor();

    function animateCursor() {
        if (isMoving) {
            gsap.to(cursor, { duration: 0.5, x: mouse.x, y: mouse.y, ease: 'power2.out' });
        }
        requestAnimationFrame(animateCursor);
    }

    /* ==============================================
       Hover Effects for Cursor
    ============================================== */
    jQuery(document).ready(function ($) {
        $('a, .read-more-btn, .nav-arrow, figure, .filter-name, .filter, .w-form-label, .catalog-thumb, .choose-button, .w-dyn-item, .form-block, .burger, .overlay-form')
            .not('.recent-work-links a')
            .hover(
                () => { $('#cursor').addClass('change').removeClass('explore-change'); },
                () => { $('#cursor').removeClass('change'); }
            );
    });
  
  
  

  
  
       /* ==============================================
         Burger Menu Script with Desktop and Mobile Adjustments
      ============================================== */

      const burgerButton = document.querySelector('.burger');
      const menuBg = document.querySelector('.menu-bg');
      const menuLinks = document.querySelector('.links');
      let isAnimating = false;

      const menuTimeline = gsap.timeline({ paused: true, reversed: true });

      menuTimeline
          .to(menuBg, {
              height: '100%',
              duration: 0.9,
              ease: 'expo.inOut',
              onStart: () => { menuBg.style.display = 'flex'; }
          })
          .to(menuLinks, {
              opacity: 0,
              duration: 0.3,
              ease: 'power1.out',
              onComplete: () => {
                  menuLinks.classList.add('open');
                  gsap.set(menuLinks, { y: 0 });
                  gsap.set(".nav-btn div", { yPercent: 220, rotation: 6 });
                  gsap.to('.nav-btn div ', {
                      opacity: 1, duration: 1.5, yPercent: 0, stagger: 0.080, rotation: 0, delay: -0.4, ease: 'power4.inOut'
                  });
                
                  gsap.to(menuLinks, { opacity: 1, duration: 0.7 });
              }
          }, 0)
          .to(".page", { opacity: 0.3, duration: 0.7, delay: 0.050, y: 200, ease: "power3.inOut" }, 0);

      burgerButton.addEventListener('click', function () {
          if (isAnimating) return;

          if (menuTimeline.reversed()) {
              isAnimating = true;
              menuTimeline.play().then(() => { isAnimating = false; });
          } else {
              isAnimating = true;
              gsap.to(menuLinks, {
                  opacity: 0, duration: 0.5, ease: 'power1.out',
                  onComplete: () => { menuLinks.classList.remove('open'); }
              });
              menuTimeline.reverse().then(() => {
                  menuBg.style.display = 'none';
                  gsap.to(menuLinks, {
                      opacity: 1, duration: 0.01, ease: 'power1.in',
                      onComplete: () => { isAnimating = false; }
                  });
              });
          }
      });

      // Responsive adjustments for desktop and mobile
      gsap.matchMedia()
          .add("(max-width: 767px)", () => {
              // Adjustments for mobile
              menuTimeline.to(".burger img", { y: -8, duration: 0.4, ease: "power3.inOut" }, 0);
              menuTimeline.to(menuBg, { backgroundColor: '#fff', duration: 0.5, ease: 'power2.inOut' }, 0);

          })
          .add("(min-width: 768px)", () => {
              // Adjustments for desktop
              menuTimeline.to(".burger img", { y: -2, duration: 0.5, ease: "power3.inOut" }, 0);
              menuTimeline.to(menuBg, { backgroundColor: '#fff', duration: 0.5, ease: 'power2.inOut' }, 0);
          });

/* ==============================================
   Hero Elements Animation
============================================== */

const isMobile = window.matchMedia("(max-width: 767px)").matches;
gsap.set(".hero-elements img", { rotation: -240, y: "80dvh", opacity: 0 }); // Start images at the bottom (150dvh)

const images = gsap.utils.toArray(".hero-elements img");
const totalRounds = 100; // Set the total number of rounds
const tl = gsap.timeline({
    repeat: 0, // No automatic repeat; handle all rounds in the timeline itself
    defaults: { ease: "expo.inOut", duration: 2 }
});

// Bake 100 rounds into the timeline
for (let round = 0; round < totalRounds; round++) {
    images.forEach((img, index) => {
        const startTime = round * images.length * 2 + index * 2; // Calculate start time per round and per image
        tl.to(img, { rotation: 0, y: "0dvh", opacity: 1 }, startTime) // Bottom (150dvh) to center (0dvh)
          .to(img, { rotation: 240, y: "-80dvh", opacity: 0 }, startTime + 2) // Center (0dvh) to top (-150dvh)
          .set(img, { rotation: -240, y: "80dvh", opacity: 0 }, startTime + images.length * 2); // Reset to bottom
    });
}


  
  
class DragScroll {
    constructor(el, wrapSelector, itemSelector) {
        this.el = el;
        this.wrapSelector = wrapSelector;
        this.itemSelector = itemSelector;
        this.dragThreshold = 5;
        this.isDragging = false;
        this.isMouseDown = false;
        this.isHorizontalDrag = false;
        this.startX = 0;
        this.startY = 0;
        this.progress = 0;
        this.x = 0;
        this.maxScroll = 0;
        this.gridGap = 0;
        this.sideMargin = 0;
        this.refreshElements();
        this.init();
        this.el.__dragScrollInstance = this;
    }

    refreshElements() {
        this.wrap = this.el.querySelector(this.wrapSelector);
        this.items = this.el.querySelectorAll(this.itemSelector);
    }

    init() {
        this.applySideMargins();
        this.bindEvents();
        this.calculate();
        this.raf();
    }

    bindEvents() {
        window.addEventListener("resize", () => {
            this.applySideMargins();
            this.calculate();
        });
        this.el.addEventListener("mousedown", (e) => this.handleStart(e));
        window.addEventListener("mousemove", (e) => this.handleMove(e));
        window.addEventListener("mouseup", () => this.handleEnd());
        this.el.addEventListener("touchstart", (e) => this.handleStart(e));
        window.addEventListener("touchmove", (e) => this.handleMove(e), { passive: false });
        window.addEventListener("touchend", () => this.handleEnd());
        this.el.addEventListener("dragstart", (e) => this.preventDragOnLinks(e));
        this.el.addEventListener("wheel", (e) => this.handleWheel(e), { passive: false });
    }

    applySideMargins() {
        const vw = window.innerWidth / 100;
        this.sideMargin = 4 * vw;
        if (this.wrap) {
            this.wrap.style.paddingLeft = `${this.sideMargin}px`;
            this.wrap.style.paddingRight = `${this.sideMargin}px`;
        }
    }

    calculate() {
        this.refreshElements();
        if (!this.wrap || !this.items.length) return;

        const computedStyle = window.getComputedStyle(this.wrap);
        const gridGap = parseFloat(computedStyle.getPropertyValue("grid-gap") || "0");
        this.gridGap = gridGap;

        const contentWidth =
            Array.from(this.items).reduce((acc, item) => acc + item.offsetWidth, 0) +
            this.gridGap * (this.items.length - 1) +
            this.sideMargin * 2;

        this.containerWidth = this.el.clientWidth;

        const lastItem = this.items[this.items.length - 1];
        const lastItemRight = lastItem
            ? lastItem.offsetLeft + lastItem.offsetWidth + this.sideMargin
            : 0;

        this.maxScroll = Math.max(0, lastItemRight - this.el.clientWidth);
        this.progress = Math.min(this.progress, this.maxScroll);
    }

    handleStart(e) {
        this.isDragging = false;
        this.isMouseDown = true;
        this.isHorizontalDrag = false;
        this.startX = e.clientX || e.touches[0].clientX;
        this.startY = e.clientY || e.touches[0].clientY;
    }

    handleMove(e) {
        if (!this.isMouseDown) return;
        const currentX = e.clientX || e.touches[0].clientX;
        const currentY = e.clientY || e.touches[0].clientY;
        const deltaX = currentX - this.startX;
        const deltaY = currentY - this.startY;

        if (!this.isHorizontalDrag) {
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > this.dragThreshold) {
                this.isHorizontalDrag = true;
            } else {
                return;
            }
        }

        if (this.isHorizontalDrag) {
            e.preventDefault();
            this.isDragging = true;
            this.progress += -deltaX * 2.5;
            this.progress = Math.max(0, Math.min(this.progress, this.maxScroll));
            this.startX = currentX;
        }
    }

    handleEnd() {
        this.isMouseDown = false;
        this.isDragging = false;
    }

    handleWheel(e) {
        const rect = this.el.getBoundingClientRect();
        const isInView =
            rect.top < window.innerHeight * 1.5 &&
            rect.bottom > -window.innerHeight * 0.5;

        if (!isInView) return;

        e.preventDefault();
        const delta = e.deltaY * 4;
        this.progress = Math.max(0, Math.min(this.progress + delta, this.maxScroll));
    }

    raf() {
        this.x += (this.progress - this.x) * 0.1;
        if (this.wrap) {
            this.wrap.style.transform = `translateX(${-this.x}px)`;
        }
        requestAnimationFrame(() => this.raf());
    }

    preventDragOnLinks(e) {
        if (e.target.tagName === "A") e.preventDefault();
    }
}

// ✅ INIT sliders
document.querySelectorAll(".slider").forEach((el) => {
    new DragScroll(el, ".slider-wrapper", ".slider-item");
});

// ✅ GLOBAL Recalculate Function (initial + after filter)
function recalculateAllSliders(delay = 0) {
    setTimeout(() => {
        document.querySelectorAll(".slider").forEach(slider => {
            const instance = slider.__dragScrollInstance;
            if (instance) instance.calculate();
        });
    }, delay);
}

// ✅ INITIAL LOAD
window.addEventListener("DOMContentLoaded", () => {
    recalculateAllSliders(50);
});

// ✅ AFTER .w-form-label FILTER CLICK
document.querySelectorAll(".w-form-label").forEach(label => {
    label.addEventListener("click", () => {
        recalculateAllSliders(200); // allow Webflow animation to finish
    });
});



  
  /* ==============================================
   Product Page Gallery - Multiple Instances
============================================== */

class InfiniteVerticalDragScroll {
    constructor(container) {
        if (!container) return;

        this.container = container.querySelector(".slider-wrapper, .product-gallery-mobile .slider-wrapper");
        if (!this.container) return;

        this.originalItems = Array.from(this.container.querySelectorAll(".slider-item, .product-gallery-mobile .slider-item"));
        if (this.originalItems.length === 0) return;

        this.isDragging = false;
        this.startY = 0;
        this.scrollY = 0;
        this.smoothScrollY = 0;

        this.cloneItems();
        this.calculateDimensions();
        this.init();
    }

cloneItems() {
    const fragmentBefore = document.createDocumentFragment();
    const fragmentAfter = document.createDocumentFragment();

    this.originalItems.forEach((item) => {
        const cloneBefore = item.cloneNode(true);
        const cloneAfter = item.cloneNode(true);
        fragmentBefore.appendChild(cloneBefore);
        fragmentAfter.appendChild(cloneAfter);
    });

    this.container.insertBefore(fragmentBefore, this.container.firstChild);
    this.container.appendChild(fragmentAfter);
}

    calculateDimensions() {
        const containerHeight = this.container.parentElement.clientHeight;
        this.totalHeight = 0;

        Array.from(this.container.children).forEach((item) => {
            const itemHeight = item.getBoundingClientRect().height;
            const itemMarginBottom = parseFloat(getComputedStyle(item).marginBottom);
            this.totalHeight += itemHeight + itemMarginBottom;
        });

        const originalHeight = this.totalHeight / 3;
        this.scrollY = originalHeight;
        this.smoothScrollY = originalHeight;
        this.container.style.transform = `translateY(${-this.scrollY}px)`;
    }

    init() {
        this.bindEvents();
        this.animate();

        window.addEventListener("resize", () => {
            this.calculateDimensions();
        });
    }

    bindEvents() {
        document.addEventListener("wheel", (e) => this.handleWheel(e), { passive: false });
        this.container.addEventListener("mousedown", (e) => this.startDrag(e));
        window.addEventListener("mousemove", (e) => this.drag(e));
        window.addEventListener("mouseup", () => this.endDrag());
        this.container.addEventListener("touchstart", (e) => this.startDrag(e));
        this.container.addEventListener("touchmove", (e) => this.drag(e));
        this.container.addEventListener("touchend", () => this.endDrag());
    }

    startDrag(event) {
        this.isDragging = true;
        this.startY = event.clientY || event.touches[0].clientY;
    }

    drag(event) {
        if (!this.isDragging) return;

        const currentY = event.clientY || event.touches[0].clientY;
        const delta = this.startY - currentY;
        this.startY = currentY;
        this.scrollY += delta * 1.5;
        this.handleInfiniteScroll();
    }

    endDrag() {
        this.isDragging = false;
    }

    handleWheel(event) {
        if (event.target.closest("button, input, textarea, a, select")) {
            return;
        }

        event.preventDefault();
        this.scrollY += event.deltaY * 1.5;
        this.handleInfiniteScroll();
    }

    handleInfiniteScroll() {
        const originalHeight = this.totalHeight / 3;

        if (this.scrollY < 0) {
            this.scrollY += originalHeight;
            this.smoothScrollY += originalHeight;
        } else if (this.scrollY > this.totalHeight - originalHeight) {
            this.scrollY -= originalHeight;
            this.smoothScrollY -= originalHeight;
        }
    }

    animate() {
        this.smoothScrollY += (this.scrollY - this.smoothScrollY) * 0.06;
        this.container.style.transform = `translateY(${-this.smoothScrollY}px)`;
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize for each gallery
document.querySelectorAll(".product-gallery").forEach((gallery) => {
    new InfiniteVerticalDragScroll(gallery);
});

    
  
  
  
  
  
  


    /* ==============================================
       Home Page Gallery
    ============================================== */


      const gallery = document.getElementById("gallery");
      const slides = document.querySelectorAll(".gallery-slide");
      let currentIndex = 0;
      let slideInterval;

      // Function to calculate and slide the gallery
      function showSlide(index) {
          const slideWidth = slides[0].clientWidth; // Assuming all slides have the same width
          gsap.to(gallery, {
              duration: 2.4,
              x: -index * slideWidth + "px",
              ease: "expo.inOut",
              onComplete: () => {
                  // Reset to the first slide without a transition if it's at the end
                  if (index === slides.length - 1) {
                      gsap.set(gallery, { x: 0 });
                      currentIndex = 0;
                  }
              }
          });
          currentIndex = index;
      }

      // Function to go to the next slide
      function nextSlide() {
          currentIndex = (currentIndex + 1) % slides.length;
          showSlide(currentIndex);
      }

      // Automatically slide every 2 seconds
      function startAutoSlide() {
          slideInterval = setInterval(() => {
              nextSlide();
          }, 2500);
      }

      showSlide(currentIndex);
      startAutoSlide();
  

};






    /* ==============================================
      Catalog Brands Filter
    ============================================== */


document.addEventListener('DOMContentLoaded', function() {
    const chooseButton = document.querySelector('.choose-button');
    const chooseButtonImg = document.querySelector('.choose-button img');
    const brandsFilters = document.querySelector('.brands-filters');
    let isOpen = false;

    // Add event listener if elements are present
    if (chooseButton && chooseButtonImg && brandsFilters) {
        chooseButton.addEventListener('click', function() {
            if (!isOpen) {
                // Open filter animation
                gsap.to(brandsFilters, {
                    height: brandsFilters.scrollHeight,
                    opacity: 1,
                    duration: 0.6,
                    ease: 'power3.out',
                    onComplete: () => {
                        brandsFilters.style.height = 'auto'; // Ensure the height is auto after animation
                    }
                });
                gsap.to(chooseButtonImg, { rotation: 180, duration: 0.6, ease: 'power3.out' });
            } else {
                // Close filter animation
                gsap.to(brandsFilters, { 
                    height: 0, 
                    opacity: 0, 
                    duration: 0.6, 
                    ease: 'power3.out' 
                });
                gsap.to(chooseButtonImg, { rotation: 0, duration: 0.6, ease: 'power3.out' });
            }
            isOpen = !isOpen; // Toggle state
        });
    }
});





    /* ==============================================
       Contact-Form Overlay
    ============================================== */


document.addEventListener('DOMContentLoaded', () => {
    const timeline = gsap.timeline({ paused: true });
    const overlayForm = document.querySelector('.overlay-form');
    const productInfoLink = document.querySelector('.product-info a');

    if (window.innerWidth < 767) {
        timeline
            .set(overlayForm, { display: 'flex', yPercent: 100 })
            .to(overlayForm, { yPercent: 0, duration: 0.9, ease: 'expo.inOut' }, 0);
    } else {
        timeline
            .set(overlayForm, { display: 'block', xPercent: 100 })
            .to(overlayForm, { xPercent: 0, duration: 0.9, ease: 'expo.inOut' }, 0);
    }

    timeline.to(".page-overlay-second", { 
        opacity: 0.4, 
        duration: 0.7, 
        ease: "power2.inOut" 
    }, 0);

    productInfoLink.addEventListener('click', () => timeline.play());

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.overlay-form') && !event.target.closest('.product-info')) {
            timeline.reverse();
        }
    });
});







