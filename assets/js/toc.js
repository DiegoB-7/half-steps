// On small screens the book sidebar stacks above the content; collapse it so content comes first.
export function initToc() {
  if (!window.matchMedia("(max-width: 900px)").matches) return;
  document.querySelectorAll("details[data-toc]").forEach((d) => { d.open = false; });
}
