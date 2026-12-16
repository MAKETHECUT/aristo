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

            setTimeout(() => removeLoadingOverlay(), 300);
        }
    };

    // Wait for Weglot to fully initialize
    const checkWeglotReady = setInterval(() => {
        if (Weglot.getCurrentLang()) {
            clearInterval(checkWeglotReady);
            enforceLanguage();
        }
    }, 50);

    // Listen for language changes (skip bootstrap / duplicate init events)
    Weglot.on("languageChanged", (newLang) => {
        if (!splitLanguageReady || splitBooting) return;

        localStorage.setItem(PREFERRED_LANGUAGE_KEY, newLang);
        updateLanguageSettings(newLang);

        revertSplitText({ resetRevealed: true });
        requestSplitTextInit();
    });
});

document.addEventListener("DOMContentLoaded", () => {
    if (typeof Weglot !== "undefined") return;
    updateLanguageSettings(localStorage.getItem(PREFERRED_LANGUAGE_KEY) || "en");
    setTimeout(() => removeLoadingOverlay(), 300);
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
    if (!loadingOverlay?.parentNode) return;
    loadingOverlay.style.transition = "opacity 0.3s ease";
    loadingOverlay.style.opacity = "0";
    setTimeout(() => loadingOverlay.remove(), 320);
}

function waitForWindowLoad() {
    if (document.readyState === "complete") return Promise.resolve();
    return new Promise(resolve => {
        window.addEventListener("load", resolve, { once: true });
    });
}

async function fadePageEntranceCovers() {
    const pageCover = document.getElementById("pagecover");
    if (pageCover) {
        pageCover.style.opacity = "0";
        await new Promise(resolve => {
            pageCover.addEventListener("transitionend", resolve, { once: true });
            setTimeout(resolve, 550);
        });
        pageCover.style.display = "none";
    }
    removeLoadingOverlay();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

let splitLanguageReady = false;
let splitBooting = false;
let pageEntranceStarted = false;
let heroPageEntrancePlayed = false;
let heroElementsTimeline = null;

function buildHeroElementsTimeline() {
    if (heroElementsTimeline) return heroElementsTimeline;

    const images = gsap.utils.toArray(".hero-elements img");
    if (!images.length) return null;

    gsap.set(".hero-elements img", { rotation: -240, y: "80dvh", opacity: 0 });

    const totalRounds = 100;
    heroElementsTimeline = gsap.timeline({
        paused: true,
        defaults: { ease: "expo.inOut", duration: 2 },
    });

    for (let round = 0; round < totalRounds; round++) {
        images.forEach((img, index) => {
            const startTime = round * images.length * 2 + index * 2;
            heroElementsTimeline
                .to(img, { rotation: 0, y: "0dvh", opacity: 1 }, startTime)
                .to(img, { rotation: 240, y: "-80dvh", opacity: 0 }, startTime + 2)
                .set(img, { rotation: -240, y: "80dvh", opacity: 0 }, startTime + images.length * 2);
        });
    }

    return heroElementsTimeline;
}

function runHeroPageEntrance() {
    if (heroPageEntrancePlayed) return;
    heroPageEntrancePlayed = true;
    buildHeroElementsTimeline()?.play(0);
}

async function startEntranceAnimations() {
    if (pageEntranceStarted) return;
    pageEntranceStarted = true;
    splitBooting = true;

    try {
        removeLoadingOverlay();
        await whenLayoutReadyForSplit();
        splitPlayEntrance = true;
        await initializeSplitTextWorker({ entrance: true });
        if (isHomePage()) {
            playHomeEntranceSequence();
        } else {
            playNavLinksEntrance();
            runHeroPageEntrance();
            pendingEntranceTextTimeline?.play(0);
            pendingEntranceTextTimeline = null;
            playEntranceWidgetFade(0.2);
        }
        splitEntranceDone = true;
        ScrollTrigger.refresh();
    } catch (err) {
        console.error("startEntranceAnimations failed", err);
    } finally {
        splitPlayEntrance = false;
        splitBooting = false;
        splitLanguageReady = true;
    }
}

// ==============================================
// SplitText line reveal (ScrollTrigger)
// ==============================================
gsap.registerPlugin(SplitText, ScrollTrigger);

const MOBILE_BREAKPOINT = 650;
/** Ignore sub-pixel / scrollbar width jitter when only height changes. */
const SPLIT_REFLOW_WIDTH_DELTA = 24;

let splitInstances = [];
let splitTweens = [];
let splitLayoutWidth = 0;
let splitResizeTimer;
let splitTextInitTimer;
let splitTextInitPromise = null;
let splitTextInitPending = false;
let splitTextInitOptions = {};
let splitPlayEntrance = false;
let splitEntranceDone = false;

function requestSplitTextInit(options = {}) {
    splitTextInitPending = true;
    if (options.entrance) splitTextInitOptions = options;
    clearTimeout(splitTextInitTimer);
    splitTextInitTimer = setTimeout(() => {
        splitTextInitPending = false;
        const opts = splitTextInitOptions;
        splitTextInitOptions = {};
        void initializeSplitText(opts);
    }, 160);
}

function initializeSplitText(options = {}) {
    if (splitTextInitPromise) return splitTextInitPromise;

    splitTextInitPromise = initializeSplitTextWorker(options).finally(() => {
        splitTextInitPromise = null;
        if (splitTextInitPending) {
            splitTextInitPending = false;
            requestSplitTextInit();
        }
    });

    return splitTextInitPromise;
}

const SPLIT_SELECTORS =
    "h1,h2,h3,h4,h5,h6,p,.logo,.burger,.footer-links";

function isSplitRevealed(el) {
    return el instanceof Element && el.getAttribute("data-split-revealed") === "true";
}

function setSplitPending(el) {
    if (!(el instanceof Element) || isSplitRevealed(el)) return;
    el.classList.add("split-text-pending");
    el.style.visibility = "hidden";
}

/** Visible for SplitText measure / line reveal (must drop pending — CSS hides pending hosts). */
function showSplitHostForMeasure(el) {
    if (!(el instanceof Element)) return;
    el.classList.remove("split-text-pending");
    el.style.visibility = "visible";
}

function showSplitHostForAnimation(el) {
    showSplitHostForMeasure(el);
}

function detachSplitScrollTriggersForHost(hostEl) {
    if (!(hostEl instanceof Element)) return;
    splitTweens = splitTweens.filter(tween => {
        const trigger = tween.scrollTrigger?.trigger;
        if (trigger !== hostEl) return true;
        tween.scrollTrigger?.kill();
        tween.kill();
        return false;
    });
}

function markSplitRevealed(el) {
    if (!(el instanceof Element)) return;
    el.setAttribute("data-split-revealed", "true");
    el.classList.remove("split-text-pending");
    el.style.visibility = "visible";
    detachSplitScrollTriggersForHost(el);
}

function primeSplitTargetsHidden() {
    getSplitTargets().forEach(setSplitPending);
}

const SPLIT_REVEAL = {
    duration: 1.43,
    ease: "power4.out",
    stagger: 0.1,
};

function isInInitialViewport(el) {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.94 && rect.bottom > 0;
}

function isNonHomeHeroSplitEl(el) {
    return el instanceof Element && el.matches(".hero h1, .hero h6");
}

function shouldPlaySplitEntranceImmediately(triggerEl) {
    if (!splitPlayEntrance || !isInInitialViewport(triggerEl)) return false;
    if (isHomePage()) return true;
    return isNonHomeHeroSplitEl(triggerEl);
}

const ENTRANCE_OVERLAY_TRIGGER_PROGRESS = 0.6;
const ENTRANCE_WIDGET_FADE_DURATION = 0.8;
const ENTRANCE_WIDGET_FADE_EASE = "power2.out";

const ENTRANCE_STASH_SELECTORS =
    ".hero, .navigation .logo, .navigation .menu .links, .navigation .burger";

const ENTRANCE_FADE_SELECTORS =
    ".weglot-container, .wg-default, .userway_buttons_wrapper, .uwy, #userwayAccessibilityIcon";

let entranceSplits = null;
let pendingEntranceTextTimeline = null;

function isHomePage() {
    return Boolean(document.querySelector(".main.home"));
}

function isHomeEntranceExclusive(el) {
    if (!(el instanceof Element)) return false;
    if (el.matches(".navigation .logo, .logo")) return true;
    if (el.matches(".navigation .burger, .burger")) return true;
    if (el.matches(".hero h1")) return true;
    if (el.matches(".hero h6")) return true;
    return false;
}

function getEntranceStashRoots() {
    return gsap.utils.toArray(ENTRANCE_STASH_SELECTORS);
}

function getEntranceFadeTargets() {
    return gsap.utils
        .toArray(ENTRANCE_FADE_SELECTORS)
        .filter((el, index, list) => list.indexOf(el) === index);
}

let entranceFadeObserver = null;

function hideEntranceFadeWidgets() {
    getEntranceFadeTargets().forEach(el => {
        gsap.set(el, { opacity: 0, visibility: "hidden" });
    });
}

function watchEntranceFadeWidgets() {
    if (!document.documentElement.classList.contains("hide-entrance-widgets")) return;
    hideEntranceFadeWidgets();
    if (entranceFadeObserver) return;
    entranceFadeObserver = new MutationObserver(() => hideEntranceFadeWidgets());
    entranceFadeObserver.observe(document.body, { childList: true, subtree: true });
}

function stopEntranceFadeWatch() {
    entranceFadeObserver?.disconnect();
    entranceFadeObserver = null;
}

function stashEntranceViewportContent() {
    getEntranceStashRoots().forEach(el => {
        el.style.visibility = "hidden";
    });
    getSplitTargets().forEach(el => {
        if (isInInitialViewport(el) && !isSplitRevealed(el)) {
            setSplitPending(el);
        }
    });
    gsap.set(".hero-elements img", { rotation: -240, y: "80dvh", opacity: 0 });
    hideEntranceFadeWidgets();
}

function showEntranceRoot(selector) {
    const el = document.querySelector(selector);
    if (el) el.style.visibility = "visible";
}

function revealEntranceStashRoots() {
    getEntranceStashRoots().forEach(el => {
        el.style.visibility = "visible";
    });
}

function beginEntranceWidgetFade() {
    document.documentElement.classList.remove("hide-entrance-widgets");
    stopEntranceFadeWatch();
    getEntranceFadeTargets().forEach(el => {
        gsap.set(el, { visibility: "visible", opacity: 0 });
    });
}

function playEntranceWidgetFade(startAt = 0) {
    const fadeTargets = getEntranceFadeTargets();
    if (!fadeTargets.length) {
        finishEntranceWidgetHide();
        return null;
    }

    const tl = gsap.timeline({ onComplete: finishEntranceWidgetHide });
    tl.add(beginEntranceWidgetFade, startAt);
    tl.to(
        fadeTargets,
        {
            opacity: 1,
            duration: ENTRANCE_WIDGET_FADE_DURATION,
            ease: ENTRANCE_WIDGET_FADE_EASE,
            stagger: 0.06,
        },
        startAt
    );
    splitTweens.push(tl);
    return tl;
}

function finishEntranceWidgetHide() {
    document.documentElement.classList.remove("hide-entrance-widgets");
    stopEntranceFadeWatch();
}

const NAV_LINK_REVEAL_Y = 150;
const CATALOG_REVEAL_Y = NAV_LINK_REVEAL_Y * 0.5;
const NAV_ENTRANCE_STAGGER = 0.06;

function getNavBtnEntranceItems() {
    return gsap.utils.toArray(".navigation .menu .links .nav-btn div");
}

function getCatalogEntranceEl() {
    return document.querySelector(".navigation .menu .links .catalog-button");
}

function primeNavLinksForEntrance() {
    const navDivs = getNavBtnEntranceItems();
    const catalog = getCatalogEntranceEl();

    if (navDivs.length) {
        gsap.set(navDivs, {
            yPercent: NAV_LINK_REVEAL_Y,
            opacity: 0,
            transformOrigin: "50% 100%",
        });
    }

    if (catalog) {
        gsap.set(catalog, {
            yPercent: CATALOG_REVEAL_Y,
            opacity: 0,
            transformOrigin: "50% 100%",
        });
    }
}

function playNavLinksEntrance() {
    const navDivs = getNavBtnEntranceItems();
    const catalog = getCatalogEntranceEl();
    if (!navDivs.length && !catalog) return;

    const tl = gsap.timeline({
        onComplete: () => {
            gsap.set([...navDivs, catalog].filter(Boolean), { clearProps: "transform" });
        },
    });

    if (navDivs.length) {
        tl.to(navDivs, {
            yPercent: 0,
            opacity: 1,
            duration: SPLIT_REVEAL.duration,
            ease: SPLIT_REVEAL.ease,
            stagger: NAV_ENTRANCE_STAGGER,
        });
    }

    if (catalog) {
        tl.to(
            catalog,
            {
                yPercent: 0,
                opacity: 1,
                duration: SPLIT_REVEAL.duration,
                ease: SPLIT_REVEAL.ease,
            },
            navDivs.length * NAV_ENTRANCE_STAGGER
        );
    }
}

function addNavEntranceToTimeline(tl, position) {
    const navDivs = getNavBtnEntranceItems();
    const catalog = getCatalogEntranceEl();

    if (navDivs.length) {
        tl.fromTo(
            navDivs,
            { yPercent: NAV_LINK_REVEAL_Y, opacity: 0 },
            {
                yPercent: 0,
                opacity: 1,
                duration: SPLIT_REVEAL.duration,
                stagger: NAV_ENTRANCE_STAGGER,
            },
            position
        );
    }

    if (catalog) {
        tl.fromTo(
            catalog,
            { yPercent: CATALOG_REVEAL_Y, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: SPLIT_REVEAL.duration },
            position + navDivs.length * NAV_ENTRANCE_STAGGER
        );
    }
}

function splitEntranceElement(el) {
    if (!el) return null;
    showSplitHostForMeasure(el);
    forceReflow(el);
    const split = splitElementAtCurrentWidth(el);
    if (!split.lines.length) return null;
    primeSplitLines(split.lines);
    return split.lines;
}

function prepareHomeEntranceSplits() {
    const roots = getEntranceStashRoots();
    roots.forEach(el => {
        el.style.visibility = "visible";
    });
    forceReflow(document.documentElement);

    entranceSplits = {
        logoLines: splitEntranceElement(document.querySelector(".navigation .logo")),
        burgerLines: splitEntranceElement(document.querySelector(".navigation .burger")),
        h1Lines: splitEntranceElement(document.querySelector(".hero h1")),
        scrollLines: splitEntranceElement(document.querySelector(".hero h6")),
        logoImg: document.querySelector(".navigation .logo img"),
        burgerImg: null,
    };

    roots.forEach(el => {
        el.style.visibility = "hidden";
    });
    primeNavLinksForEntrance();

    if (!entranceSplits.logoLines && entranceSplits.logoImg) {
        gsap.set(entranceSplits.logoImg, {
            yPercent: 150,
            opacity: 0,
            transformOrigin: "50% 100%",
        });
    }

    if (!entranceSplits.burgerLines) {
        const burgerImg = document.querySelector(".navigation .burger img");
        if (burgerImg) {
            entranceSplits.burgerImg = burgerImg;
            gsap.set(burgerImg, {
                yPercent: 150,
                opacity: 0,
                transformOrigin: "50% 100%",
            });
        }
    }
}

function addSplitRevealToTimeline(tl, lines, position, hostEl) {
    if (!lines?.length) return;
    if (hostEl) {
        tl.add(() => showSplitHostForAnimation(hostEl), position);
    }
    tl.fromTo(
        lines,
        { yPercent: 150, opacity: 0 },
        {
            ...splitRevealVisibleProps(),
            onComplete: () => finishSplitReveal(lines, hostEl),
        },
        position
    );
}

function playHomeEntranceSequence() {
    if (!entranceSplits) prepareHomeEntranceSplits();

    const splits = entranceSplits;
    const fadeTargets = getEntranceFadeTargets();

    const tl = gsap.timeline({
        defaults: { ease: SPLIT_REVEAL.ease },
        onComplete: finishEntranceWidgetHide,
    });
    const step = 0.12;
    let at = 0;

    tl.add(() => showEntranceRoot(".navigation .logo"), at);

    const logoEl = document.querySelector(".navigation .logo");

    if (splits.logoLines) {
        addSplitRevealToTimeline(tl, splits.logoLines, at, logoEl);
    } else if (splits.logoImg) {
        tl.fromTo(
            splits.logoImg,
            { yPercent: 150, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: SPLIT_REVEAL.duration },
            at
        );
    }

    const tHero = 0.06;
    const tLinks = step;

    if (getNavBtnEntranceItems().length || getCatalogEntranceEl()) {
        tl.add(() => showEntranceRoot(".navigation .menu .links"), tLinks);
        addNavEntranceToTimeline(tl, tLinks);
    }

    const tBurger = tLinks + 0.22;

    const heroH1 = document.querySelector(".hero h1");
    const burgerEl = document.querySelector(".navigation .burger");
    const scrollEl = document.querySelector(".hero h6");

    tl.add(() => showEntranceRoot(".hero"), tHero);
    addSplitRevealToTimeline(tl, splits.h1Lines, tHero, heroH1);
    tl.add(() => buildHeroElementsTimeline()?.play(0), tHero);

    tl.add(() => showEntranceRoot(".navigation .burger"), tBurger);
    if (splits.burgerLines) {
        addSplitRevealToTimeline(tl, splits.burgerLines, tBurger, burgerEl);
    } else if (splits.burgerImg) {
        tl.fromTo(
            splits.burgerImg,
            { yPercent: 150, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: SPLIT_REVEAL.duration },
            tBurger
        );
    }

    const tScroll = tBurger + 0.1;
    addSplitRevealToTimeline(tl, splits.scrollLines, tScroll, scrollEl);

    const tFade = tHero + 0.2;
    if (fadeTargets.length) {
        tl.add(beginEntranceWidgetFade, tFade);
        tl.to(
            fadeTargets,
            {
                opacity: 1,
                duration: ENTRANCE_WIDGET_FADE_DURATION,
                ease: ENTRANCE_WIDGET_FADE_EASE,
                stagger: 0.06,
            },
            tFade
        );
    }

    splitTweens.push(tl);
    heroPageEntrancePlayed = true;
}

function primeSplitLines(lines) {
    gsap.set(lines, {
        yPercent: 150,
        opacity: 0,
        transformOrigin: "50% 100%",
    });
}

function settleSplitLines(lines) {
    gsap.set(lines, {
        yPercent: 0,
        opacity: 1,
        clearProps: "transform",
    });
}

function finishSplitReveal(lines, hostEl) {
    settleSplitLines(lines);
    markSplitRevealed(hostEl);
}

function splitRevealVisibleProps() {
    return {
        yPercent: 0,
        opacity: 1,
        duration: SPLIT_REVEAL.duration,
        ease: SPLIT_REVEAL.ease,
        stagger: SPLIT_REVEAL.stagger,
    };
}

function animateSplitLines(lines, triggerEl) {
    if (isSplitRevealed(triggerEl)) return null;

    const hidden = { yPercent: 150, opacity: 0 };
    const visible = {
        ...splitRevealVisibleProps(),
        onStart: () => {
            showSplitHostForAnimation(triggerEl);
        },
        onComplete: () => finishSplitReveal(lines, triggerEl),
    };

    primeSplitLines(lines);
    setSplitPending(triggerEl);

    if (shouldPlaySplitEntranceImmediately(triggerEl)) {
        return gsap.fromTo(lines, hidden, visible);
    }

    return gsap.fromTo(lines, hidden, {
        ...visible,
        scrollTrigger: {
            trigger: triggerEl,
            start: "top 100%",
            end: "bottom 100%",
            toggleActions: "play none none none",
            invalidateOnRefresh: true,
        },
    });
}

function getSplitTargets() {
    return gsap.utils
        .toArray(SPLIT_SELECTORS)
        .filter(el => !el.closest(".catalog-content, .brands-catalog"));
}

function bootSplitTargetsHidden() {
    if (!document.body) return;
    primeSplitTargetsHidden();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSplitTargetsHidden, { once: true });
} else {
    bootSplitTargetsHidden();
}

function bootEntranceWidgetHide() {
    document.documentElement.classList.add("hide-entrance-widgets");
    hideEntranceFadeWidgets();
    watchEntranceFadeWidgets();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootEntranceWidgetHide);
} else {
    bootEntranceWidgetHide();
}

async function whenLayoutReadyForSplit() {
    if (document.fonts?.ready) {
        try {
            await document.fonts.ready;
        } catch (_) {}
    }
    if (document.readyState !== "complete") {
        await new Promise(resolve => {
            window.addEventListener("load", resolve, { once: true });
        });
    }
    await new Promise(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
}

function forceReflow(el) {
    return el ? el.getBoundingClientRect().width : 0;
}

const SPLIT_HOST_TAGS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6"]);

function ensureSplitRoot(el) {
    if (!SPLIT_HOST_TAGS.has(el.tagName)) return el;

    let root = el.querySelector(":scope > .split-text-root");
    if (!root) {
        root = document.createElement("div");
        root.className = "split-text-root";
        root.dataset.splitRoot = "true";
        while (el.firstChild) root.appendChild(el.firstChild);
        el.appendChild(root);
    }
    return root;
}

function unwrapSplitRoots() {
    document.querySelectorAll(".split-text-root[data-split-root]").forEach(root => {
        const host = root.parentElement;
        if (!host) return;
        while (root.firstChild) host.insertBefore(root.firstChild, root);
        root.remove();
    });
}

function cleanupOrphanSplitWrappers() {
    document.querySelectorAll(".split-parent").forEach(parent => {
        const host = parent.parentElement;
        if (!host) return;
        while (parent.firstChild) host.insertBefore(parent.firstChild, parent);
        parent.remove();
    });
}

function wrapSplitLineParents(lines) {
    lines.forEach(line => {
        if (line.parentElement?.classList.contains("split-parent")) return;
        const parent = document.createElement("div");
        parent.className = "split-parent";
        line.parentNode.insertBefore(parent, line);
        parent.appendChild(line);
    });
}

function splitElementAtCurrentWidth(el) {
    const root = ensureSplitRoot(el);
    forceReflow(el);
    forceReflow(root);

    const split = new SplitText(root, {
        type: "lines",
        linesClass: "split-child",
        reduceWhiteSpace: false,
    });
    wrapSplitLineParents(split.lines);
    split.__hostEl = el;
    splitInstances.push(split);
    return split;
}

function killAllSplitTweens() {
    splitTweens.forEach(tween => {
        tween.scrollTrigger?.kill();
        tween.kill();
    });
    splitTweens = [];
}

function revertAllSplitDom() {
    killAllSplitTweens();
    splitInstances.forEach(instance => {
        try {
            instance.revert();
        } catch (_) {}
    });
    splitInstances = [];
    cleanupOrphanSplitWrappers();
    unwrapSplitRoots();
    entranceSplits = null;
    pendingEntranceTextTimeline = null;
}

function revertSplitText({ resetRevealed = false } = {}) {
    if (resetRevealed) {
        getSplitTargets().forEach(el => {
            el.removeAttribute("data-split-revealed");
            el.classList.remove("split-text-pending");
        });
        revertAllSplitDom();
        const targets = getSplitTargets();
        gsap.killTweensOf(targets);
        targets.forEach(el => {
            gsap.set(el, { clearProps: "transform,opacity" });
            el.querySelectorAll(".split-child, .split-parent").forEach(node => {
                gsap.killTweensOf(node);
                gsap.set(node, { clearProps: "all" });
            });
            setSplitPending(el);
        });
        return;
    }

    const keepRevealedHost = host =>
        host instanceof Element && isSplitRevealed(host);

    killAllSplitTweens();

    splitInstances = splitInstances.filter(instance => {
        const host = instance.__hostEl;
        if (host && keepRevealedHost(host)) return true;
        try {
            instance.revert();
        } catch (_) {}
        return false;
    });

    const targets = getSplitTargets();
    gsap.killTweensOf(targets);
    targets.forEach(el => {
        if (keepRevealedHost(el)) return;
        gsap.set(el, { clearProps: "transform,opacity" });
        el.querySelectorAll(".split-child, .split-parent").forEach(node => {
            gsap.killTweensOf(node);
            gsap.set(node, { clearProps: "all" });
        });
        setSplitPending(el);
    });
}

async function reflowSplitTextWorker() {
    if (splitBooting) return;

    await whenLayoutReadyForSplit();

    const targets = getSplitTargets();
    if (!targets.length) return;

    if (!splitInstances.length && !targets.some(el => el.querySelector(".split-child"))) {
        if (!splitEntranceDone) return;
        requestSplitTextInit();
        return;
    }

    const revealedSet = new Set(targets.filter(isSplitRevealed));

    revertAllSplitDom();

    forceReflow(document.documentElement);
    const layoutWidth = window.innerWidth;

    targets.forEach(title => {
        const wasRevealed = revealedSet.has(title);

        showSplitHostForMeasure(title);
        forceReflow(title);

        const split = splitElementAtCurrentWidth(title);
        if (!split.lines.length) {
            markSplitRevealed(title);
            return;
        }

        if (wasRevealed) {
            settleSplitLines(split.lines);
            markSplitRevealed(title);
            return;
        }

        setSplitPending(title);
        const tween = animateSplitLines(split.lines, title);
        if (tween) splitTweens.push(tween);
    });

    splitLayoutWidth = layoutWidth;
    ScrollTrigger.refresh();
    settleVisibleSplitLines();
    ScrollTrigger.update();
}

async function initializeSplitTextWorker({ entrance = false } = {}) {
    if (entrance && splitEntranceDone) entrance = false;
    splitPlayEntrance = entrance;

    revertSplitText();

    await whenLayoutReadyForSplit();

    const headings = getSplitTargets().filter(el => !isSplitRevealed(el));

    headings.forEach(setSplitPending);
    await whenLayoutReadyForSplit();

    try {
        forceReflow(document.documentElement);
        const layoutWidth = window.innerWidth;

        const homeEntrance = splitPlayEntrance && isHomePage();

        if (splitPlayEntrance) {
            primeNavLinksForEntrance();
            if (homeEntrance) {
                prepareHomeEntranceSplits();
            } else {
                revealEntranceStashRoots();
            }
        }

        const entranceLineGroups = [];

        headings.forEach(title => {
            if (homeEntrance && isHomeEntranceExclusive(title)) return;

            const entranceTarget = splitPlayEntrance && isInInitialViewport(title);

            showSplitHostForMeasure(title);
            forceReflow(title);

            const split = splitElementAtCurrentWidth(title);
            if (!split.lines.length) {
                markSplitRevealed(title);
                return;
            }

            setSplitPending(title);

            if (entranceTarget && !homeEntrance && isNonHomeHeroSplitEl(title)) {
                primeSplitLines(split.lines);
                entranceLineGroups.push({ lines: split.lines, title });
                return;
            }

            const tween = animateSplitLines(split.lines, title);
            if (tween) splitTweens.push(tween);
        });

        if (splitPlayEntrance && entranceLineGroups.length && !homeEntrance) {
            const entranceTimeline = gsap.timeline({ paused: true });
            entranceLineGroups.forEach(({ lines, title }, index) => {
                entranceTimeline.fromTo(
                    lines,
                    { yPercent: 150, opacity: 0 },
                    {
                        ...splitRevealVisibleProps(),
                        onStart: () => {
                            showSplitHostForAnimation(title);
                        },
                        onComplete: () => finishSplitReveal(lines, title),
                    },
                    index * 0.08
                );
            });
            pendingEntranceTextTimeline = entranceTimeline;
            splitTweens.push(entranceTimeline);
        }

        splitLayoutWidth = layoutWidth;
        if (!splitPlayEntrance) {
            settleVisibleSplitLines();
        }
    } catch (err) {
        console.error("initializeSplitTextWorker failed", err);
    }
}

function playSplitRevealNow(tween) {
    const st = tween.scrollTrigger;
    const trigger = st?.trigger;
    if (!(trigger instanceof Element) || isSplitRevealed(trigger)) return;

    const lines = gsap.utils.toArray(tween.targets());
    if (!lines.length) return;

    st?.kill();
    tween.kill();

    showSplitHostForAnimation(trigger);
    gsap.fromTo(
        lines,
        { yPercent: 150, opacity: 0 },
        {
            ...splitRevealVisibleProps(),
            onComplete: () => finishSplitReveal(lines, trigger),
        }
    );
}

function settleVisibleSplitLines() {
    const revealY = window.innerHeight * 0.92;

    [...splitTweens].forEach(tween => {
        const st = tween.scrollTrigger;
        if (!st) return;

        const trigger = st.trigger;
        if (!trigger || !(trigger instanceof Element) || isSplitRevealed(trigger)) return;

        const rect = trigger.getBoundingClientRect();
        if (rect.top < revealY || st.progress > 0) {
            playSplitRevealNow(tween);
        }
    });
    ScrollTrigger.update();
}

function shouldReflowSplitForWidth(width) {
    if (!splitLayoutWidth) return true;
    return Math.abs(width - splitLayoutWidth) >= SPLIT_REFLOW_WIDTH_DELTA;
}

function scheduleSplitTextReflow() {
    clearTimeout(splitResizeTimer);
    splitResizeTimer = setTimeout(() => {
        const width = window.innerWidth;
        if (!shouldReflowSplitForWidth(width)) {
            return;
        }

        if (splitTextInitPromise) {
            splitTextInitPending = true;
            return;
        }

        splitTextInitPromise = reflowSplitTextWorker().finally(() => {
            splitTextInitPromise = null;
            if (splitTextInitPending) {
                splitTextInitPending = false;
                scheduleSplitTextReflow();
            }
        });
    }, 350);
}





/* ==============================================
       PAGE LOADING COVER
    ============================================== */


window.addEventListener("load", () => {
    const pageCover = document.getElementById("pagecover");
    if (!pageCover) return;
    pageCover.style.opacity = "0";
    pageCover.addEventListener(
        "transitionend",
        () => {
            pageCover.style.display = "none";
        },
        { once: true }
    );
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

    stashEntranceViewportContent();

    let entranceKickoff = false;
    const kickEntranceOnce = () => {
        if (entranceKickoff) return;
        entranceKickoff = true;
        void startEntranceAnimations();
    };

    gsap.to(".page-overlay-first", {
        height: "0dvh",
        duration: 1.1,
        delay: 0.1,
        ease: "expo.inOut",
        onUpdate() {
            if (this.progress() >= ENTRANCE_OVERLAY_TRIGGER_PROGRESS) {
                kickEntranceOnce();
            }
        },
        onComplete: kickEntranceOnce,
    });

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

    window.__aristoLenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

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
        if ((lastWidth > MOBILE_BREAKPOINT && currentWidth <= MOBILE_BREAKPOINT) || (lastWidth <= MOBILE_BREAKPOINT && currentWidth > MOBILE_BREAKPOINT)) {
            window.location.reload();
            return;
        }
        lastWidth = currentWidth;
        scheduleSplitTextReflow();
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
          .add(`(max-width: ${MOBILE_BREAKPOINT}px)`, () => {
              // Adjustments for mobile
              menuTimeline.to(".burger img", { y: -8, duration: 0.4, ease: "power3.inOut" }, 0);
              menuTimeline.to(menuBg, { backgroundColor: '#fff', duration: 0.5, ease: 'power2.inOut' }, 0);

          })
          .add(`(min-width: ${MOBILE_BREAKPOINT + 1}px)`, () => {
              // Adjustments for desktop
              menuTimeline.to(".burger img", { y: -2, duration: 0.5, ease: "power3.inOut" }, 0);
              menuTimeline.to(menuBg, { backgroundColor: '#fff', duration: 0.5, ease: 'power2.inOut' }, 0);
          });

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

class AboutInfiniteGallery {
    constructor(root) {
        this.root = root;
        this.container = root.querySelector(".about-gallery-wrapper, .slider-wrapper");
        if (!this.container) return;

        this.scrollX = 0;
        this.smoothScrollX = 0;
        this.totalWidth = 0;
        this.originalWidth = 0;
        this.isDragging = false;
        this.dragStartX = 0;
        this.lastPageScrollY = window.scrollY;
        this.pendingTouch = false;
        this.touchAxisLock = null;
        this.lastFrameTime = 0;
        this.touchDragListening = false;
        this.snapScrollPositions = [];
        this.isSnapping = false;
        this.willSnapOnEnd = false;
        this.wheelMultiplier = 0.85;
        this.dragMultiplier = 3;
        this.updateMotionSettings();

        this.onRootTouchMove = (e) => this.onDragMove(e);

        this.stripClones();
        this.originalItems = this.getOriginalItems();
        if (this.originalItems.length === 0) return;

        this.applySideMargins();
        this.cloneItems();
        this.calculateDimensions(true);
        this.bindEvents();
        this.animate();
        this.remeasureWhenReady();
        this.root.__aboutGalleryInstance = this;
    }

    getOriginalItems() {
        return Array.from(
            this.container.querySelectorAll(
                ".about-gallery-item:not([data-about-gallery-clone]), .slider-item:not([data-about-gallery-clone])"
            )
        );
    }

    remeasureWhenReady() {
        const imgs = this.originalItems.map((item) => item.querySelector("img")).filter(Boolean);
        Promise.all(
            imgs.map(
                (img) =>
                    img.complete
                        ? Promise.resolve()
                        : new Promise((resolve) => {
                              img.addEventListener("load", resolve, { once: true });
                              img.addEventListener("error", resolve, { once: true });
                          })
            )
        ).then(() => this.calculateDimensions());
        window.addEventListener("load", () => this.calculateDimensions(), { once: true });
    }

    stripClones() {
        this.container?.querySelectorAll("[data-about-gallery-clone]").forEach((node) => node.remove());
    }

    cloneItems() {
        const fragmentBefore = document.createDocumentFragment();
        const fragmentAfter = document.createDocumentFragment();
        this.originalItems.forEach((item) => {
            const cloneBefore = item.cloneNode(true);
            cloneBefore.setAttribute("data-about-gallery-clone", "true");
            cloneBefore.setAttribute("aria-hidden", "true");
            fragmentBefore.appendChild(cloneBefore);

            const cloneAfter = item.cloneNode(true);
            cloneAfter.setAttribute("data-about-gallery-clone", "true");
            cloneAfter.setAttribute("aria-hidden", "true");
            fragmentAfter.appendChild(cloneAfter);
        });
        this.container.insertBefore(fragmentBefore, this.container.firstChild);
        this.container.appendChild(fragmentAfter);
    }

    applySideMargins() {
        const vw = window.innerWidth / 100;
        const sideMargin = 4 * vw;
        this.container.style.paddingLeft = `${sideMargin}px`;
        this.container.style.paddingRight = `${sideMargin}px`;
    }

    calculateDimensions(isInitial = false) {
        const children = Array.from(this.container.children);
        const third = children.length / 3;
        if (third < 1) return;

        const prevOriginalWidth = this.originalWidth;
        const first = children[0];
        const midFirst = children[third];
        const last = children[children.length - 1];

        this.originalWidth = midFirst.offsetLeft - first.offsetLeft;
        this.totalWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft;
        if (this.originalWidth <= 0) return;

        if (isInitial || prevOriginalWidth <= 0) {
            this.scrollX = this.originalWidth;
            this.smoothScrollX = this.originalWidth;
        } else {
            let phase = this.scrollX - prevOriginalWidth;
            phase = ((phase % prevOriginalWidth) + prevOriginalWidth) % prevOriginalWidth;
            this.scrollX = this.originalWidth + phase;
            let smoothPhase = this.smoothScrollX - prevOriginalWidth;
            smoothPhase = ((smoothPhase % prevOriginalWidth) + prevOriginalWidth) % prevOriginalWidth;
            this.smoothScrollX = this.originalWidth + smoothPhase;
        }

        this.rebuildSnapPositions();
    }

    rebuildSnapPositions() {
        const children = Array.from(this.container.children);
        const third = children.length / 3;
        if (third < 1) {
            this.snapScrollPositions = [];
            return;
        }

        this.snapScrollPositions = children.slice(third, third * 2).map((item) => item.offsetLeft);
    }

    snapToNearestImage() {
        const snaps = this.snapScrollPositions;
        const originalWidth = this.originalWidth;
        if (!snaps.length || originalWidth <= 0) return;

        let best = this.scrollX;
        let bestDist = Infinity;

        for (const snap of snaps) {
            for (let wrap = -1; wrap <= 1; wrap++) {
                const candidate = snap + wrap * originalWidth;
                const dist = Math.abs(candidate - this.scrollX);
                if (dist < bestDist) {
                    bestDist = dist;
                    best = candidate;
                }
            }
        }

        this.scrollX = best;
        this.handleInfiniteScroll();
        this.isSnapping = true;
    }

    isInViewport() {
        const rect = this.root.getBoundingClientRect();
        const vh = window.innerHeight;
        const leadBefore = vh * 0.38;
        const leadAfter = vh * 0.22;
        return rect.bottom > -leadAfter && rect.top < vh + leadBefore;
    }

    updateMotionSettings() {
        const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
        this.touchScrollSync = isMobile;
        this.lerp = 0.06;
        this.scrollLerp = 0.22;
        this.dragLerp = 0.18;
        this.snapLerp = 0.12;
        this.touchScrollMultiplier = 0.55;
    }

    getPageScrollY() {
        const lenis = window.__aristoLenis;
        if (lenis && typeof lenis.scroll === "number") return lenis.scroll;
        return window.scrollY;
    }

    bindEvents() {
        this.onWheel = (e) => this.handleWheel(e);
        window.addEventListener("wheel", this.onWheel, { passive: true });

        window.addEventListener("resize", () => {
            this.updateMotionSettings();
            this.lastPageScrollY = this.getPageScrollY();
            this.stripClones();
            this.originalItems = this.getOriginalItems();
            this.cloneItems();
            this.applySideMargins();
            this.calculateDimensions();
        });

        this.root.addEventListener("mousedown", (e) => this.onDragStart(e));
        window.addEventListener("mousemove", (e) => this.onDragMove(e));
        window.addEventListener("mouseup", () => this.onDragEnd());
        this.root.addEventListener("touchstart", (e) => this.onDragStart(e), { passive: true });
        this.root.addEventListener("touchend", () => this.onDragEnd());
        this.root.addEventListener("touchcancel", () => this.onDragEnd());
    }

    handleInfiniteScroll() {
        const originalWidth = this.originalWidth;
        const maxX = this.totalWidth - originalWidth;
        if (originalWidth <= 0) return;

        while (this.scrollX < 0) {
            this.scrollX += originalWidth;
            this.smoothScrollX += originalWidth;
        }
        while (this.scrollX > maxX) {
            this.scrollX -= originalWidth;
            this.smoothScrollX -= originalWidth;
        }
    }

    handleWheel(e) {
        if (!this.isInViewport()) return;
        if (e.target.closest("button, input, textarea, select")) return;

        this.scrollX += e.deltaY * this.wheelMultiplier;
        this.handleInfiniteScroll();
    }

    syncScrollFromPage() {
        if (!this.touchScrollSync || this.isDragging || this.pendingTouch) return;

        const scrollY = this.getPageScrollY();
        if (this.isInViewport()) {
            const deltaY = scrollY - this.lastPageScrollY;
            if (deltaY !== 0) {
                this.scrollX += deltaY * this.touchScrollMultiplier;
                this.handleInfiniteScroll();
            }
        }
        this.lastPageScrollY = scrollY;
    }

    enableTouchDrag() {
        if (this.touchDragListening) return;
        this.root.addEventListener("touchmove", this.onRootTouchMove, { passive: false });
        this.touchDragListening = true;
    }

    disableTouchDrag() {
        if (!this.touchDragListening) return;
        this.root.removeEventListener("touchmove", this.onRootTouchMove);
        this.touchDragListening = false;
    }

    onDragStart(e) {
        this.isSnapping = false;
        this.willSnapOnEnd = false;

        const touch = e.touches?.[0];
        if (touch) {
            this.pendingTouch = true;
            this.touchAxisLock = null;
            this.isDragging = false;
            this.touchStartX = touch.clientX;
            this.dragStartX = touch.clientX;
            this.touchStartY = touch.clientY;
            this.enableTouchDrag();
            return;
        }

        this.isDragging = true;
        this.willSnapOnEnd = true;
        this.dragStartX = e.clientX;
        this.root.style.cursor = "grabbing";
    }

    onDragMove(e) {
        const touch = e.touches?.[0];
        if (touch && this.pendingTouch) {
            const deltaX = touch.clientX - this.touchStartX;
            const deltaY = touch.clientY - this.touchStartY;
            if (!this.touchAxisLock) {
                if (Math.abs(deltaX) < 6 && Math.abs(deltaY) < 6) return;
                this.touchAxisLock = Math.abs(deltaX) > Math.abs(deltaY) ? "x" : "y";
                if (this.touchAxisLock === "y") {
                    this.pendingTouch = false;
                    this.disableTouchDrag();
                    return;
                }
                this.pendingTouch = false;
                this.isDragging = true;
                this.willSnapOnEnd = true;
                this.dragStartX = touch.clientX;
                this.root.style.touchAction = "none";
                this.root.style.cursor = "grabbing";
            }
        }

        if (!this.isDragging) return;
        const x = e.clientX ?? touch?.clientX;
        if (x == null) return;
        if (e.cancelable && e.type === "touchmove" && this.touchAxisLock === "x") e.preventDefault();
        const deltaX = x - this.dragStartX;
        this.dragStartX = x;
        this.scrollX -= deltaX * this.dragMultiplier;
        this.handleInfiniteScroll();
    }

    onDragEnd() {
        const shouldSnap = this.willSnapOnEnd;

        this.isDragging = false;
        this.pendingTouch = false;
        this.touchAxisLock = null;
        this.willSnapOnEnd = false;
        this.disableTouchDrag();
        this.lastPageScrollY = this.getPageScrollY();
        this.root.style.touchAction = "";
        this.root.style.cursor = "";

        if (shouldSnap) this.snapToNearestImage();
    }

    animate(time = 0) {
        if (!this.lastFrameTime) this.lastFrameTime = time;
        const dt = Math.min(time - this.lastFrameTime, 50);
        this.lastFrameTime = time;

        this.syncScrollFromPage();

        let motionLerp = this.lerp;
        if (this.isDragging) {
            motionLerp = this.dragLerp;
        } else if (this.isSnapping) {
            motionLerp = this.snapLerp;
        } else if (this.touchScrollSync && !this.pendingTouch) {
            motionLerp = this.scrollLerp;
        }
        const lerpFactor = 1 - Math.exp(-motionLerp * 60 * (dt / 1000));
        this.smoothScrollX += (this.scrollX - this.smoothScrollX) * lerpFactor;
        if (this.isSnapping && Math.abs(this.scrollX - this.smoothScrollX) < 0.2) {
            this.smoothScrollX = this.scrollX;
            this.isSnapping = false;
        }
        this.container.style.transform = `translateX(${-this.smoothScrollX}px)`;
        requestAnimationFrame((t) => this.animate(t));
    }
}

// ✅ INIT sliders
document.querySelectorAll(".slider").forEach((el) => {
    if (el.closest(".about-slider")) return;
    new DragScroll(el, ".slider-wrapper", ".slider-item");
});

document.querySelectorAll(".about-slider").forEach((el) => {
    new AboutInfiniteGallery(el);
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

      if (gallery && slides.length > 0) {
          let currentIndex = 0;
          let slideInterval;

          function showSlide(index) {
              const slideWidth = slides[0].clientWidth;
              gsap.to(gallery, {
                  duration: 2.4,
                  x: -index * slideWidth + "px",
                  ease: "expo.inOut",
                  onComplete: () => {
                      if (index === slides.length - 1) {
                          gsap.set(gallery, { x: 0 });
                          currentIndex = 0;
                      }
                  }
              });
              currentIndex = index;
          }

          function nextSlide() {
              currentIndex = (currentIndex + 1) % slides.length;
              showSlide(currentIndex);
          }

          function startAutoSlide() {
              slideInterval = setInterval(() => {
                  nextSlide();
              }, 2500);
          }

          showSlide(currentIndex);
          startAutoSlide();
      }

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

    if (window.innerWidth <= MOBILE_BREAKPOINT) {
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

/* ==============================================
  About — Modulnova marquee (strip or Webflow inner)
============================================== */

(function () {
    function getMarqueeLoopSeconds(el) {
        const section =
            el.closest(".modulnova-section") || document.querySelector(".modulnova-section");
        if (!section) return 10;
        const raw = getComputedStyle(section).getPropertyValue("--modulnova-marquee-duration").trim();
        const seconds = parseFloat(raw);
        return Number.isFinite(seconds) && seconds > 0 ? seconds : 10;
    }

    function createMarqueeRunner({ measurePeriod, applyPosition, loopSeconds }) {
        let periodPx = 0;
        let pos = 0;
        let lastTime = 0;
        let rafId = 0;

        const tick = (time) => {
            if (!lastTime) lastTime = time;
            const dt = Math.min(time - lastTime, 50);
            lastTime = time;

            if (periodPx > 0) {
                pos -= (periodPx / (loopSeconds * 1000)) * dt;
                while (pos <= -periodPx) pos += periodPx;
                applyPosition(pos);
            }

            rafId = requestAnimationFrame(tick);
        };

        const start = () => {
            cancelAnimationFrame(rafId);
            periodPx = measurePeriod();
            if (!periodPx) return false;
            lastTime = 0;
            rafId = requestAnimationFrame(tick);
            return true;
        };

        const realign = () => {
            const progress = periodPx ? pos / periodPx : 0;
            periodPx = measurePeriod();
            if (periodPx) {
                pos = progress * periodPx;
                while (pos <= -periodPx) pos += periodPx;
                applyPosition(pos);
            }
        };

        return { start, realign };
    }

    function bindResizeObserver(el, realign) {
        if ("ResizeObserver" in window) {
            new ResizeObserver(() => realign()).observe(el);
        } else {
            let resizeTimer;
            window.addEventListener("resize", () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(realign, 120);
            });
        }
    }

    function whenImagesReady(container, callback) {
        const imgs = container.querySelectorAll("img");
        if (!imgs.length) {
            callback();
            return;
        }
        Promise.all(
            [...imgs].map(
                (img) =>
                    new Promise((resolve) => {
                        if (img.complete) resolve();
                        else {
                            img.addEventListener("load", resolve, { once: true });
                            img.addEventListener("error", resolve, { once: true });
                        }
                    })
            )
        ).then(callback);
    }

    function readCssLengthPx(scope, varName) {
        const probe = document.createElement("div");
        probe.style.cssText = `position:absolute;left:-9999px;top:0;width:var(${varName});height:1px;visibility:hidden;pointer-events:none;`;
        scope.appendChild(probe);
        const px = probe.getBoundingClientRect().width;
        probe.remove();
        return px;
    }

    function measureStripMarqueePeriod(strip) {
        const section =
            strip.closest(".modulnova-section") || document.querySelector(".modulnova-section");
        if (section) {
            const fromToken = readCssLengthPx(section, "--modulnova-marquee-period");
            if (fromToken > 0) return fromToken;
        }
        const size = getComputedStyle(strip).backgroundSize.split(" ")[0];
        const parsed = parseFloat(size);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }

    function startMarqueeWhenReady(runner, el, onStarted) {
        let tries = 0;
        const attempt = () => {
            if (runner.start()) {
                onStarted();
                return;
            }
            if (tries++ < 120) requestAnimationFrame(attempt);
        };

        whenImagesReady(el, attempt);
        attempt();
    }

    /** Match about.html: one strip + background tile loop (not img flex). */
    function upgradeWebflowMarqueeToStrip(marquee) {
        const inner = marquee.querySelector(".marquee-inner");
        if (!inner) return null;

        const strip = document.createElement("div");
        strip.className = "modulnova-marquee-strip";
        strip.setAttribute("role", "img");
        strip.setAttribute("aria-label", "Modulnova");
        inner.replaceWith(strip);
        marquee.setAttribute("dir", "ltr");
        return strip;
    }

    function initModulnovaMarqueeStrip(strip) {
        const loopSeconds = getMarqueeLoopSeconds(strip);
        const runner = createMarqueeRunner({
            loopSeconds,
            measurePeriod: () => measureStripMarqueePeriod(strip),
            applyPosition: (pos) => {
                strip.style.backgroundPosition = `${pos}px center`;
            },
        });

        bindResizeObserver(strip, runner.realign);
        startMarqueeWhenReady(runner, strip, () => {
            strip.dataset.marqueeInit = "1";
        });
    }

    function initModulnovaMarquee() {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let strip = document.querySelector(".modulnova-marquee-strip");
        if (!strip) {
            const marquee = document.querySelector(".modulnova-section .marquee");
            if (marquee && marquee.querySelector(".marquee-inner")) {
                strip = upgradeWebflowMarqueeToStrip(marquee);
            }
        }

        if (!strip || strip.dataset.marqueeInit === "1") return;
        initModulnovaMarqueeStrip(strip);
    }

    if (document.readyState === "complete") initModulnovaMarquee();
    else window.addEventListener("load", initModulnovaMarquee, { once: true });
})();







