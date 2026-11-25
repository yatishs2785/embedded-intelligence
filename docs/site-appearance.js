const PROJECT_IDS = ["driveduty", "fleetsentinel"];
const HEX_COLOR = /^#[a-f0-9]{6}$/i;
const IMAGE_PATH = /^media\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp|gif)$/i;
const PDF_PATH = /^media\/documents\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.pdf$/i;

function mediaUrl(value, base, pattern) {
  if (typeof value !== "string") return null;
  // Pages CMS writes the public path including the GitHub Pages project prefix.
  const prefix = base.pathname;
  const path = value.startsWith(prefix) ? value.slice(prefix.length) : value;
  return pattern.test(path) ? new URL(path, base).href : null;
}

function imageEntry(entry, base) {
  const url = mediaUrl(entry?.src, base, IMAGE_PATH);
  if (!url) return null;
  const alt = typeof entry.alt === "string" ? entry.alt.trim() : "";
  return { url, alt };
}

function downloadEntry(entry, base) {
  const url = mediaUrl(entry?.file, base, PDF_PATH);
  const title = typeof entry?.title === "string" ? entry.title.trim() : "";
  return url && title ? { url, title } : null;
}

export function normalizeAppearance(settings, sourceUrl) {
  const base = new URL(".", sourceUrl);
  const data = settings && typeof settings === "object" ? settings : {};
  const backgroundColor =
    typeof data.backgroundColor === "string" && HEX_COLOR.test(data.backgroundColor)
      ? data.backgroundColor
      : null;
  return {
    backgroundColor,
    heroImage: mediaUrl(data.heroImage, base, IMAGE_PATH),
    projectImages: PROJECT_IDS.map((id) => [id, imageEntry(data[id], base)]),
    gallery: Array.isArray(data.gallery)
      ? data.gallery.slice(0, 20).map((item) => imageEntry(item, base)).filter(Boolean)
      : [],
    downloads: Array.isArray(data.downloads)
      ? data.downloads.slice(0, 20).map((item) => downloadEntry(item, base)).filter(Boolean)
      : [],
  };
}

function makeImage(document, { url, alt }) {
  const image = document.createElement("img");
  image.src = url;
  image.alt = alt;
  image.loading = "lazy";
  image.decoding = "async";
  return image;
}

export function applyAppearance(document, appearance) {
  if (appearance.backgroundColor) {
    document.documentElement.style.setProperty("--bg", appearance.backgroundColor);
  }
  const hero = document.getElementById("home");
  if (hero && appearance.heroImage) {
    hero.style.setProperty("--hero-background", `url("${appearance.heroImage}")`);
    hero.classList.add("has-banner-image");
  }

  for (const [id, entry] of appearance.projectImages) {
    const heading = document.querySelector(`#${id} .feature-heading`);
    if (!heading || !entry) continue;
    const image = makeImage(document, entry);
    image.className = "project-image";
    heading.after(image);
  }

  const section = document.getElementById("site-media");
  if (appearance.gallery.length) {
    const gallery = document.getElementById("site-images");
    gallery.replaceChildren(...appearance.gallery.map((item) => makeImage(document, item)));
    gallery.hidden = false;
  }
  if (appearance.downloads.length) {
    const downloads = document.getElementById("site-downloads");
    downloads.replaceChildren(...appearance.downloads.map(({ url, title }) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = `${title} (PDF)`;
      item.append(link);
      return item;
    }));
    downloads.hidden = false;
  }
  section.hidden = !(appearance.gallery.length || appearance.downloads.length);
}

async function loadAppearance() {
  const source = new URL("./site-appearance.json", import.meta.url);
  const response = await fetch(source, { cache: "no-cache" });
  if (response.ok) applyAppearance(document, normalizeAppearance(await response.json(), source));
}

if (typeof document !== "undefined") {
  // The portfolio remains usable if its optional appearance settings fail to load.
  loadAppearance().catch(() => {});
}
