// Keep the in-page location when switching languages. The project gallery also syncs its role filter.
(() => {
  const links = window.SITE_LINKS || {};
  for (const a of document.querySelectorAll("[data-link]:not([data-link=video])")) {
    const url = links[a.dataset.link];
    if (url && /^https:\/\//.test(url)) a.href = url;
    else if (!url) a.hidden = true;
  }
  if (document.body.classList.contains("home")) return;
  const alternate = document.querySelector(".locale");
  const target = alternate.getAttribute("href");
  // Remember the entry view even after the reader jumps to another chapter.
  const entry = new URLSearchParams(location.search).get("from") ?? location.hash.slice(1);
  const filter = ["design", "production"].includes(entry) ? entry : "";
  if (filter) {
    for (const link of document.querySelectorAll("a.all, a.return, a.brand")) link.hash = filter;
    const next = document.querySelector("a.next-game");
    if (next) {
      const url = new URL(next.href);
      url.searchParams.set("from", filter);
      next.href = url.href;
    }
  }
  function sync() {
    const id = location.hash.slice(1);
    const chapter = id && document.getElementById(id) ? "#" + id : "";
    const source = filter || (["design", "production"].includes(id) ? "work" : "");
    alternate.href = target + (source ? "?from=" + source : "") + chapter;
  }
  addEventListener("hashchange", sync);
  sync();
})();

// Enhance both contact links. Their mailto URLs still work without JavaScript.
(() => {
  const triggers = document.querySelectorAll('.masthead a[href^="mailto:"], .foot a[href^="mailto:"]');
  const dialog = document.createElement("dialog");
  if (!triggers.length || !dialog.showModal) return;

  const zh = document.documentElement.lang.startsWith("zh");
  const title = triggers[0].textContent.trim();
  const mailto = triggers[0].getAttribute("href");
  const address = mailto.slice(7).split("?")[0];
  const labels = zh
    ? {
        copy: "复制邮箱地址",
        gmail: "使用 Gmail 写邮件",
        app: "使用默认邮件应用",
        copied: "邮箱地址已复制。",
        manual: "请手动复制邮箱地址。",
        close: "关闭",
      }
    : {
        copy: "Copy email address",
        gmail: "Compose in Gmail",
        app: "Open default mail app",
        copied: "Email address copied.",
        manual: "Please copy the address manually.",
        close: "Close",
      };

  const icon = (path) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
          stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
       <path d="${path}"/>
     </svg>`;
  const arrow = icon("M5.5 18.5l13-13M7 5.5h11.5V17");

  dialog.id = "email-options";
  dialog.setAttribute("aria-labelledby", "email-heading");
  dialog.setAttribute("aria-describedby", "email-address");
  dialog.innerHTML = `
    <div class="mail-panel">
      <div class="mail-head">
        <h2 id="email-heading"></h2>
        <button type="button" class="mail-close" aria-label="${labels.close}">
          ${icon("M5 5l14 14M19 5 5 19")}
        </button>
      </div>
      <p id="email-address" dir="ltr"></p>
      <button type="button" class="mail-copy" autofocus>
        ${icon("M9 9h12v12H9zM15 5V3H3v12h2")}
        ${icon("M4 12.5 9.5 18 20 6")}
        <span>${labels.copy}</span>
      </button>
      <p class="mail-status" role="status"></p>
      <a class="mail-gmail" target="_blank" rel="noopener noreferrer">
        ${icon("M3 5h18v14H3zM3 5l9 7 9-7M6 9v10M18 9v10")}
        ${labels.gmail}${arrow}
      </a>
      <a class="mail-app">
        ${icon("M3 5h18v14H3zM3 6l9 7 9-7")}
        ${labels.app}${arrow}
      </a>
    </div>`;
  const find = (s) => dialog.querySelector(s);
  const recipient = find("#email-address");
  const copy = find(".mail-copy");
  const status = find(".mail-status");
  find("#email-heading").textContent = title;
  recipient.textContent = address;
  find(".mail-app").href = mailto;
  find(".mail-gmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(address);
  document.body.append(dialog);

  let attempt = 0;
  let feedbackTimer;
  function reset() {
    attempt++;
    clearTimeout(feedbackTimer);
    copy.classList.remove("copied");
    copy.querySelector("span").textContent = labels.copy;
    status.textContent = "";
  }

  copy.addEventListener("click", async () => {
    reset();
    const current = attempt;
    try {
      await navigator.clipboard.writeText(address);
      if (!dialog.open || current !== attempt) return;
      copy.classList.add("copied");
      copy.querySelector("span").textContent = labels.copied;
      status.textContent = labels.copied;
      feedbackTimer = setTimeout(reset, 2600);
    } catch {
      if (!dialog.open || current !== attempt) return;
      status.textContent = labels.manual;
      const selection = window.getSelection();
      if (selection) selection.selectAllChildren(recipient);
    }
  });

  for (const link of triggers) {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", dialog.id);
    link.querySelector(".arrow path")?.setAttribute("d", "M4.5 7.5 10 13l5.5-5.5");
    link.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      reset();
      dialog.showModal();
    });
  }
  find(".mail-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", reset);
})();
