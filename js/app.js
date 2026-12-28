// Vidya Singh shop — Phase 1: design, home, catalogue, design page.
// Cart/wishlist are saved on this device; customise/measurements/checkout come in Phase 2.
const app = document.getElementById("app");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
let wishlist = store.get("vs-wishlist", []);
let cart = store.get("vs-cart", []);
let filters = { q:"", cat:"All", neck:"All", sleeve:"All", price:"All", days:"All", sort:"popular" };

const inr = n => "₹" + n.toLocaleString("en-IN");
const byId = id => DESIGNS.find(d => d.id === id);
const deliveryDate = days => new Date(Date.now() + days * 864e5)
  .toLocaleDateString("en-IN", { weekday:"short", day:"numeric", month:"short" });
const stars = r => "★ " + r.toFixed(1);
const badge = d => d.tag ? `<span class="badge">${d.tag === "new" ? "New" : d.tag}</span>` : "";

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}
function counts() {
  document.getElementById("wishCount").textContent = wishlist.length;
  document.getElementById("cartCount").textContent = cart.length;
}
function toggleWish(id, ev) {
  ev?.stopPropagation();
  wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
  store.set("vs-wishlist", wishlist); counts();
  toast(wishlist.includes(id) ? "Saved to wishlist ♡" : "Removed from wishlist");
  render();
}
function addToCart(id, buyNow) {
  cart.push({ designId: id, addedAt: Date.now() });
  store.set("vs-cart", cart); counts();
  toast(buyNow ? "Added — customise & measurements come in the next step" : "Added to cart 🛒");
  if (buyNow) go("cart");
}

function card(d) {
  const wished = wishlist.includes(d.id);
  return `<article class="card" onclick="go('design',${d.id})" tabindex="0" role="button"
      aria-label="${d.name}, ${inr(d.price)}">
    <div class="ph">${badge(d)}
      <img src="${d.img}" alt="${d.name} sample photo" loading="lazy"
           style="filter:hue-rotate(${d.hue}deg)">
      <button class="heart" aria-label="Save to wishlist"
        onclick="toggleWish(${d.id},event)">${wished ? "♥" : "♡"}</button>
    </div>
    <div class="info">
      <h3>${d.name}</h3>
      <p class="meta">${d.cat} · ${d.neck} · ${d.sleeve} sleeve</p>
      <div class="row"><span class="price">${inr(d.price)}</span>
        <span class="stars">${stars(d.rating)} (${d.reviews})</span></div>
      <p class="meta">Ready in ${d.days} days</p>
    </div></article>`;
}
const grid = list => list.length
  ? `<div class="grid">${list.map(card).join("")}</div>`
  : `<div class="empty"><h3>No design found</h3><p>Try a different search or filter.</p></div>`;

function section(title, list, cat) {
  return `<section class="wrap"><div class="sec-head"><div><h2>${title}</h2>
    <div class="gold-rule"></div></div>
    <button onclick="openCat('${cat}')">See all →</button></div>${grid(list)}</section>`;
}
function openCat(cat) { filters.cat = cat; go("designs"); }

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

  ${section("Trending now", DESIGNS.filter(d => d.tag === "trending").slice(0, 4), "All")}
  ${section("New arrivals", DESIGNS.filter(d => d.tag === "new").slice(0, 4), "All")}
  ${section("Best sellers", DESIGNS.filter(d => d.tag === "bestseller").slice(0, 4), "All")}

  <section class="wrap"><div class="offer">
    <div><h2>First order offer</h2><p>Use this code at checkout and save ₹100.</p></div>
    <span class="code">FIRST100</span></div>
  </section>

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
        <p class="stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</p>
        <p>${r.text}</p><p class="muted"><strong>${r.name}</strong></p></article>`).join("")}
    </div>
  </section>

  <section class="wrap"><div class="sec-head"><div><h2>Questions</h2>
    <div class="gold-rule"></div></div></div>
    ${FAQS.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}
  </section>

  <section class="wrap"><div class="notice">
    <h3>Need help choosing?</h3>
    <p>WhatsApp help is coming soon. Till then, see our work on
    <a href="https://www.instagram.com/thevidyasingh" target="_blank" rel="noopener">Instagram</a>
    and <a href="https://www.youtube.com/@thevidyasingh" target="_blank" rel="noopener">YouTube</a>.</p>
  </div></section>`;
}

function filtered() {
  let list = DESIGNS.filter(d =>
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
    <section style="padding-top:26px"><h1 style="font-size:38px;color:var(--pink)">All designs</h1>
    <p class="muted">Sample catalogue — photos and prices will be replaced with real ones.</p></section>
    <div class="tools">
      <div class="chips">${CATEGORIES.map(c =>
        `<button class="chip ${filters.cat === c ? "on" : ""}"
          onclick="filters.cat='${c}';render()">${c}</button>`).join("")}</div>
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
  const photos = [d.img, "assets/blue.jpg", "assets/green.jpg", "assets/red.jpg"]
    .filter((v, i, a) => a.indexOf(v) === i);
  const wished = wishlist.includes(d.id);
  const similar = DESIGNS.filter(x => x.cat === d.cat && x.id !== d.id).slice(0, 4);
  const shareText = encodeURIComponent(
    `See this blouse design: ${d.name} — ${inr(d.price)} at Vidya Singh`);
  app.innerHTML = `<div class="wrap"><div class="detail">
    <div class="gallery">
      <div class="main" id="mainPhoto" onclick="this.classList.toggle('zoomed')"
           title="Tap to zoom">
        <img src="${photos[galleryIdx]}" alt="${d.name} sample photo"
             style="filter:hue-rotate(${galleryIdx === 0 ? d.hue : 0}deg)"></div>
      <p class="muted" style="margin-top:8px">Tap photo to zoom · Sample photos</p>
      <div class="thumbs">${photos.map((p, i) => `
        <button class="${i === galleryIdx ? "on" : ""}" onclick="galleryIdx=${i};render()"
          aria-label="Photo ${i + 1}"><img src="${p}" alt=""></button>`).join("")}</div>
    </div>
    <div>
      <p class="muted">${d.cat}</p>
      <h1>${d.name}</h1>
      <p class="stars">${stars(d.rating)} <span class="muted">(${d.reviews} sample reviews)</span></p>
      <p class="big-price">${inr(d.price)} <small>starting price · stitching only</small></p>
      <p>Order today, get it by <strong>${deliveryDate(d.days)}</strong> (${d.days} days).
         Express available for ₹200 extra.</p>
      <ul class="spec-list">
        <li><strong>Neck:</strong> ${d.neck} (you can change it in the next step)</li>
        <li><strong>Sleeve:</strong> ${d.sleeve}</li>
        <li><strong>Fabric:</strong> your saree fabric, or choose ours at checkout</li>
        <li><strong>Fitting:</strong> stitched to your measurements; free alteration within 7 days</li>
      </ul>
      <h3 style="font-size:22px">Add-ons</h3>
      <div>${ADDONS.map(a => `<div class="addon"><span>${a.name}</span>
        <strong>+ ${inr(a.price)}</strong></div>`).join("")}</div>
      <div class="actions">
        <button class="btn ghost" onclick="addToCart(${d.id},false)">Add to cart</button>
        <button class="btn" onclick="addToCart(${d.id},true)">Buy now</button>
        <button class="icon-btn" aria-label="Save to wishlist"
          onclick="toggleWish(${d.id},event)">${wished ? "♥" : "♡"}</button>
        <a class="icon-btn" aria-label="Share on WhatsApp" target="_blank" rel="noopener"
           href="https://wa.me/?text=${shareText}">↗</a>
      </div>
      <p class="muted">Next step after this: customise the neck, sleeve and more,
         then give your measurements. (Coming in Phase 2.)</p>
    </div>
  </div>
  <section><div class="sec-head"><div><h2>Customer photos</h2><div class="gold-rule"></div></div></div>
    <div class="reviews">${SAMPLE_REVIEWS.map(r => `
      <article class="review"><img src="${r.img}" alt="Customer sample photo">
        <span class="sample-tag">Sample review</span>
        <p class="stars">${"★".repeat(r.stars)}</p><p>${r.text}</p>
        <p class="muted"><strong>${r.name}</strong></p></article>`).join("")}</div>
  </section>
  ${similar.length ? section("Similar designs", similar, d.cat) : ""}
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
    <div class="list-item"><img src="${d.img}" alt="" style="filter:hue-rotate(${d.hue}deg)">
      <div class="grow"><strong>${d.name}</strong><br>
      <span class="price">${inr(d.price)}</span> <span class="muted">· ${d.days} days</span></div>
      <button class="link-btn" onclick="go('design',${d.id})">View</button>
      <button class="link-btn" onclick="toggleWish(${d.id},event)">Remove</button></div>`);
}
function cartPage() {
  const total = cart.reduce((s, c) => s + (byId(c.designId)?.price || 0), 0);
  simpleList("Your cart", cart, "Your cart is empty", (c, i) => {
    const d = byId(c.designId); if (!d) return "";
    return `<div class="list-item"><img src="${d.img}" alt="" style="filter:hue-rotate(${d.hue}deg)">
      <div class="grow"><strong>${d.name}</strong><br>
      <span class="price">${inr(d.price)}</span>
      <span class="muted">· customise & measurements in next step</span></div>
      <button class="link-btn" onclick="cart.splice(${i},1);store.set('vs-cart',cart);counts();render()">Remove</button></div>`;
  });
  if (cart.length) app.innerHTML += `<div class="wrap page">
    <p style="font-size:20px">Total so far: <strong class="price">${inr(total)}</strong>
    <span class="muted">(add-ons and delivery added at checkout)</span></p>
    <div class="notice"><strong>Phase 2 is next:</strong> customise, measurements and checkout
    will be added here. Your cart is saved on this phone.</div></div>`;
}
function accountPage() {
  app.innerHTML = `<div class="wrap page"><h1>Your account</h1>
    <div class="notice"><strong>Coming in Phase 3:</strong> log in with mobile OTP, Google or email;
    saved addresses and measurements; order history and tracking.</div>
    <p><button class="btn small" onclick="go('designs')">See designs</button></p></div>`;
}

const _q = new URLSearchParams(location.search);
let view = { name: _q.get("view") || "home", arg: +(_q.get("id") || 0) || null };
function go(name, arg = null) {
  view = { name, arg };
  if (name === "design") galleryIdx = 0;
  render();
  window.scrollTo({ top: 0 });
}
function render() {
  counts();
  document.querySelectorAll(".bottombar button").forEach(b =>
    b.classList.toggle("on", b.dataset.go === view.name));
  ({ home, designs, design: () => design(view.arg), wishlist: wishlistPage,
     cart: cartPage, account: accountPage })[view.name]();
}
document.querySelectorAll("[data-go]").forEach(b =>
  b.addEventListener("click", () => go(b.dataset.go)));
render();
