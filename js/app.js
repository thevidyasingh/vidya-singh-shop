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
let filters = { q:"", cat:"All", neck:"All", sleeve:"All", price:"All", days:"All", sort:"popular", tag:"", occasion:"All" };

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
      <div class="row"><span class="price">${inr(d.price)}</span></div>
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
function resetFilters() {
  filters = { q:"", cat:"All", neck:"All", sleeve:"All", price:"All",
              days:"All", sort:"popular", tag:"", occasion:"All" };
}
function openCat(cat) { resetFilters(); filters.cat = cat; go("designs"); }
function openTag(tag) { resetFilters(); filters.tag = tag; go("designs"); }
function openNeck(neck) { resetFilters(); filters.neck = neck; go("designs"); }
function openPrice(price) { resetFilters(); filters.price = String(price); go("designs"); }
function openOccasion(occ) { resetFilters(); filters.occasion = occ; go("designs"); }

const NECK_DRAWINGS = {
  "Boat Neck": "M20 30 Q60 48 100 30",
  "V Neck": "M25 25 L60 75 L95 25",
  "Sweetheart": "M25 35 Q42 15 60 38 Q78 15 95 35",
  "Deep Back": "M25 20 Q60 95 95 20",
  "High Neck": "M30 35 Q60 25 90 35",
  "Round": "M25 28 Q60 70 95 28",
};
function neckDrawing(neck) {
  return `<svg viewBox="0 0 120 100" fill="none" stroke="currentColor"
    stroke-width="3" stroke-linecap="round" aria-hidden="true">
    <path d="M15 95 L15 45 Q15 25 35 18 M105 95 L105 45 Q105 25 85 18" opacity=".35"/>
    <path d="${NECK_DRAWINGS[neck]}"/></svg>`;
}
let bannerTimer = null;
function home() {
  const catImg = { "Bridal":"assets/red.jpg", "Designer":"assets/blue.jpg",
    "Party Wear":"assets/green.jpg", "Daily Wear":"assets/green.jpg", "Aari / Maggam":"assets/red.jpg" };
  const catLabel = { "Party Wear":"Party", "Daily Wear":"Daily", "Aari / Maggam":"Aari/Maggam" };
  const pincode = store.get("vs-pincode", "");
  const banners = [
    ["Wedding season", "Bridal blouses stitched to your size", "assets/red.jpg", "openCat('Bridal')", "Shop bridal"],
    ["New arrivals", "Fresh designs just added", "assets/blue.jpg", "openTag('new')", "See new"],
    ["Made to your size", "Your measurements, our stitching", "assets/green.jpg", "go('designs')", "Choose a design"],
    ["First order offer", WHATSAPP_NUMBER ? "Save ₹100 with FIRST100" : "Ordering opens soon", "assets/red.jpg", "go('designs')", "See designs"],
  ];
  const rowSection = (title, list, tag) => `
    <section class="wrap"><div class="sec-head"><h2>${title}</h2>
      <button onclick="openTag('${tag}')">See all</button></div>
      <div class="card-row">${list.map(card).join("")}</div></section>`;
  app.innerHTML = `
  <div class="pincode-strip wrap">
    <span>Deliver to: <strong>${pincode || "add pincode"}</strong></span>
    <button class="link-btn" onclick="editPincode()">${pincode ? "Change" : "Add"}</button>
    <span id="pincodeEdit"></span>
  </div>

  <nav class="bubbles wrap" aria-label="Categories">
    ${CATEGORIES.slice(1).map(c => `
      <button class="bubble" onclick="openCat('${c}')">
        <img src="${catImg[c]}" alt="${c} sample photo">
        <span>${catLabel[c] || c}</span></button>`).join("")}
  </nav>

  <div class="banner-wrap wrap">
    <div class="banner-track" id="bannerTrack">
      ${banners.map(b => `
      <article class="banner">
        <img src="${b[2]}" alt="Blouse sample photo">
        <div class="banner-shade"></div>
        <div class="banner-text"><h2>${b[0]}</h2><p>${b[1]}</p>
          <button class="btn" onclick="${b[3]}">${b[4]}</button></div>
        <span class="sample-photo">Sample photo</span>
      </article>`).join("")}
    </div>
    <div class="dots" id="bannerDots">${banners.map((_, i) =>
      `<button aria-label="Banner ${i + 1}" class="${i === 0 ? "on" : ""}"
        onclick="bannerGo(${i})"></button>`).join("")}</div>
  </div>

  <section class="wrap"><div class="sec-head"><h2>Shop by neck</h2></div>
    <div class="neck-grid">${Object.keys(NECK_DRAWINGS).map(n => `
      <button class="neck-tile" onclick="openNeck('${n}')">${neckDrawing(n)}
        <span>${n.replace(" Neck", "")}</span></button>`).join("")}</div>
  </section>

  ${rowSection("Trending", DESIGNS.filter(d => d.tag === "trending"), "trending")}

  <section class="wrap"><div class="sec-head"><h2>Shop by price</h2></div>
    <div class="price-tiles">${[600, 1000, 1500].map(v => `
      <button class="price-tile" onclick="openPrice(${v})">Under ${inr(v)}</button>`).join("")}
    </div></section>

  <section class="wrap"><div class="sec-head"><h2>Shop by occasion</h2></div>
    <div class="price-tiles">${OCCASIONS.map(o => `
      <button class="price-tile" onclick="openOccasion('${o}')">${o}</button>`).join("")}
    </div></section>

  <section class="wrap"><div class="sec-head"><h2>New arrivals</h2>
    <button onclick="openTag('new')">See all</button></div>
    ${grid(DESIGNS.filter(d => d.tag === "new").slice(0, 4))}</section>

  <section class="wrap"><div class="sec-head"><h2>Watch &amp; Shop</h2></div>
    ${SHORTS.length ? `<div class="shorts-row">${SHORTS.map(v => `
      <article class="short-card">
        <button class="short-thumb" onclick="playShort(this, '${v.id}')"
          aria-label="Play video ${v.title || ""}">
          <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="Video thumbnail" loading="lazy">
          <span class="play-badge">Play</span></button>
        ${v.designId ? `<button class="btn small" onclick="go('design',${v.designId})">Order this design</button>` : ""}
      </article>`).join("")}</div>`
    : `<div class="notice">Design videos are coming soon. Watch our work on
       <a href="https://www.youtube.com/@thevidyasingh" target="_blank" rel="noopener">YouTube</a>.</div>`}
  </section>

  ${rowSection("Best sellers", DESIGNS.filter(d => d.tag === "bestseller"), "bestseller")}

  ${WHATSAPP_NUMBER ? `<section class="wrap">
    <button class="offer offer-btn" onclick="copyOffer()">
      <span><strong>First order offer</strong><br>Tap to copy the code and save ₹100</span>
      <span class="code">FIRST100</span></button></section>` : ""}

  <section class="wrap"><div class="sec-head"><h2>How it works</h2></div>
    <div class="steps stitch-steps">
      ${[["Choose a design","Pick the blouse style you like."],
         ["Give your measurements","Follow our simple picture guide, or send a well-fitting old blouse."],
         ["Send your fabric","Courier your saree fabric to us, or choose our fabric."],
         ["Get it at home","We stitch, check the quality and deliver to your door."]]
        .map((s, i) => `<div class="step"><div class="num">${i + 1}</div>
          <h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}
    </div></section>

  <section class="wrap"><div class="promise-strip">
    <span>Made to your size</span>
    <span>Free alteration within 7 days</span>
    <span>Delivery across India</span>
  </div></section>

  <section class="wrap"><div class="sec-head"><h2>Questions</h2></div>
    ${FAQS.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}
  </section>`;
  startBanner();
}
function editPincode() {
  document.getElementById("pincodeEdit").innerHTML = `
    <input id="pincodeInput" inputmode="numeric" maxlength="6" placeholder="Pincode"
      value="${store.get("vs-pincode", "")}" aria-label="Delivery pincode">
    <button class="btn small" onclick="savePincode()">Save</button>`;
  document.getElementById("pincodeInput").focus();
}
function savePincode() {
  const v = document.getElementById("pincodeInput").value.trim();
  if (!/^\d{6}$/.test(v)) { toast("Enter a 6-digit pincode"); return; }
  store.set("vs-pincode", v); render(); toast("Pincode saved");
}
function bannerGo(i) {
  const track = document.getElementById("bannerTrack");
  if (track) track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
}
function startBanner() {
  clearInterval(bannerTimer);
  document.body.classList.toggle("listing", view.name === "designs");
  document.body.classList.toggle("product", view.name === "design");
  const track = document.getElementById("bannerTrack");
  if (!track) return;
  const dots = document.querySelectorAll("#bannerDots button");
  const sync = () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((d, j) => d.classList.toggle("on", j === i));
  };
  track.addEventListener("scroll", sync, { passive: true });
  let paused = false;
  track.addEventListener("touchstart", () => paused = true, { passive: true });
  track.addEventListener("touchend", () => setTimeout(() => paused = false, 3000), { passive: true });
  track.addEventListener("mouseenter", () => paused = true);
  track.addEventListener("mouseleave", () => paused = false);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  bannerTimer = setInterval(() => {
    if (paused || !document.body.contains(track)) return;
    const next = (Math.round(track.scrollLeft / track.clientWidth) + 1) % dots.length;
    bannerGo(next);
  }, 4000);
}
function copyOffer() {
  navigator.clipboard?.writeText("FIRST100");
  toast("Code FIRST100 copied");
}
function playShort(btn, id) {
  btn.outerHTML = `<iframe class="short-player" title="Design video"
    src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"
    allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
}

function filtered() {
  let list = DESIGNS.filter(d =>
    (!filters.tag || d.tag === filters.tag) &&
    (filters.cat === "All" || d.cat === filters.cat) &&
    (filters.occasion === "All" || d.occasion === filters.occasion) &&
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
  if (s === "new") list.sort((a, b) =>
    (b.tag === "new") - (a.tag === "new") || b.id - a.id);
  return list;
}
const SORT_OPTIONS = [
  ["popular", "Popular"], ["new", "New"], ["low", "Price: low to high"],
  ["high", "Price: high to low"], ["fast", "Fastest"],
];
const FILTER_GROUPS = [
  ["cat", "Category", () => CATEGORIES],
  ["neck", "Neck", () => ["All", ...new Set(DESIGNS.map(d => d.neck))]],
  ["sleeve", "Sleeve", () => ["All", ...new Set(DESIGNS.map(d => d.sleeve))]],
  ["price", "Price", () => [["All", "Any price"], ["600", "Under ₹600"],
    ["1000", "Under ₹1,000"], ["1500", "Under ₹1,500"]]],
  ["days", "Delivery time", () => [["All", "Any time"], ["5", "Within 5 days"],
    ["7", "Within 7 days"], ["10", "Within 10 days"]]],
  ["occasion", "Occasion", () => ["All", ...OCCASIONS]],
];
let draftFilters = null;
let activeFilterGroup = "cat";

function appliedChips() {
  const chips = [];
  const add = (label, clear) =>
    chips.push(`<button class="chip on" onclick="${clear}">${label} ✕</button>`);
  if (filters.tag) add({trending:"Trending",new:"New",bestseller:"Best sellers"}[filters.tag],
    "filters.tag='';render()");
  if (filters.cat !== "All") add(filters.cat, "filters.cat='All';render()");
  if (filters.neck !== "All") add(filters.neck, "filters.neck='All';render()");
  if (filters.sleeve !== "All") add(sleeveLabel({sleeve:filters.sleeve}),
    "filters.sleeve='All';render()");
  if (filters.price !== "All") add("Under " + inr(+filters.price),
    "filters.price='All';render()");
  if (filters.days !== "All") add("Within " + filters.days + " days",
    "filters.days='All';render()");
  if (filters.occasion !== "All") add(filters.occasion,
    "filters.occasion='All';render()");
  if (filters.q) add('"' + filters.q + '"', "filters.q='';render()");
  return chips.length
    ? `<div class="chips applied">${chips.join("")}</div>` : "";
}
function designs() {
  const list = filtered();
  const title = filters.tag
    ? {trending:"Trending",new:"New arrivals",bestseller:"Best sellers"}[filters.tag]
    : filters.cat !== "All" ? filters.cat
    : filters.occasion !== "All" ? filters.occasion
    : "All designs";
  app.innerHTML = `<div class="wrap listing-page">
    <section style="padding-top:16px">
      <h1 class="listing-title">${title}</h1>
      <p class="muted">${list.length} design${list.length === 1 ? "" : "s"} ·
        sample photos and prices</p>
      ${appliedChips()}
    </section>
    <div id="results">${list.length ? grid(list)
      : `<div class="empty"><h3>No design found</h3>
         <p>Try removing a filter.</p>
         <p style="margin-top:12px"><button class="btn small"
           onclick="resetFilters();render()">Clear filters</button></p></div>`}
    </div>
  </div>
  <div class="sort-filter-bar">
    <button onclick="openSort()">Sort</button>
    <span class="bar-divider"></span>
    <button onclick="openFilter()">Filter${activeFilterCount()
      ? ` <i class="tab-count inline-count">${activeFilterCount()}</i>` : ""}</button>
  </div>
  <div id="sheetRoot"></div>`;
}
function activeFilterCount() {
  return [filters.cat !== "All", filters.neck !== "All",
    filters.sleeve !== "All", filters.price !== "All",
    filters.days !== "All", filters.occasion !== "All"].filter(Boolean).length;
}
function closeSheet() {
  document.getElementById("sheetRoot").innerHTML = "";
}
function openSort() {
  document.getElementById("sheetRoot").innerHTML = `
  <div class="sheet-backdrop" onclick="closeSheet()"></div>
  <div class="sheet" role="dialog" aria-label="Sort designs">
    <div class="sheet-handle"></div>
    <h3>Sort by</h3>
    ${SORT_OPTIONS.map(o => `
      <button class="sheet-option ${filters.sort === o[0] ? "on" : ""}"
        onclick="filters.sort='${o[0]}';closeSheet();render()">
        <span>${o[1]}</span>${filters.sort === o[0] ? "<span>✓</span>" : ""}
      </button>`).join("")}
  </div>`;
}
function openFilter() {
  draftFilters = { ...filters };
  activeFilterGroup = "cat";
  renderFilterSheet();
}
function draftCount() {
  const keep = filters;
  filters = draftFilters;
  const n = filtered().length;
  filters = keep;
  return n;
}
function renderFilterSheet() {
  const group = FILTER_GROUPS.find(g => g[0] === activeFilterGroup);
  const options = group[2]().map(o => Array.isArray(o) ? o : [o, o]);
  document.getElementById("sheetRoot").innerHTML = `
  <div class="sheet-backdrop" onclick="closeSheet()"></div>
  <div class="sheet sheet-full" role="dialog" aria-label="Filter designs">
    <div class="sheet-head">
      <h3>Filters</h3>
      <button class="link-btn" onclick="closeSheet()">Close</button>
    </div>
    <div class="filter-body">
      <div class="filter-groups">
        ${FILTER_GROUPS.map(g => `
          <button class="${g[0] === activeFilterGroup ? "on" : ""}"
            onclick="activeFilterGroup='${g[0]}';renderFilterSheet()">${g[1]}</button>`).join("")}
      </div>
      <div class="filter-options">
        ${options.map(o => `
          <button class="sheet-option ${String(draftFilters[group[0]]) === String(o[0]) ? "on" : ""}"
            onclick="draftFilters.${group[0]}='${o[0]}';renderFilterSheet()">
            <span>${o[1]}</span>
            ${String(draftFilters[group[0]]) === String(o[0]) ? "<span>✓</span>" : ""}
          </button>`).join("")}
      </div>
    </div>
    <div class="sheet-foot">
      <button class="btn ghost" onclick="draftFilters={...draftFilters,cat:'All',neck:'All',sleeve:'All',price:'All',days:'All',occasion:'All'};renderFilterSheet()">Clear all</button>
      <button class="btn" onclick="filters=draftFilters;closeSheet();render()">Show ${draftCount()} designs</button>
    </div>
  </div>`;
}

// Delivery estimate inputs — set these when LILA confirms the numbers.
// Until then the page shows stitching days only and invents nothing.
const FABRIC_PICKUP_DAYS = null;
const COURIER_DAYS = null;
const NECK_OPTIONS = ["Boat Neck", "V Neck", "Sweetheart", "Deep Back", "High Neck", "Round"];
const SLEEVE_OPTIONS = ["Sleeveless", "Short", "Elbow", "Full"];
let customise = null;

function designTotal(d) {
  return d.price + [...customise.addons]
    .reduce((sum, id) => sum + (ADDONS.find(a => a.id === id)?.price || 0), 0);
}
function design(id) {
  const d = byId(id); if (!d) return go("designs");
  if (!customise || customise.designId !== d.id) {
    customise = { designId: d.id, neck: d.neck, sleeve: d.sleeve,
                  addons: new Set(), fabric: "send", sendBy: "courier" };
  }
  const photos = d.images;
  const wished = wishlist.includes(d.id);
  const similar = DESIGNS.filter(x => x.cat === d.cat && x.id !== d.id).slice(0, 4);
  const shareText = encodeURIComponent(
    `See this blouse design: ${d.name} — ${inr(d.price)} at Vidya Singh\n${designLink(d.id)}`);
  const totalDays = (FABRIC_PICKUP_DAYS != null && COURIER_DAYS != null)
    ? d.days + FABRIC_PICKUP_DAYS + COURIER_DAYS : null;
  app.innerHTML = `<div class="product-page">
    <div class="gallery-full">
      <div class="gallery-track" id="galleryTrack">
        ${photos.map((p, i) => `
        <button class="gallery-slide" onclick="openPhoto('${p}')"
          aria-label="Open photo ${i + 1} full screen">
          <img src="${p}" alt="${d.name} sample photo">
          <span class="sample-photo">Sample photo</span>
        </button>`).join("")}
      </div>
      ${photos.length > 1 ? `<div class="dots gallery-dots" id="galleryDots">
        ${photos.map((_, i) => `<button aria-label="Photo ${i + 1}"
          class="${i === 0 ? "on" : ""}"></button>`).join("")}</div>` : ""}
      <button class="float-btn float-back" onclick="history.back()" aria-label="Back">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
      </button>
      <div class="float-right">
        <a class="float-btn" aria-label="Share on WhatsApp" target="_blank" rel="noopener"
           href="https://wa.me/?text=${shareText}">${ICON.share}</a>
        <button class="float-btn ${wished ? "on" : ""}" aria-label="Save to wishlist"
          onclick="toggleWish(${d.id},event)">${ICON.heart}</button>
      </div>
    </div>

    <div class="wrap product-body">
      <p class="muted">${d.cat}</p>
      <h1>${d.name}</h1>
      <p class="big-price">Stitching from ${inr(d.price)}</p>
      <p class="muted">Fabric not included</p>
      <p class="ready" style="margin-top:8px">${totalDays != null
        ? `Expected delivery by ${deliveryDate(totalDays)} (${d.days} days stitching + ${FABRIC_PICKUP_DAYS} days fabric pickup + ${COURIER_DAYS} days courier)`
        : `Ready in ${d.days} days after we receive your fabric`}</p>

      <h3 class="option-title">Neck style</h3>
      <div class="neck-grid neck-select">${NECK_OPTIONS.map(n => `
        <button class="neck-tile ${customise.neck === n ? "on" : ""}"
          onclick="customise.neck='${n}';render()">${neckDrawing(n)}
          <span>${n.replace(" Neck", "")}</span></button>`).join("")}</div>

      <h3 class="option-title">Sleeve</h3>
      <div class="chips">${SLEEVE_OPTIONS.map(sv => `
        <button class="chip ${customise.sleeve === sv ? "on" : ""}"
          onclick="customise.sleeve='${sv}';render()">${sleeveLabel({sleeve:sv})}</button>`).join("")}
      </div>

      <h3 class="option-title">Add-ons</h3>
      <div>${ADDONS.map(a => `
        <label class="addon-check">
          <input type="checkbox" ${customise.addons.has(a.id) ? "checked" : ""}
            onchange="toggleAddon('${a.id}', this.checked)">
          <span class="grow">${a.name}</span>
          <strong>+ ${inr(a.price)}</strong>
        </label>`).join("")}</div>

      <h3 class="option-title">Fabric</h3>
      <label class="addon-check">
        <input type="radio" name="fabric" ${customise.fabric === "send" ? "checked" : ""}
          onchange="customise.fabric='send';render()">
        <span class="grow">I'll send my saree fabric</span></label>
      ${customise.fabric === "send" ? `<div class="chips sub-chips">
        ${[["courier","By courier"],["pickup","Prayagraj pickup"],["drop","Drop at shop"]]
          .map(o => `<button class="chip ${customise.sendBy === o[0] ? "on" : ""}"
            onclick="customise.sendBy='${o[0]}';render()">${o[1]}</button>`).join("")}
      </div>` : ""}
      <label class="addon-check">
        <input type="radio" name="fabric" ${customise.fabric === "ours" ? "checked" : ""}
          onchange="customise.fabric='ours';render()">
        <span class="grow">Use your fabric</span>
        <span class="muted">charge confirmed before stitching</span></label>

      <div class="measure-row">
        <button class="btn ghost" onclick="measureState=null;go('measure')">${customise.measurementProfile || store.get("vs-measure-selected","")
          ? "Measurements: " + (customise.measurementProfile || store.get("vs-measure-selected",""))
          : "Add measurements"}</button>
        <a href="#/page/measure">How to measure</a>
      </div>
      ${WHATSAPP_NUMBER ? `<p style="margin-top:12px">
        <a class="btn ghost" target="_blank" rel="noopener"
          href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Reference photo for " + d.name + "\n" + designLink(d.id))}">Send reference photo on WhatsApp</a></p>`
      : `<p class="muted" style="margin-top:12px">Ordering opens soon.</p>`}

      <div style="margin-top:24px">
        <details><summary>Details</summary>
          <p>${d.cat} blouse, ${customise.neck.toLowerCase()}, ${sleeveLabel(customise).toLowerCase()}.
          Stitched to your measurements. Sample photo shown until real photos are added.</p></details>
        <details><summary>Delivery</summary>
          <p>Stitching takes ${d.days} days after we receive your fabric.
          We deliver across India.</p></details>
        <details><summary>Alteration policy</summary>
          <p>If the fitting is not right, tell us within 7 days and we will
          alter it free of cost.</p></details>
      </div>
    </div>

    ${similar.length ? `<section class="wrap">
      <div class="sec-head"><h2>Similar designs</h2>
        <button onclick="openCat('${d.cat}')">See all</button></div>
      <div class="card-row">${similar.map(card).join("")}</div></section>` : ""}

    <div class="sticky-bag-bar">
      <div><span class="muted">Total</span><br>
        <strong class="price">${inr(designTotal(d))}</strong></div>
      <button class="btn" id="addBagBtn" onclick="addCustomisedToBag(${d.id})">Add to Bag</button>
    </div>
    <div id="photoRoot"></div>
  </div>`;
  const track = document.getElementById("galleryTrack");
  const dots = document.querySelectorAll("#galleryDots button");
  if (track && dots.length) track.addEventListener("scroll", () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((dot, j) => dot.classList.toggle("on", j === i));
  }, { passive: true });
}
function toggleAddon(id, on) {
  on ? customise.addons.add(id) : customise.addons.delete(id);
  render();
}
function addCustomisedToBag(id) {
  cart.push({ designId: id, neck: customise.neck, sleeve: customise.sleeve,
    addons: [...customise.addons], fabric: customise.fabric,
    sendBy: customise.fabric === "send" ? customise.sendBy : "",
    price: designTotal(byId(id)),
    measurementProfile: customise.measurementProfile || store.get("vs-measure-selected", ""),
    addedAt: Date.now() });
  store.set("vs-cart", cart); counts();
  toast("Added to Bag");
}
function openPhoto(src) {
  document.getElementById("photoRoot").innerHTML = `
  <div class="photo-full" onclick="this.remove()">
    <img src="${src}" alt="Blouse sample photo, full screen">
    <button class="float-btn photo-close" aria-label="Close photo">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
    <span class="sample-photo">Sample photo</span>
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
// ---- Bag and checkout (Step 7) ----
// Pickup/delivery charge in rupees — set when LILA confirms it.
const DELIVERY_CHARGE = null;
let lastRemoved = null;
let checkoutStep = "address";

function bagTotals() {
  const stitching = cart.reduce((s, c) => s + (byId(c.designId)?.price || 0), 0);
  const addons = cart.reduce((s, c) => s + (c.addons || [])
    .reduce((a, id) => a + (ADDONS.find(x => x.id === id)?.price || 0), 0), 0);
  const discount = WHATSAPP_NUMBER && cart.length ? 100 : 0;
  const delivery = DELIVERY_CHARGE || 0;
  return { stitching, addons, discount, delivery,
           total: stitching + addons + delivery - discount };
}
function priceDetails() {
  const t = bagTotals();
  return `<div class="price-details">
    <h3>Price details</h3>
    <p><span>Stitching</span><strong>${inr(t.stitching)}</strong></p>
    <p><span>Add-ons</span><strong>${inr(t.addons)}</strong></p>
    <p><span>Pickup / delivery</span><strong>${DELIVERY_CHARGE == null
      ? "To be confirmed" : inr(t.delivery)}</strong></p>
    ${t.discount ? `<p class="discount"><span>FIRST100 discount</span>
      <strong>− ${inr(t.discount)}</strong></p>` : ""}
    <p class="grand"><span>Total</span><strong>${inr(t.total)}</strong></p>
  </div>`;
}
function bagItem(c, i) {
  const d = byId(c.designId); if (!d) return "";
  const addonNames = (c.addons || [])
    .map(id => ADDONS.find(a => a.id === id)?.name).filter(Boolean);
  return `<div class="list-item bag-item">
    <img src="${d.images[0]}" alt="${d.name} sample photo">
    <div class="grow"><strong>${d.name}</strong><br>
      <span class="muted">${c.neck || d.neck} · ${sleeveLabel({sleeve: c.sleeve || d.sleeve})}</span><br>
      ${addonNames.length ? `<span class="muted">Add-ons: ${addonNames.join(", ")}</span><br>` : ""}
      <span class="muted">Fabric: ${c.fabric === "ours" ? "Use your fabric"
        : "I'll send my saree fabric" + (c.sendBy ? " (" +
          {courier:"by courier",pickup:"Prayagraj pickup",drop:"drop at shop"}[c.sendBy] + ")" : "")}</span><br>
      ${c.measurementProfile ? `<span class="muted">Measurements: ${c.measurementProfile}</span><br>` : ""}
      <span class="price">${inr(c.price || d.price)}</span></div>
    <div class="bag-actions">
      <button class="link-btn" onclick="editBagItem(${i})">Edit</button>
      <button class="link-btn" onclick="removeBagItem(${i})">Remove</button>
    </div></div>`;
}
function bagPage() {
  app.innerHTML = `<div class="wrap page">
    <h1>Your Bag</h1>
    ${cart.length ? cart.map(bagItem).join("") + priceDetails() + `
      <p style="margin-top:16px"><button class="btn" style="width:100%"
        onclick="checkoutStep='address';go('checkout')">Continue</button></p>
      ${WHATSAPP_NUMBER ? "" : `<div class="notice"><strong>Ordering opens soon.</strong>
        Your Bag is saved on this phone.</div>`}`
    : `<div class="empty"><h3>Your Bag is empty</h3>
       <p><button class="btn small" onclick="go('designs')">See designs</button></p></div>`}
    <div id="undoRoot"></div>
  </div>`;
}
function editBagItem(i) {
  const c = cart[i]; if (!c) return;
  customise = { designId: c.designId, neck: c.neck || byId(c.designId).neck,
    sleeve: c.sleeve || byId(c.designId).sleeve,
    addons: new Set(c.addons || []), fabric: c.fabric || "send",
    sendBy: c.sendBy || "courier", measurementProfile: c.measurementProfile || "" };
  go("design", c.designId);
}
function removeBagItem(i) {
  lastRemoved = { item: cart[i], index: i };
  cart.splice(i, 1);
  store.set("vs-cart", cart); counts(); render();
  document.getElementById("undoRoot").innerHTML = `
    <div class="undo-bar"><span>Removed from Bag</span>
      <button onclick="undoRemove()">Undo</button></div>`;
  setTimeout(() => {
    const el = document.getElementById("undoRoot");
    if (el) el.innerHTML = "";
  }, 6000);
}
function undoRemove() {
  if (!lastRemoved) return;
  cart.splice(lastRemoved.index, 0, lastRemoved.item);
  lastRemoved = null;
  store.set("vs-cart", cart); counts(); render();
}
function checkoutPage() {
  if (!cart.length && checkoutStep !== "done") return go("bag");
  const addr = store.get("vs-address", {});
  const steps = ["Address", "Review", "Order"];
  const stepIdx = { address: 0, review: 1, done: 2 }[checkoutStep];
  let body = "";
  if (checkoutStep === "address") {
    body = `<form id="addressForm" novalidate>
      ${[["name","Full name","text"],["phone","Mobile number","tel"],
         ["pincode","Pincode","numeric"],["address","Full address","text"],
         ["city","City","text"],["state","State","text"]]
        .map(f => `<label class="form-field">${f[1]}
          <input name="${f[0]}" type="${f[2] === "numeric" ? "text" : f[2]}"
            inputmode="${f[2] === "numeric" || f[2] === "tel" ? "numeric" : "text"}"
            value="${addr[f[0]] || (f[0] === "pincode" ? store.get("vs-pincode","") : "")}"
            aria-label="${f[1]}"></label>`).join("")}
      <p class="form-error" id="addressError"></p>
      <button class="btn" style="width:100%" type="submit">Review order</button>
    </form>`;
  } else if (checkoutStep === "review") {
    body = `${cart.map(bagItem).join("")}
      <div class="notice"><strong>Deliver to</strong><br>
        ${addr.name}, ${addr.address}, ${addr.city}, ${addr.state} — ${addr.pincode}<br>
        Mobile: ${addr.phone}</div>
      ${priceDetails()}
      <p class="muted" style="margin:12px 0">Payment details will be shared on WhatsApp after we confirm.</p>
      ${WHATSAPP_NUMBER
        ? `<button class="btn" style="width:100%" onclick="placeOrder()">Place order on WhatsApp</button>`
        : `<div class="notice"><strong>Ordering opens soon.</strong>
           Your Bag and address are saved on this phone.</div>`}
      <p style="margin-top:12px"><button class="btn ghost" style="width:100%"
        onclick="checkoutStep='address';render()">Back to address</button></p>`;
  } else {
    const order = store.get("vs-last-order", {});
    body = `<div class="empty">
      <h3>Thank you${addr.name ? ", " + addr.name.split(" ")[0] : ""}</h3>
      <p>Your order <strong>${order.id || ""}</strong> is ready to send on WhatsApp.</p>
      <p style="margin-top:12px">Next steps: we confirm your design, fabric and
        measurements on WhatsApp, share payment details, then start stitching.</p>
      <p style="margin-top:16px"><button class="btn small" onclick="go('designs')">See more designs</button></p>
    </div>`;
  }
  app.innerHTML = `<div class="wrap page">
    <h1>Checkout</h1>
    <div class="checkout-steps">${steps.map((s, i) =>
      `<span class="${i <= stepIdx ? "on" : ""}">${i + 1}. ${s}</span>`).join("")}</div>
    ${body}</div>`;
  const form = document.getElementById("addressForm");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const err = !data.name.trim() ? "Enter your name"
      : !/^[6-9]\d{9}$/.test(data.phone.trim()) ? "Enter a 10-digit mobile number"
      : !/^\d{6}$/.test(data.pincode.trim()) ? "Enter a 6-digit pincode"
      : !data.address.trim() ? "Enter your full address"
      : !data.city.trim() ? "Enter your city"
      : !data.state.trim() ? "Enter your state" : "";
    if (err) {
      document.getElementById("addressError").textContent = err;
      return;
    }
    store.set("vs-address", data);
    store.set("vs-pincode", data.pincode.trim());
    checkoutStep = "review";
    render(); window.scrollTo({ top: 0 });
  });
}
function orderMessage(orderId) {
  const addr = store.get("vs-address", {});
  const t = bagTotals();
  const lines = cart.map(c => {
    const d = byId(c.designId);
    const profile = measureProfiles().find(p => p.name === c.measurementProfile);
    const measures = profile
      ? profile.oldBlouse ? "old blouse"
        : MEASURE_FIELDS.map(f => `${f[1]} ${profile.values[f[0]] ?? "-"}in`).join(", ")
      : "not given";
    return `- ${d.name} (${c.neck || d.neck}, ${sleeveLabel({sleeve: c.sleeve || d.sleeve})})`
      + `${c.addons?.length ? " + " + c.addons.map(id => ADDONS.find(a => a.id === id)?.name).join(", ") : ""}`
      + `\n  Fabric: ${c.fabric === "ours" ? "use your fabric" : "I will send my saree fabric (" + (c.sendBy || "courier") + ")"}`
      + `\n  Measurements (${c.measurementProfile || "none"}): ${measures}`
      + `\n  ${designLink(d.id)} — ${inr(c.price || d.price)}`;
  });
  return encodeURIComponent(
    `Hello Vidya Singh, I want to place an order.\nOrder ID: ${orderId}\n\n`
    + lines.join("\n")
    + `\n\nTotal: ${inr(t.total)}${t.discount ? " (FIRST100 applied)" : ""}`
    + `\n\nName: ${addr.name}\nMobile: ${addr.phone}`
    + `\nAddress: ${addr.address}, ${addr.city}, ${addr.state} — ${addr.pincode}`);
}
function placeOrder() {
  const orderId = "VS-" + new Date().toISOString().slice(0, 10).replace(/-/g, "")
    + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const orders = store.get("vs-orders", []);
  orders.push({ id: orderId, items: cart, total: bagTotals().total,
                address: store.get("vs-address", {}), placedAt: Date.now() });
  store.set("vs-orders", orders);
  store.set("vs-last-order", { id: orderId });
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${orderMessage(orderId)}`, "_blank");
  cart = [];
  store.set("vs-cart", cart); counts();
  checkoutStep = "done";
  render(); window.scrollTo({ top: 0 });
}

// ---- Measurement guide (Step 6) ----
const MEASURE_FIELDS = [
  ["bust", "Bust", "Around the fullest part of the bust", 24, 60, "band", 38],
  ["underBust", "Under-bust", "Around the body just below the bust", 20, 56, "band", 48],
  ["waist", "Waist", "Around the natural waist", 20, 56, "band", 72],
  ["shoulder", "Shoulder", "From one shoulder tip to the other", 10, 20, "band", 18],
  ["apex", "Apex point", "From the shoulder down to the bust point", 6, 14, "vertical", 0],
  ["length", "Blouse length", "From the shoulder down to where the blouse ends", 10, 20, "vertical", 0],
  ["frontNeck", "Front neck depth", "From the shoulder down to the front neckline", 3, 12, "vertical", 0],
  ["backNeck", "Back neck depth", "From the shoulder down to the back neckline", 2, 14, "vertical", 0],
  ["armhole", "Armhole", "Around the armhole, tape under the arm", 10, 24, "circle", 0],
  ["sleeveLength", "Sleeve length", "From the shoulder tip down the arm", 0, 24, "vertical", 0],
  ["sleeveRound", "Sleeve round", "Around the arm where the sleeve ends", 6, 24, "circle", 0],
];
let measureState = null;
function measureProfiles() { return store.get("vs-measure-profiles", []); }
function saveMeasureProfiles(list) { store.set("vs-measure-profiles", list); }
function measureDrawing(field) {
  const [, , , , , kind, y] = field;
  const tape = kind === "band"
    ? `<rect x="34" y="${y}" width="52" height="7" rx="3" fill="var(--rani)" opacity=".85"/>
       <path d="M34 ${y + 3.5} H86" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 3"/>`
    : kind === "circle"
    ? `<circle cx="88" cy="34" r="11" fill="none" stroke="var(--rani)" stroke-width="4" stroke-dasharray="5 3"/>`
    : `<path d="M60 16 V84" stroke="var(--rani)" stroke-width="4" stroke-dasharray="6 4" stroke-linecap="round"/>
       <path d="M52 16 H68 M52 84 H68" stroke="var(--rani)" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 100" class="measure-svg" aria-hidden="true">
    <path d="M42 12 Q60 20 78 12 L88 26 L96 44 L84 48 L84 90 L36 90 L36 48 L24 44 L32 26 Z"
      fill="var(--blush)" stroke="var(--rani)" stroke-width="2" stroke-linejoin="round"/>
    ${tape}</svg>`;
}
function measurePage() {
  if (!measureState) {
    measureState = { step: -1, unit: "in", values: {}, name: "My size", oldBlouse: false };
  }
  const profiles = measureProfiles();
  if (measureState.step === -1) {
    app.innerHTML = `<div class="wrap page">
      <h1>Measurements</h1>
      <p class="muted">Give your size once, save it on this phone, and reuse it
        for every order.</p>
      ${profiles.length ? `<h3 class="option-title">Saved profiles</h3>
        ${profiles.map((p, i) => `
        <div class="list-item"><div class="grow"><strong>${p.name}</strong><br>
          <span class="muted">${p.oldBlouse ? "Old blouse" :
            "Bust " + (p.values.bust || "-") + " in · Waist " + (p.values.waist || "-") + " in"}</span></div>
          <button class="btn small" onclick="useProfile(${i})">Use</button>
          <button class="link-btn" onclick="deleteProfile(${i})">Delete</button></div>`).join("")}` : ""}
      <p style="margin-top:20px"><button class="btn" onclick="measureState.step=0;render()">
        Start measuring</button></p>
      <p style="margin-top:12px"><button class="btn ghost" onclick="chooseOldBlouse()">
        I'll send a well-fitting old blouse instead</button></p>
    </div>`;
    return;
  }
  if (measureState.step >= MEASURE_FIELDS.length) return measureSummary();
  const field = MEASURE_FIELDS[measureState.step];
  const [key, label, help, min, max] = field;
  const inches = measureState.values[key];
  const shown = inches == null ? ""
    : measureState.unit === "in" ? inches : Math.round(inches * 2.54 * 2) / 2;
  const unusual = inches != null && (inches < min || inches > max);
  const progress = Math.round(measureState.step / MEASURE_FIELDS.length * 100);
  app.innerHTML = `<div class="wrap page measure-page">
    <div class="tape-progress" role="progressbar" aria-valuenow="${progress}"
      aria-valuemin="0" aria-valuemax="100">
      <div class="tape-fill" style="width:${progress}%"></div>
    </div>
    <p class="muted">Step ${measureState.step + 1} of ${MEASURE_FIELDS.length}</p>
    <h1>${label}</h1>
    ${measureDrawing(field)}
    <p class="muted">${help}. Keep the tape snug, not tight.</p>
    <div class="unit-toggle">
      <button class="chip ${measureState.unit === "in" ? "on" : ""}"
        onclick="measureState.unit='in';render()">Inches</button>
      <button class="chip ${measureState.unit === "cm" ? "on" : ""}"
        onclick="measureState.unit='cm';render()">cm</button>
    </div>
    <div class="measure-input">
      <button aria-label="Decrease" onclick="stepMeasure(-1)">−</button>
      <input id="measureValue" type="number" inputmode="decimal" step="0.25"
        value="${shown}" placeholder="0" aria-label="${label} in ${measureState.unit === "in" ? "inches" : "centimetres"}"
        onchange="setMeasure(this.value)">
      <span>${measureState.unit === "in" ? "in" : "cm"}</span>
      <button aria-label="Increase" onclick="stepMeasure(1)">+</button>
    </div>
    ${unusual ? `<p class="measure-warn">This looks unusual for ${label.toLowerCase()}
      (usually ${min}–${max} inches). Please check once — you can still continue.</p>` : ""}
    <div class="measure-nav">
      <button class="btn ghost" onclick="measureBack()">Back</button>
      <button class="btn" onclick="measureNext()">${measureState.step === MEASURE_FIELDS.length - 1 ? "See summary" : "Next"}</button>
    </div>
  </div>`;
}
function setMeasure(v) {
  const field = MEASURE_FIELDS[measureState.step];
  const n = parseFloat(v);
  if (isNaN(n)) { delete measureState.values[field[0]]; }
  else measureState.values[field[0]] =
    measureState.unit === "in" ? n : Math.round(n / 2.54 * 4) / 4;
  render();
}
function stepMeasure(dir) {
  const field = MEASURE_FIELDS[measureState.step];
  const stepIn = measureState.unit === "in" ? 0.25 : 0.5 / 2.54;
  const cur = measureState.values[field[0]] || 0;
  measureState.values[field[0]] = Math.max(0, Math.round((cur + dir * stepIn) * 4) / 4);
  render();
}
function measureNext() {
  const field = MEASURE_FIELDS[measureState.step];
  if (measureState.values[field[0]] == null) {
    toast("Enter your " + field[1].toLowerCase() + " measurement");
    return;
  }
  measureState.step++;
  render(); window.scrollTo({ top: 0 });
}
function measureBack() {
  measureState.step--;
  render(); window.scrollTo({ top: 0 });
}
function measureSummary() {
  app.innerHTML = `<div class="wrap page">
    <h1>Check your measurements</h1>
    ${measureState.oldBlouse
      ? `<div class="notice">You will send a well-fitting old blouse.
         We will stitch to that size.</div>`
      : MEASURE_FIELDS.map((f, i) => `
        <div class="list-item"><div class="grow"><strong>${f[1]}</strong></div>
          <span>${measureState.values[f[0]] ?? "-"} in</span>
          <button class="link-btn" onclick="measureState.step=${i};render()">Edit</button>
        </div>`).join("")}
    <label class="profile-name">Profile name
      <input id="profileName" value="${measureState.name}" maxlength="30"
        aria-label="Profile name"></label>
    <div class="measure-nav">
      <button class="btn ghost" onclick="measureState.step=${measureState.oldBlouse ? -1 : MEASURE_FIELDS.length - 1};render()">Back</button>
      <button class="btn" onclick="saveProfile()">Save profile</button>
    </div>
  </div>`;
}
function saveProfile() {
  const name = document.getElementById("profileName").value.trim() || "My size";
  const profiles = measureProfiles().filter(p => p.name !== name);
  profiles.push({ name, values: measureState.values, oldBlouse: measureState.oldBlouse });
  saveMeasureProfiles(profiles);
  store.set("vs-measure-selected", name);
  if (customise) customise.measurementProfile = name;
  toast("Profile saved: " + name);
  measureState = null;
  history.back();
}
function useProfile(i) {
  const p = measureProfiles()[i];
  if (!p) return;
  store.set("vs-measure-selected", p.name);
  if (customise) customise.measurementProfile = p.name;
  toast("Using profile: " + p.name);
  measureState = null;
  history.back();
}
function deleteProfile(i) {
  const profiles = measureProfiles();
  profiles.splice(i, 1);
  saveMeasureProfiles(profiles);
  render();
}
function chooseOldBlouse() {
  measureState.oldBlouse = true;
  measureState.values = {};
  measureState.step = MEASURE_FIELDS.length;
  render();
}

const INFO_PAGES = {
  about: ["About Vidya Singh", "Custom blouse stitching from Prayagraj, delivered across India. [Photo and story to be added.]"],
  contact: ["Contact", "Message us on Instagram or YouTube: @thevidyasingh. [WhatsApp number and address to be added.]"],
  shipping: ["Shipping", "We deliver across India. Stitching time depends on the design. [Courier charges and days to be added.]"],
  returns: ["Returns and alterations", "If the fitting is not right, tell us within 7 days and we will alter it free of cost. [Full policy to be added.]"],
  privacy: ["Privacy", "Your Bag, wishlist and pincode are saved only on your phone. [Full policy to be added.]"],
  measure: ["How to measure", "Use a soft measuring tape and keep it snug, not tight. Measure bust, waist, shoulder and blouse length, and note the numbers in inches. A step-by-step picture guide is coming here."],
  terms: ["Terms", "Prices shown are sample prices until real prices are added. [Full terms to be added.]"],
};
function infoPage(slug) {
  const page = INFO_PAGES[slug] || INFO_PAGES.about;
  app.innerHTML = `<div class="wrap page"><h1>${page[0]}</h1><p>${page[1]}</p></div>`;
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
  if (name === "page") return { name, arg: parts[1] || "about" };
  if (["home", "designs", "videos", "wishlist", "bag", "account", "measure", "checkout"].includes(name))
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
  clearInterval(bannerTimer);
  document.querySelectorAll(".bottombar button").forEach(b =>
    b.classList.toggle("on", b.dataset.go === view.name));
  ({ home, designs, design: () => design(view.arg), videos: videosPage,
     page: () => infoPage(view.arg), measure: measurePage, checkout: checkoutPage,
     wishlist: wishlistPage, bag: bagPage, account: accountPage })[view.name]();
}
const scrollPositions = {};
window.addEventListener("scroll", () => {
  scrollPositions[location.hash || "#/home"] = window.scrollY;
}, { passive: true });
window.addEventListener("hashchange", () => {
  view = routeFromHash();
  
  render();
  const saved = scrollPositions[location.hash];
  window.scrollTo({ top: view.name === "design" ? 0 : (saved || 0) });
});
document.querySelectorAll("[data-go]").forEach(b =>
  b.addEventListener("click", () => {
    if (b.dataset.go === "designs") resetFilters();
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
