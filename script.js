(() => {
  "use strict";

  const filters = document.querySelector("#filters");
  const timeline = document.querySelector("#timeline");
  const status = document.querySelector("#result-status");
  const sports = document.querySelector("#sports-stories");
  let archive = null;
  let selected = "all";
  const expanded = new Set();
  const viewer = document.querySelector("#media-viewer");
  const viewerImage = document.querySelector("#viewer-image");
  const viewerCaption = document.querySelector("#viewer-caption");
  let viewerTrigger = null;
  let viewerReturnFocus = null;

  document.querySelector("#viewer-close").addEventListener("click", () => viewer.close());
  viewerImage.addEventListener("load", () => {
    viewerImage.hidden = false;
  });
  viewerImage.addEventListener("error", () => {
    viewerImage.hidden = true;
    if (viewer.open) {
      const figure = viewerTrigger?.closest(".media-figure");
      viewer.close();
      if (figure) removeFigure(figure);
    }
  });
  viewer.addEventListener("close", () => {
    viewerImage.removeAttribute("src");
    viewerImage.hidden = true;
    if (viewerTrigger?.isConnected) viewerTrigger.focus();
    else if (viewerReturnFocus?.isConnected) viewerReturnFocus.focus();
    viewerTrigger = null;
    viewerReturnFocus = null;
  });

  function localMediaPath(src) {
    if (typeof src !== "string" || !/^assets\/(images|certificates)\/[\w ./-]+\.(jpe?g|png|webp|avif|gif|svg)$/i.test(src)) return false;
    return !src.split("/").includes("..");
  }

  function openViewer(item, trigger) {
    viewerTrigger = trigger;
    viewerReturnFocus = trigger.closest(".entry")?.querySelector(".entry-summary");
    viewerCaption.textContent = item.caption || item.alt;
    viewerImage.alt = item.alt;
    viewerImage.hidden = true;
    viewer.showModal();
    viewerImage.src = item.src;
  }

  function removeFigure(figure) {
    const grid = figure.parentElement;
    const section = figure.closest(".entry-media");
    figure.remove();
    if (grid && !grid.childElementCount) section?.remove();
  }

  function mediaView(items) {
    const valid = (Array.isArray(items) ? items : []).filter(item =>
      item && item.available !== false && localMediaPath(item.src) && typeof item.alt === "string" && item.alt.trim()
    );
    if (!valid.length) return null;
    const section = element("section", "entry-media");
    section.hidden = true;
    section.setAttribute("aria-label", "Entry images");
    section.append(element("p", "small-label", "Images & documents"));
    const grid = element("div", "media-grid");
    valid.forEach(item => {
      const figure = element("figure", "media-figure");
      figure.hidden = true;
      const button = element("button", "media-button");
      button.type = "button";
      button.setAttribute("aria-label", "Expand image: " + item.alt);
      const image = element("img", "");
      image.alt = item.alt;
      image.hidden = true;
      image.addEventListener("load", () => {
        image.hidden = false;
        figure.hidden = false;
        section.hidden = false;
      });
      image.addEventListener("error", () => {
        removeFigure(figure);
      });
      button.addEventListener("click", () => openViewer(item, button));
      button.append(image);
      figure.append(button);
      if (item.caption) figure.append(element("figcaption", "", item.caption));
      grid.append(figure);
      image.dataset.src = item.src;
    });
    section.append(grid);
    return section;
  }

  function loadMedia(container) {
    container.querySelectorAll("img[data-src]").forEach(image => {
      image.src = image.dataset.src;
      delete image.dataset.src;
    });
  }

  function renderReflections(reflections) {
    [["lessons-text", reflections?.lessons], ["letter-text", reflections?.letter]].forEach(([id, value]) => {
      if (typeof value !== "string" || !value.trim()) return;
      const container = document.getElementById(id);
      container.replaceChildren(...value.trim().split(/\n\s*\n/).map(paragraph => element("p", "", paragraph)));
    });
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function categoryName(id) {
    return archive.categories.find(category => category.id === id)?.label || id;
  }

  function evidenceLink(item) {
    // Only allow ordinary HTTPS links in the published archive.
    let url;
    try {
      url = new URL(item.url);
      if (url.protocol !== "https:") return null;
    } catch {
      return null;
    }
    const link = element("a", "evidence-link", item.label + " ↗");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", item.label + " (opens in a new tab)");
    return link;
  }

  function entryView(entry, index) {
    const details = element("article", "entry");
    const summary = element("button", "entry-summary");
    summary.type = "button";
    const isOpen = expanded.has(entry.id);
    details.classList.toggle("is-open", isOpen);
    summary.setAttribute("aria-expanded", String(isOpen));
    summary.setAttribute("aria-controls", "entry-body-" + entry.id);
    summary.setAttribute("aria-labelledby", "entry-title-" + entry.id);
    const heading = element("h3", "entry-heading");
    const number = element("span", "entry-number", String(index).padStart(2, "0"));
    number.setAttribute("aria-hidden", "true");
    heading.append(number);
    const title = element("span", "entry-title");
    title.append(element("span", "entry-category", categoryName(entry.category)));
    const name = element("span", "entry-name", entry.title);
    name.id = "entry-title-" + entry.id;
    title.append(name);
    const excerpt = element("span", "entry-excerpt", entry.summary);
    excerpt.id = "entry-excerpt-" + entry.id;
    summary.setAttribute("aria-describedby", excerpt.id);
    title.append(excerpt);
    heading.append(title);
    const toggle = element("span", "entry-toggle", "+");
    toggle.setAttribute("aria-hidden", "true");
    heading.append(toggle);
    summary.append(...heading.childNodes);
    heading.append(summary);
    details.append(heading);
    const body = element("div", "entry-body");
    body.id = "entry-body-" + entry.id;
    body.hidden = !isOpen;
    body.append(element("p", "", entry.story));
    const evidence = element("div", "evidence");
    evidence.append(element("p", "small-label", "Evidence"));
    const links = element("div", "evidence-links");
    (entry.evidence || []).forEach(item => {
      const link = evidenceLink(item);
      if (link) links.append(link);
    });
    if (links.childElementCount) {
      evidence.append(links);
      body.append(evidence);
    }
    const media = mediaView(entry.media);
    if (media) body.append(media);
    if (typeof entry.reflection === "string" && entry.reflection.trim()) {
      const reflection = element("div", "entry-reflection");
      reflection.append(element("p", "small-label", "Personal reflection"));
      reflection.append(element("p", "", entry.reflection));
      body.append(reflection);
    }
    details.append(body);
    if (isOpen) loadMedia(body);
    summary.addEventListener("click", () => {
      const open = summary.getAttribute("aria-expanded") !== "true";
      summary.setAttribute("aria-expanded", String(open));
      details.classList.toggle("is-open", open);
      body.hidden = !open;
      if (open) loadMedia(body);
      if (open) expanded.add(entry.id);
      else expanded.delete(entry.id);
    });
    return details;
  }

  function renderFilters() {
    filters.replaceChildren();
    [{ id: "all", label: "All" }, ...archive.categories].forEach(category => {
      const button = element("button", "filter-button", category.label);
      button.type = "button";
      button.dataset.category = category.id;
      button.setAttribute("aria-pressed", String(selected === category.id));
      button.addEventListener("click", () => {
        selected = category.id;
        filters.querySelectorAll("button").forEach(item => {
          item.setAttribute("aria-pressed", String(item.dataset.category === selected));
        });
        renderTimeline();
      });
      filters.append(button);
    });
  }

  function renderTimeline() {
    timeline.replaceChildren();
    const entries = archive.entries.filter(entry => selected === "all" || entry.category === selected);
    status.textContent = entries.length + (entries.length === 1 ? " entry" : " entries") + " shown";
    if (!entries.length) return;
    entries.forEach((entry, index) => {
      const row = element("div", "timeline-row");
      if (entry.date && entry.dateLabel) row.append(element("p", "timeline-date", entry.dateLabel));
      row.append(entryView(entry, index + 1));
      timeline.append(row);
    });
  }

  function renderSports() {
    sports.replaceChildren();
    const entries = archive.entries.filter(entry => entry.category === "sports");
    if (!entries.length) return;
    entries.forEach(entry => {
      const article = element("article", "sport-feature");
      const art = element("div", "sport-art");
      art.setAttribute("aria-hidden", "true");
      art.append(element("span", "sport-art-caption", entry.feature?.caption || "YEAR ARCHIVE"));
      art.append(element("span", "sport-art-symbol", entry.feature?.display || entry.title));
      const copy = element("div", "sport-copy");
      if (entry.date && entry.dateLabel) copy.append(element("p", "small-label", entry.dateLabel));
      copy.append(element("h3", "", entry.title));
      copy.append(element("p", "", entry.feature?.description || entry.story));
      article.append(art, copy);
      sports.append(article);
    });
  }

  async function loadArchive() {
    status.textContent = "Loading archive…";
    timeline.replaceChildren();
    try {
      const response = await fetch("data.json");
      if (!response.ok) throw new Error("Archive request failed");
      const data = await response.json();
      if (!Array.isArray(data.categories) || !Array.isArray(data.entries)) {
        throw new Error("Invalid archive format");
      }
      archive = data;
      renderReflections(data.reflections);
      renderFilters();
      renderTimeline();
      renderSports();
    } catch {
      status.textContent = "Archive could not be loaded.";
      const notice = element("div", "notice");
      notice.append(element("p", "", location.protocol === "file:"
        ? "Open this site through a local web server to load data.json."
        : "Check that data.json is present and valid, then try again."));
      const retry = element("button", "filter-button", "Try again");
      retry.type = "button";
      retry.addEventListener("click", loadArchive);
      notice.append(retry);
      timeline.append(notice);
      sports.replaceChildren();
    }
  }

  const progress = document.querySelector(".reading-progress");
  let scheduled = false;
  function updateProgress() {
    const root = document.documentElement;
    const range = root.scrollHeight - root.clientHeight;
    progress.style.transform = "scaleX(" + (range > 0 ? window.scrollY / range : 0) + ")";
    scheduled = false;
  }
  window.addEventListener("scroll", () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
  loadArchive();
})();
