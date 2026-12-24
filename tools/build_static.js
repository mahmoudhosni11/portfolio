const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { PORTFOLIO, buildSectionMarkup, escAttr } = require("../app.js");

const ROOT_DIR = path.resolve(__dirname, "..");

function fileHash(relPath) {
  const buf = fs.readFileSync(path.join(ROOT_DIR, relPath));
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

function renderDocument(lang) {
  const t = PORTFOLIO[lang];
  const isEn = lang === "en";
  const dir = isEn ? "ltr" : "rtl";
  const assetPrefix = isEn ? "../" : "";
  const otherLang = isEn ? "ar" : "en";
  const baseUrl = "https://mahmoudhosni11.github.io/portfolio/";
  const canonicalUrl = isEn ? `${baseUrl}en/` : baseUrl;
  const ogLocale = isEn ? "en_US" : "ar_EG";
  const ogAltLocale = isEn ? "ar_EG" : "en_US";
  const heroAlt = isEn ? "Mahmoud Hosni Ayad portrait" : "صورة محمود حسني عياد";
  const themeLabel = isEn ? "Dark" : "ليلي";
  const themeAria = isEn ? "Switch to dark mode" : "التبديل للوضع الليلي";
  const cssVer = fileHash("styles.css");
  const jsVer = fileHash("app.js");
  const parts = buildSectionMarkup(lang, assetPrefix, "all", {
    "tiba-group": 0,
    "united-print": 0,
    "dam-saudi-accounts": 0,
    "mak-proposal": 0
  });

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}" data-static-lang="${lang}" data-asset-prefix="${assetPrefix}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escAttr(t.docTitle)}</title>
  <meta name="description" content="${escAttr(t.metaDescription)}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="alternate" hreflang="ar" href="${baseUrl}" />
  <link rel="alternate" hreflang="en" href="${baseUrl}en/" />
  <link rel="alternate" hreflang="x-default" href="${baseUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:locale" content="${ogLocale}" />
  <meta property="og:locale:alternate" content="${ogAltLocale}" />
  <meta property="og:title" content="${escAttr(t.docTitle)}" />
  <meta property="og:description" content="${escAttr(t.metaDescription)}" />
  <meta property="og:image" content="${baseUrl}assets/img/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escAttr(t.docTitle)}" />
  <meta name="twitter:description" content="${escAttr(t.metaDescription)}" />
  <meta name="twitter:image" content="${baseUrl}assets/img/og-cover.png" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23165B4C'/%3E%3Ctext x='50%25' y='56%25' text-anchor='middle' font-family='Arial,sans-serif' font-weight='800' font-size='22' fill='%23FFFFFF'%3EMHA%3C/text%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <script>try{var th=localStorage.getItem("mha_theme");if(th==="dark"||th==="light")document.documentElement.setAttribute("data-theme",th);}catch(e){}</script>
  <link rel="stylesheet" href="${assetPrefix}styles.css?v=${cssVer}" />
</head>
<body>
  <div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>
  <header class="site-header">
    <div class="container nav-bar">
      <a class="brand" href="#top" aria-label="Home">
        <span class="brand-mark">MHA</span>
        <span class="brand-text">
          <span class="brand-name" id="navBrandName">${t.nav.name}</span>
          <span class="brand-role" id="navBrandRole">${t.nav.role}</span>
        </span>
      </a>

      <nav class="nav-links" id="navLinks" aria-label="Primary">
        <a href="#cases" data-nav="cases">${t.nav.cases}</a>
        <a href="#services" data-nav="services">${t.nav.services}</a>
        <a href="#samples" data-nav="samples">${t.nav.samples}</a>
        <a href="#process" data-nav="process">${t.nav.process}</a>
        <a href="#contact" data-nav="contact">${t.nav.contact}</a>
      </nav>

      <div class="nav-actions">
        <button type="button" class="theme-toggle" id="themeToggle" aria-label="${escAttr(themeAria)}" title="${escAttr(themeAria)}">
          <span class="theme-icon" id="themeIcon" aria-hidden="true"></span>
          <span class="theme-label" id="themeToggleText">${themeLabel}</span>
        </button>
        <a class="lang-toggle" id="langToggle" href="${t.nav.toggleHref}" hreflang="${otherLang}" lang="${otherLang}" aria-label="${escAttr(t.nav.toggleAria)}">
          <span id="langToggleText">${t.nav.toggleLabel}</span>
        </a>
        <a class="btn btn-amber btn-sm" id="navCvBtn" href="${assetPrefix}assets/Mahmoud-Hosni-Ayad-CV.pdf" download>
          ${t.nav.cvBtn}
        </a>
        <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-expanded="false" aria-controls="navLinks">
          ☰
        </button>
      </div>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="hero-kicker" id="heroBadge">${t.hero.badge}</p>
          <h1 id="heroTitle">${t.hero.titleHtml}</h1>
          <p class="hero-sub" id="heroSub">${t.hero.subHtml}</p>
          <div class="hero-cta-row">
            <a class="btn btn-primary" href="#cases" id="heroPrimaryCta">${t.hero.primaryCta}</a>
            <a class="btn btn-outline-light" href="${t.hero.secondaryHref}" target="_blank" rel="noopener noreferrer" id="heroSecondaryCta">${t.hero.secondaryCta}</a>
          </div>
          <div class="hero-meta" id="heroMeta">${parts.heroMetaHtml}</div>
        </div>

        <aside class="hero-portrait-card">
          <img class="hero-portrait-img" src="${assetPrefix}assets/img/mahmoud-portrait.jpg" alt="${escAttr(heroAlt)}" />
          <div class="hero-portrait-caption">
            <div>
              <div class="portrait-name" id="portraitName">${t.hero.portraitName}</div>
              <div class="portrait-title" id="portraitTitle">${t.hero.portraitTitle}</div>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <section class="proof-strip reveal-section" aria-label="Key verified metrics">
      <div class="container">
        <div class="proof-grid" id="proofGrid">${parts.proofGridHtml}</div>
      </div>
    </section>

    <section class="section reveal-section" id="cases">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow" id="casesEyebrow">${t.casesHeader.eyebrow}</span>
            <h2 class="section-title" id="casesTitle">${t.casesHeader.title}</h2>
            <p class="section-lead" id="casesLead">${t.casesHeader.lead}</p>
          </div>
          <div class="filter-pills" id="caseFilters" role="tablist" aria-label="Filter case studies">${parts.caseFiltersHtml}</div>
        </div>

        <div class="cases-stack" id="casesStack">${parts.casesStackHtml}</div>
      </div>
    </section>

    <section class="section section-muted reveal-section" id="services">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow" id="servicesEyebrow">${t.servicesSection.eyebrow}</span>
            <h2 class="section-title" id="servicesTitle">${t.servicesSection.title}</h2>
            <p class="section-lead" id="servicesLead">${t.servicesSection.lead}</p>
          </div>
        </div>

        <div class="services-grid" id="servicesGrid">${parts.servicesGridHtml}</div>
        <div class="services-cta-wrap" id="servicesCtaWrap">${parts.servicesCtaHtml}</div>
      </div>
    </section>

    <section class="section reveal-section" id="samples">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow" id="samplesEyebrow">${t.samplesHeader.eyebrow}</span>
            <h2 class="section-title" id="samplesTitle">${t.samplesHeader.title}</h2>
            <p class="section-lead" id="samplesLead">${t.samplesHeader.lead}</p>
          </div>
        </div>

        <div id="bentoCarouselWrap">${parts.bentoCarouselHtml}</div>
        <div class="samples-grid" id="samplesGrid">${parts.samplesGridHtml}</div>
      </div>
    </section>

    <section class="section section-muted reveal-section" id="process">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow" id="processEyebrow">${t.processHeader.eyebrow}</span>
            <h2 class="section-title" id="processTitle">${t.processHeader.title}</h2>
            <p class="section-lead" id="processLead">${t.processHeader.lead}</p>
          </div>
        </div>

        <div class="process-grid" id="processGrid">${parts.processGridHtml}</div>

        <div class="collab-band" id="collabBand">${parts.collabBandHtml}</div>

        <div class="skills-banner">
          <span class="skills-label" id="skillsLabel">${t.skillsLabel}</span>
          <div class="skills-pills" id="skillsPills">${parts.skillsPillsHtml}</div>
        </div>
      </div>
    </section>

    <section class="cta-section" id="contact">
      <div class="container">
        <div class="cta-box">
          <div>
            <h2 id="ctaTitle">${t.cta.title}</h2>
            <p id="ctaDesc">${t.cta.desc}</p>
          </div>
          <div class="contact-grid" id="contactGrid">${parts.contactGridHtml}</div>
        </div>

        <footer class="site-footer">
          <span id="footerCopy">${t.footer.copy}</span>
          <span class="ltr-num" id="footerLoc">${t.footer.loc}</span>
        </footer>
      </div>
    </section>
  </main>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightboxTitle">
    <div class="lightbox-inner">
      <div class="lightbox-top">
        <div class="lightbox-title" id="lightboxTitle">Proof Preview</div>
        <div class="lightbox-controls" dir="ltr">
          <span class="lightbox-counter" id="lightboxCounter" hidden></span>
          <button type="button" class="lightbox-nav" id="lightboxPrev" aria-label="Previous" hidden>&#8249;</button>
          <button type="button" class="lightbox-nav" id="lightboxNext" aria-label="Next" hidden>&#8250;</button>
          <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Close">×</button>
        </div>
      </div>
      <img class="lightbox-img" id="lightboxImg" src="" alt="" />
      <p class="lightbox-note" id="lightboxNote"></p>
    </div>
  </div>

  <script src="${assetPrefix}app.js?v=${jsVer}"></script>
</body>
</html>
`;
}

function writeBuild() {
  const arHtml = renderDocument("ar");
  const enHtml = renderDocument("en");
  const enDir = path.join(ROOT_DIR, "en");
  if (!fs.existsSync(enDir)) fs.mkdirSync(enDir, { recursive: true });
  fs.writeFileSync(path.join(ROOT_DIR, "index.html"), arHtml, "utf8");
  fs.writeFileSync(path.join(enDir, "index.html"), enHtml, "utf8");
  const cssVer = fileHash("styles.css");
  const p404 = path.join(ROOT_DIR, "404.html");
  if (fs.existsSync(p404)) {
    const raw404 = fs.readFileSync(p404, "utf8");
    const next404 = raw404.replace(/href="\/portfolio\/styles\.css(?:\?v=[a-f0-9]+)?"/, `href="/portfolio/styles.css?v=${cssVer}"`);
    if (next404 !== raw404) fs.writeFileSync(p404, next404, "utf8");
  }
  console.log("Built static HTML: index.html (" + Buffer.byteLength(arHtml) + "B) & en/index.html (" + Buffer.byteLength(enHtml) + "B)");
}

if (require.main === module) {
  writeBuild();
}

module.exports = { renderDocument, writeBuild };
