const root = document.documentElement;
const tocLinks = [...document.querySelectorAll(".profile-toc a")];
const sections = tocLinks.map((link) => document.getElementById(link.hash.slice(1)));
let activeLink;
let framePending = false;

function updateCurrentSection() {
  framePending = false;
  const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const sectionBoundary = scrollPadding + 32;
  const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  let sectionIndex = sections.findLastIndex((section) => section.getBoundingClientRect().top <= sectionBoundary);
  if (atBottom) {
    const selectedIndex = tocLinks.findIndex((link) => link.hash === window.location.hash);
    const selectedTop = sections[selectedIndex]?.getBoundingClientRect().top;
    sectionIndex = selectedTop >= 0 && selectedTop < window.innerHeight
      ? selectedIndex
      : sections.length - 1;
  }
  const nextLink = tocLinks[sectionIndex];
  if (nextLink === activeLink) return;

  activeLink?.removeAttribute("aria-current");
  nextLink?.setAttribute("aria-current", "location");
  activeLink = nextLink;
}

function queueSectionUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateCurrentSection);
}

window.addEventListener("scroll", queueSectionUpdate, { passive: true });
window.addEventListener("resize", queueSectionUpdate);
window.addEventListener("hashchange", queueSectionUpdate);
window.addEventListener("pageshow", queueSectionUpdate);
updateCurrentSection();
