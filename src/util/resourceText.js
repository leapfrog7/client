export function resourceSectionAnchor(ruleNumber) {
  return "section-" + (ruleNumber ?? "").replace(/\s+/g, "-").toLowerCase();
}

export function resourceSearchPattern(term) {
  return new RegExp("(" + term.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&") + ")", "gi");
}

function contentTemplate(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template;
}

export function resourcePlainText(html) {
  return contentTemplate(html).content.textContent ?? "";
}

export const resourceMatchClass = "rounded-sm bg-amber-200 text-slate-900";

export function highlightResourceHtml(html, term) {
  if (!term || typeof html !== "string") return html;
  const template = contentTemplate(html);
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const pattern = resourceSearchPattern(term);
  let changed = false;
  for (const node of nodes) {
    if (node.parentElement?.closest("script, style, textarea")) continue;
    const parts = node.data.split(pattern);
    if (parts.length === 1) continue;
    const fragment = document.createDocumentFragment();
    for (const [index, part] of parts.entries()) {
      if (index % 2 === 0) {
        fragment.append(part);
      } else {
        const mark = document.createElement("mark");
        mark.className = resourceMatchClass;
        mark.textContent = part;
        fragment.append(mark);
      }
    }
    node.replaceWith(fragment);
    changed = true;
  }
  return changed ? template.innerHTML : html;
}
