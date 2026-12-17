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
  function sync() {
    const id = location.hash.slice(1);
    alternate.href = target + (id && document.getElementById(id) ? "#" + id : "");
  }
  addEventListener("hashchange", sync);
  sync();
})();
