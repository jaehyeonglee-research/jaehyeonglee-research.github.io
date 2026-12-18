async function showRecentNews() {
  const section = document.querySelector("#home-news");
  const newsPageUrl = new URL(section.querySelector("[data-news-link]").href);
  const list = section.querySelector(".home-news-list");
  const response = await fetch(newsPageUrl, { cache: "no-cache" });
  if (!response.ok) return;

  const newsPage = new DOMParser().parseFromString(await response.text(), "text/html");
  const entries = [];
  for (const entry of newsPage.querySelectorAll(".news-feed .news-entry[id]")) {
    const date = entry.querySelector("time[datetime]");
    const title = entry.querySelector("h2")?.textContent.trim();
    if (title && /^\d{4}-\d{2}-\d{2}$/.test(date?.dateTime ?? "")) {
      entries.push({ entry, date, title });
    }
  }
  if (!entries.length) return;

  entries.sort((a, b) => b.date.dateTime.localeCompare(a.date.dateTime));
  for (const { entry, date, title } of entries.slice(0, 3)) {
    const item = document.createElement("li");
    const article = document.createElement("article");
    article.className = "home-news-entry";

    const time = document.createElement("time");
    time.className = "meta";
    time.dateTime = date.dateTime;
    time.textContent = date.textContent.trim();

    const heading = document.createElement("h3");
    const link = document.createElement("a");
    const articleUrl = new URL(newsPageUrl);
    articleUrl.hash = entry.id;
    link.href = articleUrl.href;
    link.textContent = title;
    heading.append(link);
    article.append(time, heading);

    const summaryText = entry.querySelector("p")?.textContent.trim();
    if (summaryText) {
      const summary = document.createElement("p");
      summary.textContent = summaryText;
      article.append(summary);
    }

    const sourceImage = entry.querySelector("figure img[src]");
    if (sourceImage) {
      const source = new URL(sourceImage.getAttribute("src"), response.url);
      if (source.origin === newsPageUrl.origin) {
        const image = document.createElement("img");
        image.src = source.href;
        image.alt = sourceImage.getAttribute("alt") ?? "";
        image.loading = "lazy";
        image.decoding = "async";
        for (const attribute of ["width", "height"]) {
          const value = sourceImage.getAttribute(attribute);
          if (value) image.setAttribute(attribute, value);
        }
        article.append(image);
      }
    }

    item.append(article);
    list.append(item);
  }
  list.hidden = false;
}

showRecentNews().catch(() => {
  // The All news link is available when the preview cannot load.
});
