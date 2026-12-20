// The order in the HTML is the default gallery. Add a data-priority to a project to feature it in Production.
(() => {
  const hasHover = matchMedia("(hover:hover)");

  const $ = (sel) => document.querySelector(sel);
  const gallery = $(".worklist"),
    controls = $(".shelf-controls"),
    range = $(".seek input"),
    marker = $(".moving"),
    left = $(".prev"),
    right = $(".next");
  const motion = matchMedia("(prefers-reduced-motion: reduce)"),
    phone = matchMedia("(max-width: 540px)");
  let resetId = 0,
    sliding = false,
    resetting = false,
    raf = 0;
  function tint(val) {
    clearTimeout(resetId);
    const hue = String(val);
    document.body.dataset.hue = ["1", "2", "3", "4"].includes(hue) ? hue : "0";
  }
  const order = () => Array.from(gallery.children);
  function center() {
    const g = gallery.getBoundingClientRect(),
      c = g.left + g.width * 0.5;
    let closest,
      delta = Infinity;
    if (gallery.scrollLeft < 1) return gallery.firstElementChild;
    if (gallery.scrollLeft + gallery.clientWidth > gallery.scrollWidth - 1) return gallery.lastElementChild;
    for (const el of order()) {
      const a = el.getBoundingClientRect(),
        d = Math.abs(a.left + a.width * 0.5 - c);
      if (d < delta) {
        closest = el;
        delta = d;
      }
    }
    return closest;
  }
  function stops() {
    const limit = gallery.scrollWidth - gallery.clientWidth;
    const x = gallery.getBoundingClientRect().left;
    const snapPoints = order().map((node) => {
      let rect = node.getBoundingClientRect();
      const pos =
        gallery.scrollLeft + rect.left - x - (phone.matches ? (gallery.clientWidth - rect.width) / 2 : 0);
      return Math.max(0, Math.min(Math.round(pos), limit));
    });
    return [...new Set([0, ...snapPoints, limit])].sort((a, b) => a - b);
  }
  function jump(x, immediate = false) {
    gallery.scrollTo({ left: x, behavior: immediate || motion.matches ? "instant" : "smooth" });
  }
  function go(dir) {
    const vals = stops(),
      x = gallery.scrollLeft;
    const target = dir > 0 ? vals.find((v) => v > x + 2) : vals.reverse().find((v) => v < x - 2);
    if (target != null) jump(target);
  }
  function sync() {
    const max = gallery.scrollWidth - gallery.clientWidth;
    controls.hidden = max < 2;
    if (controls.hidden) return;
    const width = $(".seek").clientWidth,
      w = (gallery.clientWidth / gallery.scrollWidth) * width;
    const t = Math.min(1, Math.max(0, gallery.scrollLeft / Math.max(1, max)));
    marker.style.width = w + "px";
    marker.style.left = (width - w) * t + "px";
    range.style.setProperty("--handle", w + "px");
    if (!sliding) range.value = Math.round(t * 1000);
    range.setAttribute("aria-valuetext", Math.round(t * 100) + "%");
    left.disabled = gallery.scrollLeft < 2;
    right.disabled = gallery.scrollLeft > max - 2;
  }
  function measure() {
    gallery.classList.toggle("many", gallery.children.length > 3);
    document.body.style.setProperty("--intro-height", gallery.getBoundingClientRect().top + scrollY + "px");
    sync();
  }
  left.addEventListener("click", () => go(-1));
  right.addEventListener("click", () => go(1));
  function stopDrag() {
    if (!sliding) return;
    sliding = false;
    const x = gallery.scrollLeft,
      target = stops().reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    gallery.classList.remove("dragging");
    jump(target);
    sync();
  }
  range.addEventListener("pointerdown", () => {
    sliding = true;
    gallery.classList.add("dragging");
  });
  range.addEventListener("input", () => {
    jump(((gallery.scrollWidth - gallery.clientWidth) * Number(range.value)) / 1000, true);
    sync();
  });
  range.addEventListener("keydown", (e) => {
    if (
      !["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "PageUp", "PageDown", "End", "Home"].includes(
        e.key
      )
    )
      return;
    e.preventDefault();
    if (e.key === "End" || e.key === "Home") jump(e.key === "End" ? gallery.scrollWidth : 0);
    else go(["ArrowLeft", "ArrowDown", "PageDown"].includes(e.key) ? -1 : 1);
  });
  range.addEventListener("change", stopDrag);
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  gallery.addEventListener(
    "scroll",
    () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        sync();
        if (
          !resetting &&
          (phone.matches ||
            !hasHover.matches ||
            (!gallery.matches(":hover") && !gallery.matches(":focus-within")))
        )
          tint(center()?.dataset.number || 0);
      });
    },
    { passive: true }
  );
  function returnHome() {
    clearTimeout(resetId);
    resetId = setTimeout(() => {
      if (!gallery.contains(document.activeElement)) tint(0);
    }, 260);
  }
  gallery.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const item = e.target.closest("article");
    if (item) tint(item.dataset.number);
  });
  gallery.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") returnHome();
  });
  gallery.addEventListener("focusin", (e) => {
    const item = e.target.closest("article");
    if (item) tint(item.dataset.number);
  });
  gallery.addEventListener("focusout", returnHome);
  gallery.addEventListener("pointerdown", (e) => {
    const item = e.target.closest("article");
    if (item) tint(item.dataset.number);
  });
  gallery.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const cards = order(),
      idx = cards.indexOf(e.target.closest("article"));
    const nxt =
      e.key === "Home" ? 0 : e.key === "End" ? cards.length - 1 : idx + (e.key === "ArrowLeft" ? -1 : 1);
    if (!cards[nxt]) return;
    e.preventDefault();
    const node = cards[nxt];
    node.querySelector(".project").focus({ preventScroll: true });
    const rect = node.getBoundingClientRect(),
      bounds = gallery.getBoundingClientRect();
    if (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)
      node.scrollIntoView({
        block: "nearest",
        inline: phone.matches ? "center" : "nearest",
        behavior: motion.matches ? "instant" : "smooth",
      });
  });
  function resetShelf() {
    resetting = true;
    tint(
      !hasHover.matches && document.body.dataset.view !== "work"
        ? gallery.firstElementChild?.dataset.number
        : 0
    );
    jump(0, true);
    measure();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        resetting = false;
        sync();
      })
    );
  }

  const filters = [...document.querySelectorAll("[data-filter]")];
  const originals = order();
  const language = $(".locale"),
    other = language.getAttribute("href");
  const selected = () =>
    ["production", "design"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "work";
  // Keep the gallery filter separate from the chapter a visitor opens in a project.
  const projectLinks = [...document.querySelectorAll(".worklist a[href], #perspective a[href]")]
    .filter((a) => a.getAttribute("href").split("#")[0].endsWith(".html"))
    .map((a) => [a, a.getAttribute("href").split("#")[0], a.hash]);
  function view(mode) {
    document.body.dataset.view = mode;
    const section = mode === "work" ? "" : "#" + mode;
    language.setAttribute("href", other + section);
    const source = section ? "?from=" + mode : "";
    for (const [link, page, chapter] of projectLinks) {
      link.setAttribute("href", page + source + (chapter || section));
    }
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === mode)));
    const projects = [...originals];
    if (mode === "production")
      projects.sort((a, b) => Number(b.dataset.priority || 0) - Number(a.dataset.priority || 0));
    projects.forEach((art, i) => {
      if (gallery.children[i] !== art) gallery.insertBefore(art, gallery.children[i]);
    });
    resetShelf();
  }
  filters.forEach((b) =>
    b.addEventListener("click", () => {
      const mode = b.dataset.filter;
      const h = mode === "work" ? "" : "#" + mode;
      if (location.hash !== h) history.replaceState(null, "", location.pathname + location.search + h);
      view(mode);
    })
  );
  window.addEventListener("hashchange", () => view(selected()));
  const observer = new ResizeObserver(measure);
  observer.observe($("main"));
  observer.observe(gallery);
  view(selected());
  document.fonts.ready.then(measure);
})();
