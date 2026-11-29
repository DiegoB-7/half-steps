// ⌘K / Ctrl+K search modal. Pagefind UI is loaded lazily on first open.
export function initSearch() {
  const dlg = document.getElementById("search-dialog");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const root = document.documentElement;
  const bundle = root.dataset.pagefind || "pagefind/";
  const status = dlg.querySelector("[data-search-status]");
  let state = "idle"; // idle | loading | ready | error
  let opener = null;

  const focusInput = () => {
    const input = dlg.querySelector(".pagefind-ui__search-input");
    if (input) input.focus();
  };

  const load = () => {
    if (state !== "idle") return;
    state = "loading";
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = bundle + "pagefind-ui.css";
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = bundle + "pagefind-ui.js";
    s.onload = () => {
      /* global PagefindUI */
      // eslint-disable-next-line no-undef
      new PagefindUI({
        element: "#search",
        baseUrl: root.dataset.base || "/",
        showSubResults: true,
        showImages: false,
        resetStyles: false,
        translations: { placeholder: "Search sections, notes and log…" },
      });
      state = "ready";
      const input = dlg.querySelector(".pagefind-ui__search-input");
      if (input) input.setAttribute("aria-label", "Search notes");
      if (dlg.open) focusInput();
    };
    s.onerror = () => {
      state = "error";
      if (status) {
        status.hidden = false;
        status.textContent = "The search index isn't built yet. Run “hugo && bunx pagefind --site public”, then serve public/.";
      }
    };
    document.head.appendChild(s);
  };

  const open = () => {
    if (dlg.open) return;
    opener = document.activeElement;
    dlg.showModal();
    load();
    focusInput();
  };
  const close = () => { if (dlg.open) dlg.close(); };

  dlg.addEventListener("close", () => {
    if (opener && typeof opener.focus === "function") opener.focus();
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  document.querySelectorAll("[data-search-open]").forEach((b) => b.addEventListener("click", open));
  const closeBtn = dlg.querySelector("[data-search-close]");
  if (closeBtn) closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dlg.open) close(); else open();
    }
  });

  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "");
  document.querySelectorAll("[data-shortcut]").forEach((k) => { k.textContent = isMac ? "⌘K" : "Ctrl K"; });
}
