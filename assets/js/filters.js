// Client-side filters: chip groups (data-filter-key) + optional text input, applied to [data-filter-row].
// A row matches a key when its data-<key> (space-separated list) contains the chosen value.
export function initFilters() {
  document.querySelectorAll("[data-filter-root]").forEach((root) => {
    const groups = Array.from(root.querySelectorAll("[data-filter-key]"));
    const text = root.querySelector("[data-filter-text]");
    const rows = Array.from(root.querySelectorAll("[data-filter-row]"));
    const blocks = Array.from(root.querySelectorAll("[data-filter-group]"));
    const empty = root.querySelector("[data-filter-empty]");
    const state = {};

    const apply = () => {
      const q = text ? text.value.trim().toLowerCase() : "";
      let visible = 0;
      rows.forEach((row) => {
        let ok = Object.entries(state).every(([key, val]) => {
          if (!val) return true;
          const have = (row.dataset[key] || "").split(/\s+/);
          return have.includes(val);
        });
        if (ok && q) ok = row.textContent.toLowerCase().includes(q);
        row.classList.toggle("is-filtered-out", !ok);
        if (ok) visible += 1;
      });
      blocks.forEach((b) => {
        const any = b.querySelector("[data-filter-row]:not(.is-filtered-out)");
        b.classList.toggle("is-filtered-out", !any);
      });
      if (empty) empty.hidden = visible > 0;
    };

    groups.forEach((g) => {
      const key = g.dataset.filterKey;
      state[key] = "";
      const chips = Array.from(g.querySelectorAll("button[data-value]"));
      chips.forEach((chip) => {
        chip.addEventListener("click", () => {
          chips.forEach((c) => c.setAttribute("aria-pressed", c === chip ? "true" : "false"));
          state[key] = chip.dataset.value;
          apply();
        });
      });
    });
    if (text) text.addEventListener("input", apply);
  });
}
