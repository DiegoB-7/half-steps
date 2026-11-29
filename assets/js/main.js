// Learning Hub — small vanilla JS, bundled by Hugo's js.Build (esbuild). No frameworks.
import { initToday } from "./today.js";
import { initTabs } from "./tabs.js";
import { initFilters } from "./filters.js";
import { initSearch } from "./search.js";
import { initToc } from "./toc.js";

function boot() {
  initTabs();
  initFilters();
  initSearch();
  initToc();
  initToday();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
