(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  function initMenu() {
    const button = document.querySelector(".menu-button");
    const menu = document.querySelector(".mobile-menu");
    if (!button || !menu) return;
    const close = () => {
      button.classList.remove("is-open");
      menu.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open navigation");
      document.body.style.overflow = "";
    };
    button.addEventListener("click", () => {
      const open = !button.classList.contains("is-open");
      button.classList.toggle("is-open", open);
      menu.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      document.body.style.overflow = open ? "hidden" : "";
    });
    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", close));
  }

  function initCursor() {
    const cursor = document.querySelector(".custom-cursor");
    if (!cursor || !finePointer) return;
    window.addEventListener("mousemove", (event) => {
      cursor.style.setProperty("--cursor-x", event.clientX + "px");
      cursor.style.setProperty("--cursor-y", event.clientY + "px");
      cursor.classList.add("is-visible");
    });
    document.addEventListener("mouseover", (event) => {
      const target = event.target.closest && event.target.closest("[data-cursor]");
      cursor.dataset.mode = target ? target.dataset.cursor || "" : "";
    });
    document.documentElement.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
  }

  function initHomeReveal() {
    const elements = Array.from(document.querySelectorAll("[data-home-reveal]"));
    if (!elements.length) return;
    document.documentElement.classList.add("home-motion-ready");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10%", threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
  }

  function animateFollowingSection(sweep) {
    const follow = sweep.nextElementSibling;
    if (reducedMotion || !follow || !follow.classList.contains("motif-follow") || follow.dataset.motionPlayed === "true" || !follow.animate) return;
    follow.dataset.motionPlayed = "true";
    const fromRight = sweep.matches(".motif-sweep--orbit, .motif-sweep--sun, .motif-sweep--ribbon");
    const direction = fromRight ? 1 : -1;
    follow.animate([
      { opacity: 0.22, transform: "translate3d(" + direction * 22 + "px,32px,0) scale(.988)" },
      { opacity: 1, transform: "translate3d(0,0,0) scale(1)" }
    ], { duration: 1350, easing: "cubic-bezier(.16,1,.3,1)" });
    const selector = ".section-heading > *,.project-card,.note-card,.client-list > div,.manifesto > *,.gallery-item,.capstone-set__grid figure,.editorial-slideshow__heading > *,.editorial-slideshow__stage,.editorial-slideshow__rail,.challenge-grid > *,.capstone-challenge-grid > *,.process-grid article,.outcome-grid > *,.about-details article,.contact-details > div";
    follow.querySelectorAll(selector).forEach((piece, index) => {
      const side = (index % 2 === 0 ? 1 : -1) * direction;
      piece.animate([
        { opacity: 0.12, transform: "translate3d(" + side * (34 + Math.min(index, 7) * 4) + "px," + (18 + Math.min(index, 7) * 3) + "px,0) scale(.972)" },
        { opacity: 1, transform: "translate3d(0,0,0) scale(1)" }
      ], { duration: 1050 + Math.min(index, 6) * 55, delay: 120 + index * 85, easing: "cubic-bezier(.16,1,.3,1)" });
    });
  }

  function initMotifs() {
    const sweeps = Array.from(document.querySelectorAll("[data-motif-sweep]"));
    if (!sweeps.length) return;
    document.documentElement.classList.add("motif-motion-ready");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      sweeps.forEach((sweep) => sweep.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        animateFollowingSection(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -5%", threshold: 0.18 });
    sweeps.forEach((sweep) => observer.observe(sweep));
  }

  function initWorkGrid() {
    const grid = document.querySelector(".reorderable-work-grid");
    if (!grid) return;
    const original = Array.from(grid.children);
    let active = null;
    let selected = null;
    const reset = document.querySelector(".work-grid-tools button");

    const spotlight = (item) => {
      grid.classList.toggle("has-spotlight", Boolean(item));
      grid.querySelectorAll(".reorderable-work-item").forEach((node) => node.classList.toggle("is-spotlight", node === item));
    };
    grid.querySelectorAll(".reorderable-work-item").forEach((item) => {
      item.addEventListener("pointerenter", () => spotlight(item));
      item.addEventListener("pointerleave", () => spotlight(selected));
      const note = item.querySelector(".note-card");
      if (note) note.addEventListener("click", () => {
        selected = selected === item ? null : item;
        note.setAttribute("aria-pressed", String(selected === item));
        spotlight(selected);
      });
      const handle = item.querySelector(".reorder-handle");
      if (!handle) return;
      handle.addEventListener("dragstart", (event) => {
        active = item;
        item.classList.add("is-dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "move");
      });
      handle.addEventListener("dragend", () => {
        if (active) active.classList.remove("is-dragging");
        active = null;
      });
      item.addEventListener("dragover", (event) => {
        event.preventDefault();
        if (!active || active === item) return;
        const bounds = item.getBoundingClientRect();
        const after = event.clientY > bounds.top + bounds.height / 2;
        grid.insertBefore(active, after ? item.nextSibling : item);
      });
    });
    if (reset) reset.addEventListener("click", () => {
      original.forEach((item) => grid.appendChild(item));
      selected = null;
      spotlight(null);
      grid.querySelectorAll(".note-card").forEach((note) => note.setAttribute("aria-pressed", "false"));
    });
  }

  function initSlideshow() {
    document.querySelectorAll(".editorial-slideshow").forEach((slideshow) => {
      const stageImage = slideshow.querySelector(".editorial-slideshow__image");
      const count = slideshow.querySelector(".editorial-slideshow__count");
      const thumbs = Array.from(slideshow.querySelectorAll(".editorial-slideshow__rail button"));
      const controls = slideshow.querySelectorAll(".editorial-slideshow__controls button");
      if (!stageImage || !thumbs.length) return;
      let active = 0;
      const show = (index) => {
        active = (index + thumbs.length) % thumbs.length;
        const image = thumbs[active].querySelector("img");
        stageImage.src = image.src;
        stageImage.alt = "Bright Future editorial page " + (active + 1);
        if (count) count.textContent = String(active + 1).padStart(2, "0") + " / " + String(thumbs.length).padStart(2, "0");
        thumbs.forEach((thumb, i) => {
          thumb.classList.toggle("is-active", i === active);
          thumb.setAttribute("aria-pressed", String(i === active));
        });
        stageImage.animate && stageImage.animate([{ opacity: 0.35, transform: "translateY(8px) scale(.995)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "ease-out" });
      };
      thumbs.forEach((thumb, index) => thumb.addEventListener("click", () => show(index)));
      if (controls[0]) controls[0].addEventListener("click", () => show(active - 1));
      if (controls[1]) controls[1].addEventListener("click", () => show(active + 1));
    });
  }

  function initDraggableVisual(selector) {
    const visual = document.querySelector(selector);
    if (!visual) return;
    const isAbout = visual.classList.contains("about-visual");
    const moveTargets = visual.querySelectorAll(isAbout ? ".about-motif,.about-image" : ".resume-motif,.resume-sheet");
    let drag = null;
    const setDepth = (event) => {
      const bounds = visual.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      if (isAbout) {
        visual.style.setProperty("--about-x-soft", x * 4 + "px"); visual.style.setProperty("--about-y-soft", y * 4 + "px");
        visual.style.setProperty("--about-x-mid", x * 10 + "px"); visual.style.setProperty("--about-y-mid", y * 8 + "px");
        visual.style.setProperty("--about-x-deep", x * 18 + "px"); visual.style.setProperty("--about-y-deep", y * 14 + "px");
        visual.style.setProperty("--about-x-reverse", x * -15 + "px"); visual.style.setProperty("--about-y-reverse", y * -11 + "px");
      } else {
        visual.style.setProperty("--resume-x-soft", x * 5 + "px"); visual.style.setProperty("--resume-y-soft", y * 5 + "px");
        visual.style.setProperty("--resume-x-deep", x * 18 + "px"); visual.style.setProperty("--resume-y-deep", y * 14 + "px");
        visual.style.setProperty("--resume-x-reverse", x * -12 + "px"); visual.style.setProperty("--resume-y-reverse", y * -10 + "px");
      }
    };
    moveTargets.forEach((target) => target.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse") return;
      drag = { target, id: event.pointerId, startX: event.clientX, startY: event.clientY, x: Number(target.dataset.dragX || 0), y: Number(target.dataset.dragY || 0) };
      target.setPointerCapture(event.pointerId);
      target.classList.add("is-dragging");
      event.preventDefault();
    }));
    visual.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      if (!drag) return setDepth(event);
      const limitX = isAbout ? 72 : 82;
      const limitY = isAbout ? 60 : 68;
      const x = Math.max(-limitX, Math.min(limitX, drag.x + event.clientX - drag.startX));
      const y = Math.max(-limitY, Math.min(limitY, drag.y + event.clientY - drag.startY));
      drag.target.dataset.dragX = x; drag.target.dataset.dragY = y;
      drag.target.style.setProperty("--drag-x", x + "px"); drag.target.style.setProperty("--drag-y", y + "px");
    });
    const stop = (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      drag.target.classList.remove("is-dragging");
      drag = null;
    };
    visual.addEventListener("pointerup", stop);
    visual.addEventListener("pointercancel", stop);
    if (reducedMotion || !("IntersectionObserver" in window)) visual.classList.add("is-visible");
    else {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        visual.classList.add("is-visible");
        observer.disconnect();
      }, { rootMargin: "0px 0px -8%", threshold: 0.14 });
      observer.observe(visual);
    }
  }

  function initKineticLayer(selector, personal) {
    const layer = document.querySelector(selector);
    if (!layer || reducedMotion) return;
    let pointerX = 0, pointerY = 0, frame = 0;
    const prefix = personal ? "personal" : "kinetic";
    const update = () => {
      frame = 0;
      const scroll = window.scrollY;
      const values = personal
        ? [Math.sin(scroll / 280) * 92 + pointerX * 30, Math.cos(scroll / 360) * 68 + pointerY * 24, Math.sin(scroll / 450) * 13, Math.cos(scroll / 330) * 104 - pointerX * 38, Math.sin(scroll / 260) * 84 - pointerY * 34, Math.cos(scroll / 390) * 18, Math.sin(scroll / 220) * 70 + pointerX * 20, Math.cos(scroll / 300) * 106 - pointerY * 28]
        : [Math.sin(scroll / 330) * 88 + pointerX * 34, Math.cos(scroll / 410) * 68 + pointerY * 26, Math.sin(scroll / 520) * 14, Math.cos(scroll / 290) * 108 - pointerX * 42, Math.sin(scroll / 370) * 82 - pointerY * 31, Math.cos(scroll / 460) * 18, Math.sin(scroll / 240) * 64 + pointerX * 22, Math.cos(scroll / 310) * 112 - pointerY * 38];
      layer.style.setProperty("--" + prefix + "-a-x", values[0] + "px"); layer.style.setProperty("--" + prefix + "-a-y", values[1] + "px"); layer.style.setProperty("--" + prefix + "-a-r", values[2] + "deg");
      layer.style.setProperty("--" + prefix + "-b-x", values[3] + "px"); layer.style.setProperty("--" + prefix + "-b-y", values[4] + "px"); layer.style.setProperty("--" + prefix + "-b-r", values[5] + "deg");
      layer.style.setProperty("--" + prefix + "-c-x", values[6] + "px"); layer.style.setProperty("--" + prefix + "-c-y", values[7] + "px");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("pointermove", (event) => { pointerX = event.clientX / innerWidth - 0.5; pointerY = event.clientY / innerHeight - 0.5; schedule(); }, { passive: true });
    update();
  }

  function initVideos() {
    document.querySelectorAll("video").forEach((video) => {
      video.muted = true;
      const play = video.play();
      if (play && play.catch) play.catch(() => {});
    });
  }

  initMenu();
  initCursor();
  initHomeReveal();
  initMotifs();
  initWorkGrid();
  initSlideshow();
  initDraggableVisual(".about-visual");
  initDraggableVisual(".resume-visual");
  initKineticLayer(".project-kinetic-layer", false);
  initKineticLayer(".personal-page-motion", true);
  initVideos();
})();
