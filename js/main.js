/* =========================================================
   Sicheng (Acey) Wang 作品集：全站脚本
   - 顶栏手机菜单
   - 白盒网格背景（随机闪烁的斜条纹格子）
   - 侧边滚动字
   - 素材检测：文件不在时显示灰色占位方块
   - 滚动动画（淡入 / 擦出）
   - 图片全屏查看
   ========================================================= */
(function () {
  "use strict";

  window.__siteReady = true;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LINKS = window.SITE_LINKS || {};
  var LINK_NAMES = {
    youtube: "YouTube 链接",
    bilibili: "哔哩哔哩链接",
    itch: "itch.io 链接",
    playingcards: "PlayingCards.io 链接",
    linkedin: "LinkedIn 链接"
  };

  /* ---------- 工具 ---------- */
  // 显示用的素材路径：去掉中文页里的 "../"
  function assetPath(url) {
    return (url || "").replace(/^(\.\.\/)+/, "").replace(/^\.\//, "");
  }

  /* ---------- 顶栏手机菜单 ---------- */
  function setupNav() {
    var nav = document.querySelector(".site-nav");
    if (!nav) return;
    var toggle = nav.querySelector(".nav-toggle");
    if (!toggle) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });
    nav.querySelectorAll(".nav-menu a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    var wide = window.matchMedia("(min-width: 900px)");
    var onWide = function (e) { if (e.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  /* ---------- 白盒网格背景 ---------- */
  // 页面加载时按窗口大小随机挑约 20 个格子，每个格子的开始时间随机错开
  function setupGrid() {
    var grid = document.querySelector(".bg-grid");
    if (!grid || reduced) return;
    // 页面在隐藏的标签里打开时窗口大小可能是 0，等有了大小再生成
    if (!window.innerWidth || !window.innerHeight) {
      window.addEventListener("resize", function once() {
        if (!window.innerWidth || !window.innerHeight) return;
        window.removeEventListener("resize", once);
        setupGrid();
      });
      return;
    }
    var size = 64;
    var cols = Math.ceil(window.innerWidth / size);
    var rows = Math.ceil(window.innerHeight / size);
    // 第一行在顶栏下面，不放
    var total = cols * Math.max(rows - 1, 1);
    var count = Math.min(20, total);
    var picked = {};
    var n = 0;
    while (n < count) {
      var i = Math.floor(Math.random() * total);
      if (picked[i]) continue;
      picked[i] = true;
      n++;
      var cell = document.createElement("span");
      cell.className = "grid-cell";
      cell.style.left = (i % cols) * size + "px";
      cell.style.top = (1 + Math.floor(i / cols)) * size + "px";
      cell.style.animationDelay = (-Math.random() * 15).toFixed(2) + "s";
      grid.appendChild(cell);
    }
  }

  /* ---------- 侧边滚动字 ---------- */
  function setupSide() {
    var track = document.querySelector(".side-track");
    if (!track) return;
    var name = document.body.getAttribute("data-side") || "";
    if (!name) return;
    var unit = name + " - ";

    function build() {
      track.textContent = unit;
      // 竖排时文字长度就是元素的高度
      var len = track.getBoundingClientRect().height || unit.length * 12;
      var need = Math.max(window.screen.height || 0, window.screen.width || 0, window.innerHeight, 1600) * 1.2;
      var reps = Math.max(2, Math.ceil(need / len));
      var copy = "";
      for (var k = 0; k < reps; k++) copy += unit;
      // 两份相同的内容接在一起，动画移动一份的长度，首尾无缝
      track.textContent = copy + copy;
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(build, build);
    } else {
      build();
    }
  }

  /* ---------- 占位方块 ---------- */
  function showMissing(media, label) {
    if (media.classList.contains("is-missing")) return;
    media.classList.add("is-missing");
    var span = document.createElement("span");
    span.className = "ph-label";
    span.textContent = (media.hasAttribute("data-optional") ? "可选 · " : "") + label;
    media.appendChild(span);
  }
  function showLoaded(media) {
    media.classList.remove("is-missing");
    var label = media.querySelector(".ph-label");
    if (label) label.remove();
    media.classList.add("is-loaded");
  }

  function setupImage(media, img) {
    function ok() {
      showLoaded(media);
      if (media.hasAttribute("data-zoom")) makeZoomable(img);
    }
    function bad() { showMissing(media, assetPath(img.getAttribute("src"))); }
    img.addEventListener("load", ok);
    img.addEventListener("error", bad);
    if (img.complete) {
      if (img.naturalWidth > 0) ok();
      else if (img.currentSrc || img.getAttribute("src")) bad();
    }
  }

  function setupVideo(media, video) {
    var started = false;
    function ok() {
      if (started) return;
      started = true;
      showLoaded(media);
      video.muted = true;
      video.playsInline = true;
      if (reduced) {
        // 减少动态效果：不自动播放，给播放控件
        video.controls = true;
        return;
      }
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              var p = video.play();
              if (p && p.catch) p.catch(function () {});
            } else {
              video.pause();
            }
          });
        });
        io.observe(media);
      } else {
        video.play();
      }
    }
    function bad() { showMissing(media, assetPath(video.getAttribute("src"))); }
    video.addEventListener("loadedmetadata", ok);
    video.addEventListener("error", bad);
    if (video.readyState >= 1) ok();
    else if (video.error || video.networkState === 3) bad();
  }

  function youtubeId(url) {
    var m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(url) ? url : "";
  }

  function setupEmbed(media) {
    var kind = media.getAttribute("data-embed");
    var url = (LINKS[kind] || "").trim();
    var src = "";
    if (kind === "youtube") {
      var id = youtubeId(url);
      if (id) src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0";
    } else if (kind === "bilibili") {
      var bv = url.match(/BV[0-9A-Za-z]{10}/);
      if (bv) src = "https://player.bilibili.com/player.html?bvid=" + bv[0] + "&autoplay=0&high_quality=1&danmaku=0";
    }
    if (!src) {
      showMissing(media, url ? "链接格式认不出来：" + url : "待填：" + (LINK_NAMES[kind] || kind));
      return;
    }
    var f = document.createElement("iframe");
    f.src = src;
    f.title = media.getAttribute("data-title") || "";
    f.loading = "lazy";
    f.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen");
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    media.appendChild(f);
    showLoaded(media);
  }

  function setupMedia() {
    document.querySelectorAll(".media").forEach(function (media) {
      if (media.hasAttribute("data-embed")) return setupEmbed(media);
      var img = media.querySelector("img");
      var video = media.querySelector("video");
      if (img) setupImage(media, img);
      else if (video) setupVideo(media, video);
    });

    // Logo
    var logo = document.querySelector(".brand-logo");
    if (logo) {
      var logoOk = function () { logo.classList.add("is-loaded"); };
      var logoBad = function () {
        if (!logo.parentNode) return;
        var ph = document.createElement("span");
        ph.className = "logo-ph";
        ph.textContent = assetPath(logo.getAttribute("src"));
        logo.parentNode.replaceChild(ph, logo);
      };
      logo.addEventListener("load", logoOk);
      logo.addEventListener("error", logoBad);
      if (logo.complete) {
        if (logo.naturalWidth > 0) logoOk();
        else logoBad();
      }
    }
  }

  /* ---------- 链接和 PDF 按钮 ---------- */
  function toPlaceholderButton(a, label, keepText) {
    a.classList.add("btn--ph");
    a.removeAttribute("href");
    a.removeAttribute("target");
    a.setAttribute("aria-disabled", "true");
    a.setAttribute("title", label);
    if (!keepText) a.textContent = label;
  }

  function setupLinks() {
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var key = a.getAttribute("data-link");
      var url = (LINKS[key] || "").trim();
      if (key === "linkedin") {
        // LinkedIn 没填时整项不显示
        if (url) {
          a.href = url;
          var box = a.closest("[hidden]");
          if (box) box.hidden = false;
        }
        return;
      }
      if (url) a.href = url;
      else toPlaceholderButton(a, "待填：" + (LINK_NAMES[key] || key), a.hasAttribute("data-ph-keep"));
    });

    // PDF：检查文件在不在
    var checks = {};
    document.querySelectorAll("a[data-file]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (!checks[href]) {
        checks[href] = window.fetch
          ? fetch(href, { method: "HEAD", cache: "no-store" })
              .then(function (r) { return r.ok; })
              .catch(function () { return false; })
          : Promise.resolve(true);
      }
      checks[href].then(function (ok) {
        if (!ok) toPlaceholderButton(a, assetPath(href), a.hasAttribute("data-ph-keep"));
      });
    });
  }

  /* ---------- 图片全屏查看 ---------- */
  var lightbox, lightboxImg, lastFocus;

  function buildLightbox() {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.hidden = true;
    lightbox.tabIndex = -1;
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightboxImg = document.createElement("img");
    lightboxImg.alt = "";
    lightbox.appendChild(lightboxImg);
    document.body.appendChild(lightbox);
    // 点击任意位置关闭
    lightbox.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "Tab") e.preventDefault();
    });
  }

  function openLightbox(img) {
    if (!lightbox) buildLightbox();
    lastFocus = img;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightbox.setAttribute("aria-label", img.alt);
    lightbox.hidden = false;
    document.documentElement.classList.add("lb-lock");
    requestAnimationFrame(function () { lightbox.classList.add("is-open"); });
    lightbox.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    document.documentElement.classList.remove("lb-lock");
    if (lastFocus) lastFocus.focus();
  }

  function makeZoomable(img) {
    if (img.hasAttribute("data-zoomable")) return;
    img.setAttribute("data-zoomable", "");
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-haspopup", "dialog");
    img.addEventListener("click", function () { openLightbox(img); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(img);
      }
    });
  }

  /* ---------- 滚动动画 ---------- */
  function setupReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll(".rv, .wipe"));
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in", "is-done"); });
      return;
    }
    function finish(el) {
      el.addEventListener("transitionend", function done(ev) {
        if (ev.target !== el) return;
        el.classList.add("is-done");
        el.style.transitionDelay = "";
        el.removeEventListener("transitionend", done);
      });
    }
    var io = new IntersectionObserver(function (entries) {
      var list = entries
        .filter(function (e) { return e.isIntersecting; })
        .map(function (e) { return { el: e.target, r: e.boundingClientRect }; });
      // 同一行的元素依次出现，每个晚 0.1 秒
      list.sort(function (a, b) { return (a.r.top - b.r.top) || (a.r.left - b.r.left); });
      var rowTop = null;
      var idx = 0;
      list.forEach(function (item) {
        if (rowTop !== null && Math.abs(item.r.top - rowTop) < 4) idx++;
        else { rowTop = item.r.top; idx = 0; }
        item.el.style.transitionDelay = (idx * 0.1).toFixed(1) + "s";
        finish(item.el);
        item.el.classList.add("is-in");
        io.unobserve(item.el);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 启动 ---------- */
  setupNav();
  setupGrid();
  setupSide();
  setupMedia();
  setupLinks();
  setupReveal();
})();
