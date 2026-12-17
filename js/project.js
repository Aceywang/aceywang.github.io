(() => {
  "use strict";
  const zh = document.documentElement.lang.startsWith("zh");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const nav = document.querySelector(".jumpbar");
  const sections = [...document.querySelectorAll("main>.part")];
  const routes = [...nav.querySelectorAll("a")];
  const targets = new Map();
  function updateNav() {
    nav.classList.toggle("on", nav.getBoundingClientRect().top <= 1);
    const pos = scrollY + nav.offsetHeight + Math.min(180, innerHeight * 0.26);
    const last = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const active = last ? sections.at(-1) : sections.findLast((s) => s.offsetTop <= pos);
    for (const a of routes) {
      if (active && a.hash === "#" + active.id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  let ticket;
  addEventListener(
    "scroll",
    () => {
      if (!ticket)
        ticket = requestAnimationFrame(() => {
          ticket = null;
          updateNav();
        });
    },
    { passive: true }
  );
  addEventListener("resize", updateNav);
  addEventListener("load", updateNav);
  updateNav();

  // All scenes share one player. No third-party request until the visitor asks to watch.
  function setupReel() {
    const links = window.SITE_LINKS || {};
    const bv = zh && String(links.bilibili || "").match(/BV[A-Za-z0-9]{10}/)?.[0];
    const id = String(links.youtube || "").match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/
    )?.[1];
    const source = bv ? "Bilibili" : "YouTube";
    const href = bv ? "https://www.bilibili.com/video/" + bv : "https://youtu.be/" + id;
    const direct = document.querySelector("[data-link=video]");
    const hero = document.querySelector("#showreel");
    const cover = hero.querySelector(".reel");
    const chapters = document.querySelectorAll(".chapters button");
    let restore = null;
    let current = null;
    if (id || bv) {
      direct.href = href;
      direct.firstChild.textContent = source + " ";
    } else {
      cover.disabled = true;
      direct.hidden = true;
      document
        .querySelectorAll(".chapters,.actions [data-seek],.scene-watch")
        .forEach((el) => (el.hidden = true));
    }
    function play(host, title, start, end) {
      const frame = document.createElement("iframe");
      frame.title = title;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      const remote = new URL(
        bv ? "https://player.bilibili.com/player.html" : "https://www.youtube-nocookie.com/embed/" + id
      );
      if (bv) {
        remote.search = new URLSearchParams({ bvid: bv, autoplay: 1, danmaku: 0, high_quality: 1, t: start });
      } else {
        remote.search = new URLSearchParams({
          rel: 0,
          autoplay: 1,
          playsinline: 1,
          start,
          cc_load_policy: 1,
        });
        if (end) remote.searchParams.set("end", end);
      }
      frame.src = remote.href;
      host.append(frame);
      current = host;
      return frame;
    }
    for (const b of document.querySelectorAll("[data-seek]")) {
      b.addEventListener("click", () => {
        restore?.();
        const start = Number(b.dataset.seek);
        const label = cover.getAttribute("aria-label");
        cover.hidden = true;
        const frame = play(hero, label, start);
        for (const tab of chapters) tab.setAttribute("aria-pressed", String(+tab.dataset.seek === start));
        restore = () => {
          frame.remove();
          cover.hidden = false;
          current = null;
          for (const tab of chapters) tab.removeAttribute("aria-pressed");
          restore = null;
        };
        if (b === cover) frame.focus({ preventScroll: true });
        const rect = hero.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > innerHeight)
          hero.scrollIntoView({ block: "center", behavior: motion.matches ? "instant" : "smooth" });
      });
    }
    for (const group of document.querySelectorAll(".plans")) {
      const viewer = group.querySelector(".viewer");
      const atlas = !!group.closest("#labs");
      const frames = Array.from(viewer.querySelectorAll("figure"));
      const buttons = Array.from(group.querySelectorAll(".switches button"));
      let last = frames[0];
      function still(picture) {
        last = picture;
        frames.forEach((f) => (f.hidden = !atlas && picture !== f));
        buttons.forEach((b) =>
          b.setAttribute("aria-pressed", String(b.getAttribute("aria-controls") === picture.id))
        );
      }
      for (const f of frames)
        targets.set(f.id, () => {
          if (current === viewer) restore();
          still(f);
        });
      still(last);
      group.classList.add("ready");
      for (const b of buttons)
        b.addEventListener("click", () => {
          if (!b.dataset.begin) {
            targets.get(b.getAttribute("aria-controls"))();
            return;
          }
          if (current === viewer) {
            restore();
            return;
          }
          restore?.();
          const title = b.innerText;
          frames.forEach((f) => (f.hidden = true));
          buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          const container = document.createElement("div");
          container.className = "excerpt";
          viewer.append(container);
          const start = +b.dataset.begin;
          play(container, title, start, +b.dataset.stop);
          current = viewer;
          const fallback = direct.cloneNode(true);
          fallback.href = href + "?t=" + start;
          container.append(fallback);
          restore = () => {
            container.remove();
            current = null;
            still(last);
            restore = null;
          };
          const box = group.getBoundingClientRect();
          if (box.top < nav.offsetHeight || box.bottom > innerHeight - 10)
            group.scrollIntoView({ block: "center", behavior: motion.matches ? "instant" : "smooth" });
        });
    }
    function showLinked() {
      const id = location.hash.slice(1);
      if (targets.has(id)) {
        targets.get(id)();
        document.getElementById(id).scrollIntoView({ block: "center" });
      }
    }
    showLinked();
    addEventListener("hashchange", showLinked);
  }
  if (document.getElementById("showreel")) setupReel();

  // Full resolution illustrations, with left/right navigation within the current set.
  function setupViewer() {
    const modal = document.getElementById("lightbox");
    if (!modal.showModal) return;
    const stage = modal.querySelector(".canvas");
    const count = modal.querySelector(".count");
    const label = modal.querySelector("#caption");
    const zoom = modal.querySelector(".enlarge");
    const fit = modal.querySelector(".fit");
    let photos = [],
      index = 0,
      grab = null;
    function setZoom(on, point) {
      const img = stage.firstElementChild;
      const before = img?.getBoundingClientRect();
      const ratio = point
        ? [(point.clientX - before.left) / before.width, (point.clientY - before.top) / before.height]
        : [0.5, 0.5];
      const focused = [zoom, fit].includes(document.activeElement);
      stage.classList.toggle("zoomed", on);
      zoom.hidden = on;
      fit.hidden = !on;
      if (focused) (on ? fit : zoom).focus({ preventScroll: true });
      if (on) {
        img.style.width = Math.max(before.width * 2, Math.min(img.naturalWidth, before.width * 3)) + "px";
        img.style.height = (img.getBoundingClientRect().width * before.height) / before.width + "px";
        stage.scrollTo(
          ratio[0] * stage.scrollWidth - stage.clientWidth * 0.5,
          ratio[1] * stage.scrollHeight - stage.clientHeight * 0.5
        );
      } else {
        img?.removeAttribute("style");
        stage.scrollTo(0, 0);
      }
    }
    function show(i) {
      index = (i + photos.length) % photos.length;
      const link = photos[index],
        source = link.querySelector("img");
      label.textContent =
        link.closest("figure")?.querySelector("figcaption")?.textContent.trim() || source.alt;
      const img = new Image();
      img.alt = source.alt;
      img.width = source.width;
      img.height = source.height;
      img.src = source.currentSrc || source.src;
      img.draggable = false;
      stage.replaceChildren(img);
      setZoom(false);
      const full = new Image();
      full.onload = () => {
        if (img.isConnected) img.src = full.src;
      };
      full.src = link.href;
      modal.querySelector(".steps").hidden = photos.length < 2;
      count.textContent = index + 1 + " / " + photos.length;
    }
    document.querySelectorAll("[data-full]").forEach((a) => {
      a.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        photos = [...a.closest(".viewer,.photos,.feature").querySelectorAll("[data-full]")];
        document.documentElement.classList.add("viewing");
        modal.showModal();
        modal.querySelector(".close").focus({ preventScroll: true });
        show(photos.indexOf(a));
      });
    });
    modal.addEventListener("close", () => {
      stage.replaceChildren();
      document.documentElement.classList.remove("viewing");
    });
    modal.querySelector(".close").addEventListener("click", () => modal.close());
    modal.querySelector(".previous").addEventListener("click", () => show(index - 1));
    modal.querySelector(".following").addEventListener("click", () => show(index + 1));
    zoom.addEventListener("click", () => setZoom(true));
    fit.addEventListener("click", () => setZoom(false));
    modal.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key) && !stage.classList.contains("zoomed")) {
        e.preventDefault();
        show(index + (e.key === "ArrowLeft" ? -1 : 1));
      }
      if (["+", "=", "-", "0"].includes(e.key) && !e.ctrlKey && !e.metaKey)
        setZoom(["+", "="].includes(e.key));
    });
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      grab = {
        x: e.clientX,
        y: e.clientY,
        scrollX: stage.scrollLeft,
        scrollY: stage.scrollTop,
        img: e.target.tagName === "IMG",
      };
      if (grab.img && e.pointerType === "mouse" && stage.classList.contains("zoomed"))
        stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (grab && stage.hasPointerCapture(e.pointerId) && e.pointerType === "mouse")
        stage.scrollTo(grab.scrollX + grab.x - e.clientX, grab.scrollY + grab.y - e.clientY);
    });
    stage.addEventListener("pointercancel", () => (grab = null));
    stage.addEventListener("pointerup", (e) => {
      if (!grab || e.button !== 0) return;
      if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) {
        if (!grab.img) modal.close();
        else setZoom(!stage.classList.contains("zoomed"), e);
      }
      grab = null;
    });
  }
  setupViewer();
})();
