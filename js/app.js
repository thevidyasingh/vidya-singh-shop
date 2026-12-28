// Vidya Singh shop. Bag and wishlist are saved on this device.
const app = document.getElementById("app");
// Fill in the shop WhatsApp number (country code + number, digits only).
// While empty, the floating WhatsApp button stays hidden.
const WHATSAPP_NUMBER = "";
const ICON = {
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.5 14.9 8.6l6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9Z"/></svg>',
};
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
let wishlist = store.get("vs-wishlist", []);
let cart = store.get("vs-cart", []);
let filters = { q:"", cat:"All", neck:"All", sleeve:"All", price:"All", days:"All", sort:"popular", tag:"" };

const inr = n => "₹" + n.toLocaleString("en-IN");
const byId = id => DESIGNS.find(d => d.id === id);
const deliveryDate = days => new Date(Date.now() + days * 864e5)
  .toLocaleDateString("en-IN", { weekday:"short", day:"numeric", month:"short" });
const stars = r => ICON.star + r.toFixed(1);
const badge = d => d.cat === "Bridal"
  ? `<span class="badge bridal">Bridal</span>`
  : d.tag ? `<span class="badge">${{new:"New",trending:"Trending",bestseller:"Bestseller"}[d.tag]}</span>` : "";

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}
function counts() {
  document.querySelectorAll('[data-count="wish"]').forEach(el => {
    el.textContent = wishlist.length; el.classList.toggle("zero", !wishlist.length); });
  document.querySelectorAll('[data-count="bag"]').forEach(el => {
    el.textContent = cart.length; el.classList.toggle("zero", !cart.length); });
}
const sleeveLabel = d => d.sleeve === "Sleeveless" ? "Sleeveless" : d.sleeve + " sleeve";
const designLink = id => location.origin + location.pathname + "#/design/" + id;
function toggleWish(id, ev) {
  ev?.stopPropagation();
  wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
  store.set("vs-wishlist", wishlist); counts();
  toast(wishlist.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
  render();
}
function addToCart(id, buyNow) {
  cart.push({ designId: id, addedAt: Date.now() });
  store.set("vs-cart", cart); counts();
  toast("Added to Bag");
  if (buyNow) go("bag");
}

function card(d) {
  const wished = wishlist.includes(d.id);
  return `<article class="card" onclick="go('design',${d.id})" tabindex="0" role="button"
      aria-label="${d.name}, ${inr(d.price)}">
    <div class="ph">${badge(d)}
      <img src="${d.images[0]}" alt="${d.name} sample photo" loading="lazy">
      <span class="sample-photo">Sample photo</span>
      <button class="heart ${wished ? "on" : ""}" aria-label="Save to wishlist"
        onclick="toggleWish(${d.id},event)">${ICON.heart}</button>
    </div>
    <div class="info">
      <h3>${d.name}</h3>
      <p class="meta">${d.cat} · ${d.neck} · ${sleeveLabel(d)}</p>
      <div class="row"><span class="price">${inr(d.price)}</span>
        <span class="stars">${stars(d.rating)} (${d.reviews})</span></div>
      <p class="ready">Ready in ${d.days} days</p>
    </div></article>`;
}
const grid = list => list.length
  ? `<div class="grid">${list.map(card).join("")}</div>`
  : `<div class="empty"><h3>No design found</h3><p>Try a different search or filter.</p></div>`;

function section(title, list, tag, cat) {
  const action = cat ? `openCat('${cat}')` : `openTag('${tag}')`;
  return `<section class="wrap"><div class="sec-head"><div><h2>${title}</h2>
    <div class="gold-rule"></div></div>
    <button onclick="${action}">See all →</button></div>${grid(list)}</section>`;
}
function openCat(cat) { filters.cat = cat; filters.tag = ""; go("designs"); }
function openTag(tag) { filters.tag = tag; filters.cat = "All"; go("designs"); }

function home() {
  const catImg = { "Bridal":"assets/red.jpg", "Designer":"assets/blue.jpg",
    "Party Wear":"assets/green.jpg", "Daily Wear":"assets/green.jpg", "Aari / Maggam":"assets/red.jpg" };
  app.innerHTML = `
  <div class="hero">
    <img src="assets/red.jpg" alt="Custom stitched blouse sample photo">
    <div class="hero-shade"></div>
    <div class="hero-text">
      <h1>Your blouse, stitched to your size</h1>
      <p>Choose a design, give your measurements, and we stitch it for you.</p>
      <button class="btn" onclick="go('designs')">Order your blouse</button>
    </div>
  </div>

  <section class="wrap"><div class="sec-head"><div><h2>Shop by style</h2>
    <div class="gold-rule"></div></div></div>
    <div class="cats">${CATEGORIES.slice(1).map(c => `
      <button class="cat" onclick="openCat('${c}')">
        <img src="${catImg[c]}" alt="${c} sample photo">
        <span>${c}<small>${DESIGNS.filter(d => d.cat === c).length} designs</small></span>
      </button>`).join("")}</div>
  </section>

  ${section("Trending now", DESIGNS.filter(d => d.tag === "trending").slice(0, 4), "trending")}
  ${section("New arrivals", DESIGNS.filter(d => d.tag === "new").slice(0, 4), "new")}
  ${section("Best sellers", DESIGNS.filter(d => d.tag === "bestseller").slice(0, 4), "bestseller")}

  ${WHATSAPP_NUMBER ? `<section class="wrap"><div class="offer">
    <div><h2>First order offer</h2><p>Use this code when you order and save ₹100.</p></div>
    <span class="code">FIRST100</span></div>
  </section>` : ""}

  <section class="wrap"><div class="sec-head"><div><h2>How it works</h2>
    <div class="gold-rule"></div></div></div>
    <div class="steps">
      ${[["Choose a design","Pick the blouse style you like and customise the neck, sleeve and more."],
         ["Give your measurements","Follow our simple picture guide, or send a well-fitting old blouse."],
         ["Send your fabric","Courier your saree fabric to us, or choose our fabric."],
         ["Get it at home","We stitch, check the quality and deliver to your door."]]
        .map((s, i) => `<div class="step"><div class="num">${i + 1}</div>
          <h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}
    </div>
  </section>

  <section class="wrap"><div class="sec-head"><div><h2>Happy customers</h2>
    <div class="gold-rule"></div></div></div>
    <div class="reviews">${SAMPLE_REVIEWS.map(r => `
      <article class="review"><img src="${r.img}" alt="Customer blouse sample photo">
        <span class="sample-tag">Sample review</span>
        <p class="stars">${ICON.star.repeat(r.stars)}</p>
        <p>${r.text}</p><p class="muted"><strong>${r.name}</strong></p></article>`).join("")}
    </div>
  </section>

  <section class="wrap"><div class="sec-head"><div><h2>Questions</h2>
    <div class="gold-rule"></div></div></div>
    ${FAQS.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}
  </section>

  <section class="wrap"><div class="notice">
    <h3>Need help choosing?</h3>
    <p>Ordering opens soon. Till then, see our work on
    <a href="https://www.instagram.com/thevidyasingh" target="_blank" rel="noopener">Instagram</a>
    and <a href="https://www.youtube.com/@thevidyasingh" target="_blank" rel="noopener">YouTube</a>.</p>
  </div></section>`;
}

function filtered() {
  let list = DESIGNS.filter(d =>
    (!filters.tag || d.tag === filters.tag) &&
    (filters.cat === "All" || d.cat === filters.cat) &&
    (filters.neck === "All" || d.neck === filters.neck) &&
    (filters.sleeve === "All" || d.sleeve === filters.sleeve) &&
    (filters.price === "All" || d.price <= +filters.price) &&
    (filters.days === "All" || d.days <= +filters.days) &&
    (d.name + d.cat + d.neck + d.sleeve).toLowerCase().includes(filters.q.toLowerCase()));
  const s = filters.sort;
  if (s === "low") list.sort((a, b) => a.price - b.price);
  if (s === "high") list.sort((a, b) => b.price - a.price);
  if (s === "fast") list.sort((a, b) => a.days - b.days);
  if (s === "popular") list.sort((a, b) => b.reviews - a.reviews);
  return list;
}
const opts = (vals, cur) => vals.map(v =>
  `<option ${v === cur ? "selected" : ""}>${v}</option>`).join("");

function designs() {
  const necks = ["All", ...new Set(DESIGNS.map(d => d.neck))];
  const sleeves = ["All", ...new Set(DESIGNS.map(d => d.sleeve))];
  app.innerHTML = `<div class="wrap">
    <section style="padding-top:26px"><h1 style="font-size:38px;color:var(--pink)">${filters.tag ? {trending:"Trending now",new:"New arrivals",bestseller:"Best sellers"}[filters.tag] : "All designs"}</h1>
    <p class="muted">Sample catalogue — photos and prices will be replaced with real ones.</p>
    ${filters.tag ? `<p style="margin-top:10px"><button class="chip on" onclick="filters.tag='';render()">${filters.tag} ✕</button></p>` : ""}</section>
    <div class="tools">
      <div class="chips">${CATEGORIES.map(c =>
        `<button class="chip ${filters.cat === c ? "on" : ""}"
          onclick="filters.cat='${c}';filters.tag='';render()">${c}</button>`).join("")}</div>
      <div class="row">
        <input type="search" placeholder="Search design, neck, sleeve…" value="${filters.q}"
          oninput="filters.q=this.value;document.getElementById('results').innerHTML=grid(filtered())"
          aria-label="Search designs">
        <select aria-label="Sort" onchange="filters.sort=this.value;render()">
          ${[["popular","Most popular"],["low","Price: low to high"],
             ["high","Price: high to low"],["fast","Fastest delivery"]]
            .map(o => `<option value="${o[0]}" ${filters.sort === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}
        </select>
      </div>
      <div class="row">
        <select aria-label="Neck style" onchange="filters.neck=this.value;render()">${opts(necks, filters.neck)}</select>
        <select aria-label="Sleeve style" onchange="filters.sleeve=this.value;render()">${opts(sleeves, filters.sleeve)}</select>
        <select aria-label="Price" onchange="filters.price=this.value;render()">
          ${[["All","Any price"],["600","Under ₹600"],["1000","Under ₹1,000"],["1500","Under ₹1,500"],["99999","₹1,500+"]]
            .map(o => `<option value="${o[0]}" ${filters.price === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}
        </select>
        <select aria-label="Delivery time" onchange="filters.days=this.value;render()">
          ${[["All","Any time"],["5","Within 5 days"],["7","Within 7 days"],["10","Within 10 days"]]
            .map(o => `<option value="${o[0]}" ${filters.days === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}
        </select>
      </div>
    </div>
    <div id="results">${grid(filtered())}</div>
  </div>`;
}

let galleryIdx = 0;
function design(id) {
  const d = byId(id); if (!d) return go("designs");
  const photos = d.images;
  const wished = wishlist.includes(d.id);
  const similar = DESIGNS.filter(x => x.cat === d.cat && x.id !== d.id).slice(0, 4);
  const shareText = encodeURIComponent(
    `See this blouse design: ${d.name} — ${inr(d.price)} at Vidya Singh\n${designLink(d.id)}`);
  app.innerHTML = `<div class="wrap"><div class="detail">
    <div class="gallery">
      <div class="main" id="mainPhoto" onclick="this.classList.toggle('zoomed')"
           title="Tap to zoom">
        <img src="${photos[galleryIdx]}" alt="${d.name} sample photo">
        <span class="sample-photo">Sample photo</span></div>
      <p class="muted" style="margin-top:8px">Tap photo to zoom · Sample photos</p>
      ${photos.length > 1 ? `<div class="thumbs">${photos.map((p, i) => `
        <button class="${i === galleryIdx ? "on" : ""}" onclick="galleryIdx=${i};render()"
          aria-label="Photo ${i + 1}"><img src="${p}" alt=""></button>`).join("")}</div>` : ""}
    </div>
    <div>
      <p class="muted">${d.cat}</p>
      <h1>${d.name}</h1>
      <p class="stars">${stars(d.rating)} <span class="muted">(${d.reviews} sample reviews)</span></p>
      <p class="big-price">${inr(d.price)} <small>starting price · stitching only</small></p>
      <p>Order today, get it by <strong>${deliveryDate(d.days)}</strong> (${d.days} days).
         Express available for ₹200 extra.</p>
      <ul class="spec-list">
        <li><strong>Neck:</strong> ${d.neck}</li>
        <li><strong>Sleeve:</strong> ${sleeveLabel(d)}</li>
        <li><strong>Fabric:</strong> your saree fabric, or choose ours</li>
        <li><strong>Fitting:</strong> stitched to your measurements; free alteration within 7 days</li>
      </ul>
      <h3 style="font-size:22px">Add-ons</h3>
      <div>${ADDONS.map(a => `<div class="addon"><span>${a.name}</span>
        <strong>+ ${inr(a.price)}</strong></div>`).join("")}</div>
      <div class="actions">
        <button class="btn ghost" onclick="addToCart(${d.id},false)">Add to Bag</button>
        <button class="btn" onclick="addToCart(${d.id},true)">Buy now</button>
        <button class="icon-btn ${wished ? "on" : ""}" aria-label="Save to wishlist"
          onclick="toggleWish(${d.id},event)">${ICON.heart}</button>
        <a class="icon-btn" aria-label="Share on WhatsApp" target="_blank" rel="noopener"
           href="https://wa.me/?text=${shareText}">${ICON.share}</a>
      </div>
      ${WHATSAPP_NUMBER ? "" : `<p class="muted">Ordering opens soon.</p>`}
    </div>
  </div>
  <section><div class="sec-head"><div><h2>Customer photos</h2><div class="gold-rule"></div></div></div>
    <div class="reviews">${SAMPLE_REVIEWS.map(r => `
      <article class="review"><img src="${r.img}" alt="Customer sample photo">
        <span class="sample-tag">Sample review</span>
        <p class="stars">${ICON.star.repeat(r.stars)}</p><p>${r.text}</p>
        <p class="muted"><strong>${r.name}</strong></p></article>`).join("")}</div>
  </section>
  ${similar.length ? section("Similar designs", similar, "", d.cat) : ""}
  </div>`;
}

function simpleList(title, items, emptyText, action) {
  app.innerHTML = `<div class="wrap page"><h1>${title}</h1>
    ${items.length ? items.map(action).join("")
      : `<div class="empty"><h3>${emptyText}</h3>
         <p><button class="btn small" onclick="go('designs')">See designs</button></p></div>`}
  </div>`;
}
function wishlistPage() {
  simpleList("Your wishlist", wishlist.map(byId).filter(Boolean),
    "Nothing saved yet", d => `
    <div class="list-item"><img src="${d.images[0]}" alt="${d.name} sample photo">
      <div class="grow"><strong>${d.name}</strong><br>
      <span class="price">${inr(d.price)}</span> <span class="muted">· ${d.days} days</span></div>
      <button class="link-btn" onclick="go('design',${d.id})">View</button>
      <button class="link-btn" onclick="toggleWish(${d.id},event)">Remove</button></div>`);
}
function bagOrderText(total) {
  const lines = cart.map(c => byId(c.designId)).filter(Boolean)
    .map(d => `- ${d.name} — ${inr(d.price)}\n  ${designLink(d.id)}`);
  return encodeURIComponent(
    `Hello Vidya Singh, I want to order:\n${lines.join("\n")}\nTotal: ${inr(total)}`);
}
function bagPage() {
  const total = cart.reduce((s, c) => s + (byId(c.designId)?.price || 0), 0);
  simpleList("Your Bag", cart, "Your Bag is empty", (c, i) => {
    const d = byId(c.designId); if (!d) return "";
    return `<div class="list-item"><img src="${d.images[0]}" alt="${d.name} sample photo">
      <div class="grow"><strong>${d.name}</strong><br>
      <span class="price">${inr(d.price)}</span>
      </div>
      <button class="link-btn" onclick="cart.splice(${i},1);store.set('vs-cart',cart);counts();render()">Remove</button></div>`;
  });
  if (cart.length) app.innerHTML += `<div class="wrap page">
    <p style="font-size:20px">Total so far: <strong class="price">${inr(total)}</strong>
    <span class="muted">(add-ons and delivery extra)</span></p>
    ${WHATSAPP_NUMBER
      ? `<p style="margin-top:16px"><a class="btn" target="_blank" rel="noopener"
           href="https://wa.me/${WHATSAPP_NUMBER}?text=${bagOrderText(total)}">Order on WhatsApp</a></p>`
      : `<div class="notice"><strong>Ordering opens soon.</strong>
         Your Bag is saved on this phone.</div>`}
    </div>`;
}
function videosPage() {
  app.innerHTML = `<div class="wrap page"><h1>Videos</h1>
    <p class="muted">Watch our blouse designs and stitching videos on YouTube.
    Short design videos will appear here soon.</p>
    <p style="margin-top:16px"><a class="btn" target="_blank" rel="noopener"
      href="https://www.youtube.com/@thevidyasingh">Open YouTube channel</a></p></div>`;
}
function accountPage() {
  app.innerHTML = `<div class="wrap page"><h1>Your account</h1>
    <div class="notice">Your Bag and wishlist are saved on this phone.
    For help with an order, message us on Instagram or YouTube.</div>
    <p><button class="btn small" onclick="go('designs')">See designs</button></p></div>`;
}

function routeFromHash() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const name = parts[0] || "home";
  if (name === "design") return { name, arg: +(parts[1] || 0) || null };
  if (["home", "designs", "videos", "wishlist", "bag", "account"].includes(name))
    return { name, arg: null };
  if (name === "cart") return { name: "bag", arg: null };
  return { name: "home", arg: null };
}
let view = routeFromHash();
function go(name, arg = null) {
  const hash = name === "design" ? "#/design/" + arg : "#/" + name;
  if (location.hash === hash) { view = { name, arg }; render(); window.scrollTo({ top: 0 }); }
  else location.hash = hash;
}
function render() {
  counts();
  document.querySelectorAll(".bottombar button").forEach(b =>
    b.classList.toggle("on", b.dataset.go === view.name));
  ({ home, designs, design: () => design(view.arg), videos: videosPage,
     wishlist: wishlistPage, bag: bagPage, account: accountPage })[view.name]();
}
const scrollPositions = {};
window.addEventListener("scroll", () => {
  scrollPositions[location.hash || "#/home"] = window.scrollY;
}, { passive: true });
window.addEventListener("hashchange", () => {
  view = routeFromHash();
  if (view.name === "design") galleryIdx = 0;
  render();
  const saved = scrollPositions[location.hash];
  window.scrollTo({ top: view.name === "design" ? 0 : (saved || 0) });
});
document.querySelectorAll("[data-go]").forEach(b =>
  b.addEventListener("click", () => {
    if (b.dataset.go === "designs")
      filters = { q:"", cat:"All", neck:"All", sleeve:"All",
                  price:"All", days:"All", sort:"popular", tag:"" };
    go(b.dataset.go);
  }));
if (!location.hash) history.replaceState(null, "", "#/home");
view = routeFromHash();
render();

// ---- App shell: search, top-bar hide/show, WhatsApp float, PWA ----
const searchOverlay = document.getElementById("searchOverlay");
const searchInput = document.getElementById("searchInput");
const searchBody = document.getElementById("searchBody");
const POPULAR_SEARCHES = ["Bridal", "Boat neck", "Aari work"];
function recentSearches() { return store.get("vs-recent-searches", []); }
function saveRecent(q) {
  if (!q.trim()) return;
  store.set("vs-recent-searches",
    [q.trim(), ...recentSearches().filter(x => x !== q.trim())].slice(0, 6));
}
function searchHome() {
  const recent = recentSearches();
  searchBody.innerHTML = `
    ${recent.length ? `<h3>Recent searches</h3>${recent.map(q => `
      <div class="recent-row"><button onclick="runSearch('${q.replace(/'/g, "")}')">${q}</button></div>`).join("")}
      <div class="recent-row"><span></span>
        <button class="clear" onclick="store.set('vs-recent-searches',[]);searchHome()">Clear all</button></div>` : ""}
    <h3>Popular searches</h3>
    <div class="chips">${POPULAR_SEARCHES.map(q =>
      `<button class="chip" onclick="runSearch('${q}')">${q}</button>`).join("")}</div>`;
}
function searchSuggest(q) {
  const hits = DESIGNS.filter(d =>
    (d.name + " " + d.cat + " " + d.neck + " " + d.sleeve)
      .toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  searchBody.innerHTML = hits.length ? hits.map(d => `
    <button class="suggest" onclick="closeSearch();go('design',${d.id})">
      <img src="${d.images[0]}" alt="${d.name} sample photo">
      <span class="grow"><strong>${d.name}</strong><br>
      <span class="muted">${d.cat} · ${d.neck}</span></span>
      <span class="price">${inr(d.price)}</span></button>`).join("")
    : `<div class="empty"><h3>No design found</h3><p>Try "Bridal" or "Boat neck".</p></div>`;
}
function runSearch(q) {
  saveRecent(q);
  filters.q = q; filters.cat = "All"; filters.tag = "";
  closeSearch(); go("designs");
}
function openSearch() {
  searchOverlay.hidden = false;
  searchInput.value = ""; searchHome();
  setTimeout(() => searchInput.focus(), 50);
}
function closeSearch() { searchOverlay.hidden = true; }
document.getElementById("openSearch").addEventListener("click", openSearch);
document.getElementById("closeSearch").addEventListener("click", closeSearch);
searchInput.addEventListener("input", () =>
  searchInput.value.trim() ? searchSuggest(searchInput.value.trim()) : searchHome());
searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter" && searchInput.value.trim()) runSearch(searchInput.value.trim());
  if (e.key === "Escape") closeSearch();
});

let lastScrollY = window.scrollY;
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  const bar = document.getElementById("topbar");
  if (y > 120 && y > lastScrollY + 4) bar.classList.add("hide");
  else if (y < lastScrollY - 4 || y <= 120) bar.classList.remove("hide");
  lastScrollY = y;
}, { passive: true });

if (WHATSAPP_NUMBER) {
  const wa = document.getElementById("waFloat");
  wa.href = "https://wa.me/" + WHATSAPP_NUMBER;
  wa.hidden = false;
}
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
