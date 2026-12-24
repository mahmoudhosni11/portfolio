const fs = require("fs");
const path = require("path");
const { renderDocument } = require("./build_static.js");
const { PORTFOLIO } = require("../app.js");

const ROOT_DIR = path.resolve(__dirname, "..");
const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

// 1. Check static HTML matches fresh render byte-for-byte
const arDisk = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
const enDisk = fs.readFileSync(path.join(ROOT_DIR, "en", "index.html"), "utf8");
if (arDisk !== renderDocument("ar")) fail("index.html is out of sync with app.js (run npm run build)");
if (enDisk !== renderDocument("en")) fail("en/index.html is out of sync with app.js (run npm run build)");

// 2. Check /en/ relative paths and SEO metadata
const requiredAr = [
  'lang="ar" dir="rtl"',
  'data-static-lang="ar"',
  '<link rel="canonical" href="https://mahmoudhosni11.github.io/portfolio/" />',
  '<meta property="og:locale" content="ar_EG" />',
  'href="en/"',
  'href="styles.css?v=',
  'src="app.js?v=',
  'href="assets/Mahmoud-Hosni-Ayad-CV.pdf"'
];
const requiredEn = [
  'lang="en" dir="ltr"',
  'data-static-lang="en"',
  '<link rel="canonical" href="https://mahmoudhosni11.github.io/portfolio/en/" />',
  '<meta property="og:url" content="https://mahmoudhosni11.github.io/portfolio/en/" />',
  '<meta property="og:locale" content="en_US" />',
  'href="../"',
  'href="../styles.css?v=',
  'src="../app.js?v=',
  'href="../assets/Mahmoud-Hosni-Ayad-CV.pdf"'
];
requiredAr.forEach(s => { if (!arDisk.includes(s)) fail("index.html missing expected attribute/tag: " + s); });
requiredEn.forEach(s => { if (!enDisk.includes(s)) fail("en/index.html missing expected attribute/tag: " + s); });

// Ensure zero unprefixed asset paths inside en/index.html
const brokenEnPaths = enDisk.match(/(?:href|src|data-zoom-src)="(?:styles\.css|app\.js|assets\/)/g);
if (brokenEnPaths) fail("en/index.html has broken relative paths without ../: " + brokenEnPaths.join(", "));

// Ensure no empty structural containers
["heroTitle", "proofGrid", "casesStack", "servicesGrid", "servicesCtaWrap", "bentoCarouselWrap", "samplesGrid", "processGrid", "skillsPills", "contactGrid"].forEach(id => {
  const emptyRe = new RegExp(`id="${id}"[^>]*>\\s*</`);
  if (emptyRe.test(arDisk)) fail("index.html has empty static container #" + id);
  if (emptyRe.test(enDisk)) fail("en/index.html has empty static container #" + id);
});

// 3. Verify all asset files referenced exist on disk & check unused files
const usedImgs = new Set();
["ar", "en"].forEach(l => {
  PORTFOLIO[l].cases.forEach(c => (c.proofs || []).forEach(p => usedImgs.add(path.basename(p.img))));
  PORTFOLIO[l].copySamples.forEach(s => usedImgs.add(path.basename(s.img)));
});
usedImgs.add("mahmoud-portrait.jpg");
usedImgs.add("og-cover.png");

const imgDir = path.join(ROOT_DIR, "assets", "img");
const diskImgs = new Set(fs.readdirSync(imgDir));
for (const img of usedImgs) {
  if (!diskImgs.has(img)) fail("Missing referenced image on disk: assets/img/" + img);
}
for (const img of diskImgs) {
  if (!usedImgs.has(img)) warnings.push("Unused image file in assets/img/: " + img);
}
const pdfPath = path.join(ROOT_DIR, "assets", "Mahmoud-Hosni-Ayad-CV.pdf");
if (!fs.existsSync(pdfPath) || fs.statSync(pdfPath).size < 10000) fail("Missing or empty CV PDF at assets/Mahmoud-Hosni-Ayad-CV.pdf");

// 4. Cross-check numbers.json across app.js, index.html, en/index.html, meta descriptions
const numbersData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "numbers.json"), "utf8"));
const m = numbersData.metrics;
const coreTokens = [
  m.combined_egypt_saudi.display,
  m.tiba_organic_views.display,
  m.tiba_organic_views.exact,
  m.tiba_viewers.display,
  m.tiba_three_second_views.display,
  m.tiba_organic_contacts.display,
  m.tiba_published_counts.reels,
  m.tiba_published_counts.photos,
  m.tiba_top_posts.post1_views,
  m.tiba_top_posts.post1_non_followers,
  m.saudi_verified_organic.dam_almashru_ig_top_reel,
  m.saudi_verified_organic.dam_almashru_tt_lift,
  m.saudi_verified_organic.almontazem_tt_ratio,
  m.saudi_verified_organic.almontazem_total,
  m.tiba_organic_views.ig_incremental,
  m.united_print_reel1.views,
  m.united_print_reel1.age_35_44,
  m.united_print_7days.views,
  m.united_print_7days.reels_share_of_views,
  m.united_print_28d_interactions.from_reels_pct,
  m.dam_july_audit.ratio,
  m.dam_july_audit.reels_views,
  m.dam_july_audit.static_views,
  m.dam_july_audit.non_followers,
  m.geodrill_deliverables.master_bank_total,
  m.mak_proposal.founded,
  m.mak_proposal.roadmap_weeks
];
coreTokens.forEach(tok => {
  if (!arDisk.includes(tok)) fail(`index.html missing core metric "${tok}" from numbers.json`);
  if (!enDisk.includes(tok)) fail(`en/index.html missing core metric "${tok}" from numbers.json`);
});
if (!arDisk.includes("27 يوم")) fail('index.html missing Arabic watch time "27 يوم"');
if (!enDisk.includes(m.tiba_watch_time.display)) fail('en/index.html missing watch time "27d"');

// Check meta/og descriptions specifically include headline proof numbers
[PORTFOLIO.ar.metaDescription, PORTFOLIO.en.metaDescription].forEach((desc, i) => {
  const tag = i === 0 ? "ar" : "en";
  if (desc.length > 160) fail(`Meta description (${tag}) too long (${desc.length} > 160 chars)`);
  ["674K+", "1,464"].forEach(k => {
    if (!desc.includes(k)) fail(`Meta description (${tag}) missing key metric ${k}`);
  });
});

// 5. Forbidden terms, stale numbers & AI writing punctuation check
const forbiddenGlobal = [
  "\u2014", "\u2013", "\u0640",
  "+2,320%", "+2,326%", "+15,800%", "93%+", "35.9%", "~64", "36 Reels",
  "463,021", "463.0K", "463,344", "463.3K", "1,452", "138.7K", "37 Reels", "28 Photos", "11 Stories", "26d 9h", "26 يوم و 9 س",
  "1,064", "2,275", "34.1%", "138.6K", "12 ستوري", "12 Stories",
  "1 يونيو", "Jun 1", "(B1+)", "مسكت الاستراتيجية", "شوف دراسات",
  "Sales Leads", "المؤسسات الكبرى", "enterprise plans",
  "Meta Ads Manager (Setup", "Setup & Ad Copy", "61K+",
  "بدون بايو", "bio setup still pending", "4-follower", "10 متابعين", "10 followers",
  "في نافذة 14 يوما", "حدود دوري", "Exact Scope"
];
const narrativeJson = JSON.stringify({
  ar: { ...PORTFOLIO.ar, copySamples: PORTFOLIO.ar.copySamples.map(s => ({ ...s, copy: "" })), bentoCarousel: { ...PORTFOLIO.ar.bentoCarousel, slides: [], captionText: "" } },
  en: { ...PORTFOLIO.en, copySamples: PORTFOLIO.en.copySamples.map(s => ({ ...s, copy: "" })), bentoCarousel: { ...PORTFOLIO.en.bentoCarousel, slides: [], captionText: "" } }
});
const bannedAiWords = ["فورا", "فوريا", "منظومة", "متكامل", "احترافي", "يعزز", "يساهم", "شامل"];

const c404Disk = fs.readFileSync(path.join(ROOT_DIR, "404.html"), "utf8");
if (!/\/portfolio\/styles\.css\?v=[a-f0-9]+/.test(c404Disk)) fail("404.html missing styles.css?v= hash");

[arDisk, enDisk].forEach((html, idx) => {
  const name = idx === 0 ? "index.html" : "en/index.html";
  forbiddenGlobal.forEach(term => {
    if (html.includes(term)) fail(`${name} contains forbidden/stale term: "${term}"`);
  });
});
bannedAiWords.forEach(w => {
  if (narrativeJson.includes(w)) fail(`PORTFOLIO narrative contains banned AI word: "${w}"`);
});

if (warnings.length) {
  console.log("WARNINGS:");
  warnings.forEach(w => console.log("  -", w));
}
if (errors.length) {
  console.error("CHECK FAILED WITH " + errors.length + " ERROR(S):");
  errors.forEach(e => console.error("  x " + e));
  process.exit(1);
}

console.log("ALL STATIC & METRIC CHECKS PASSED!");
console.log("\n=== CV SYNC CHECKLIST (from numbers.json · lastVerified " + numbersData.lastVerified + ") ===");
console.log("  [Combined]  Views: " + m.combined_egypt_saudi.display + " (" + m.combined_egypt_saudi.exact + " | $0 ads)");
console.log("  [Tiba TG]   FB Views: " + m.tiba_organic_views.display + " (" + m.tiba_organic_views.exact + " | $0 ads) | +IG = " + m.tiba_organic_views.combined_display + " | Viewers: " + m.tiba_viewers.display);
console.log("  [Tiba TG]   Contacts: " + m.tiba_organic_contacts.display + " organic Messenger | Formats: " + m.tiba_published_counts.reels + " Reels, " + m.tiba_published_counts.photos + " Photos, " + m.tiba_published_counts.stories + " Stories");
console.log("  [Tiba TG]   Engagement: " + m.tiba_three_second_views.display + " 3s views | Watch time: " + m.tiba_watch_time.display + " | Top Reel non-followers: " + m.tiba_top_posts.post1_non_followers);
console.log("  [Saudi]     Total: ~" + m.saudi_verified_organic.total_display + " | Top Reel: " + m.saudi_verified_organic.dam_almashru_ig_top_reel + " (" + m.saudi_verified_organic.dam_almashru_ig_top_likes + " likes) | TikTok lift: " + m.saudi_verified_organic.dam_almashru_tt_lift + " | Al Montazem TT: " + m.saudi_verified_organic.almontazem_tt_ratio);
console.log("  [United P.] Reel #1: " + m.united_print_reel1.views + " views | Decision-makers (35-44): " + m.united_print_reel1.age_35_44 + " | 7d views: " + m.united_print_7days.views + " (" + m.united_print_7days.reels_share_of_views + " Reels) | 28d Shares: " + m.united_print_28d_interactions.shares);
console.log("  [DAM Audit] " + m.dam_july_audit.ratio + " (" + m.dam_july_audit.reels_views + " vs " + m.dam_july_audit.static_views + ", 14d window, " + m.dam_july_audit.non_followers + " non-followers)");
console.log("  [GeoDrill]  Bank: " + m.geodrill_deliverables.master_bank_total + " items (" + m.geodrill_deliverables.geotech_bank + " Geotech + " + m.geodrill_deliverables.contracting_bank + " Contracting + " + m.geodrill_deliverables.shared_tiktok + " TikTok)");
console.log("  [CV Rules]  Omit Date of birth | Keep Nationality & Military service | Meta Ads: Meta Ads Copy & Hooks");
