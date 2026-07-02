(function () {
  "use strict";

  var PAGES = ["home", "approach", "strategies", "insights", "contact"];
  var PIE_COLORS = [
    "#5A0E2E", "#B89058", "#1F4E5F", "#8A2846", "#D4A55A",
    "#4A6B7C", "#7A3B5C", "#2C5F6F", "#9B6B3F", "#3E2A33"
  ];

  var STRATEGIES = [
    {
      id: "all-equity", name: "All Equity Strategy", tagline: "100% equity",
      equity: 100, fixed: 0, inception: "07/01/2001", benchmark: "MSCI ACWI NET",
      holdings: [
        { name: "US Large Cap Value", weight: 34.0 },
        { name: "US Large Cap Growth", weight: 20.0 },
        { name: "International Developed", weight: 20.0 },
        { name: "US Small Cap", weight: 15.0 },
        { name: "Emerging Markets", weight: 10.0 },
        { name: "Cash", weight: 1.0 }
      ]
    },
    {
      id: "balanced-growth", name: "Balanced Growth Strategy", tagline: "80% equity / 20% fixed income",
      equity: 80, fixed: 20, inception: "01/01/2001", benchmark: "Blended Benchmark",
      holdings: [
        { name: "US Large Cap Equity", weight: 44.0 },
        { name: "Fixed Income", weight: 20.0 },
        { name: "International Developed Equity", weight: 15.0 },
        { name: "US Small Cap Equity", weight: 12.5 },
        { name: "Emerging Markets Equity", weight: 7.5 },
        { name: "Cash", weight: 1.0 }
      ]
    },
    {
      id: "balanced-moderate", name: "Balanced Moderate Strategy", tagline: "60% equity / 40% fixed income",
      equity: 60, fixed: 40, inception: "01/01/2001", benchmark: "Blended Benchmark",
      holdings: [
        { name: "Fixed Income", weight: 39.0 },
        { name: "US Large Cap Equity", weight: 35.0 },
        { name: "International Developed Equity", weight: 12.5 },
        { name: "US Small Cap Equity", weight: 7.5 },
        { name: "Emerging Markets Equity", weight: 5.0 },
        { name: "Cash", weight: 1.0 }
      ]
    },
    {
      id: "balanced-income", name: "Balanced Income Strategy", tagline: "40% equity / 60% fixed income",
      equity: 40, fixed: 60, inception: "01/01/2001", benchmark: "Blended Benchmark",
      holdings: [
        { name: "Fixed Income", weight: 59.0 },
        { name: "US Large Cap Equity", weight: 25.0 },
        { name: "US Small Cap Equity", weight: 5.0 },
        { name: "International Developed Equity", weight: 5.0 },
        { name: "Emerging Markets Equity", weight: 5.0 },
        { name: "Cash", weight: 1.0 }
      ]
    },
    {
      id: "balanced-risk-averse", name: "Balanced Risk Averse Strategy", tagline: "20% equity / 80% fixed income",
      equity: 20, fixed: 80, inception: "01/01/2001", benchmark: "Blended Benchmark",
      holdings: [
        { name: "Fixed Income", weight: 79.0 },
        { name: "US Large Cap Equity", weight: 12.5 },
        { name: "International Developed Equity", weight: 5.0 },
        { name: "US Small Cap Equity", weight: 2.5 },
        { name: "Cash", weight: 1.0 }
      ]
    }
  ];

  var ARTICLES = [
    { date: "April 2026", category: "Market Letter", title: "Market Letter — April 2026", excerpt: "Our latest market letter covering macro conditions, portfolio positioning, and the investment team's outlook for the months ahead.", href: "https://gentercapitalmanagement.com/wp-content/uploads/2026/04/Market-Letter-April-2026.pdf" },
    { date: "May 2026", category: "Muni Market Update", title: "Municipal Market Update — May 2026", excerpt: "Our latest read on the municipal bond market: supply and demand dynamics, credit conditions, and where we see opportunity.", href: "assets/pdfs/May-2026-Genter-Muni-Market-Update.pdf" },
    { date: "2022", category: "Whitepaper", title: "The Pursuit of Yield", excerpt: "A whitepaper on generating income in fixed income portfolios without over-reaching on credit or duration risk.", href: "assets/pdfs/Yield-Whitepaper-Logo-Update.pdf" },
    { date: "Q1 2022", category: "Fixed Income", title: "The Case for Bond Ladders", excerpt: "How laddered bond portfolios manage interest rate risk while providing predictable cash flow and reinvestment discipline.", href: "assets/pdfs/1Q22-Ladders.pdf" },
    { date: "2022", category: "Whitepaper", title: "The Value of Premium Bonds", excerpt: "Why premium bonds can offer defensive characteristics and after-tax advantages that par and discount bonds often lack.", href: "assets/pdfs/Premium-Bonds-Whitepaper-Logo-Update.pdf" }
  ];

  var state = {
    strategyId: "all-equity",
    hoveredSlice: null
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---------------- Routing ----------------
  function currentPage() {
    var hash = (location.hash || "").replace("#", "");
    return PAGES.indexOf(hash) !== -1 ? hash : "home";
  }

  function renderRoute() {
    var page = currentPage();
    document.querySelectorAll(".page").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-page") === page);
    });
    document.querySelectorAll("[data-nav]").forEach(function (el) {
      if (el.classList.contains("nav-link")) {
        el.classList.toggle("active", el.getAttribute("data-nav") === page);
      }
    });
    window.scrollTo({ top: 0 });
  }

  window.addEventListener("hashchange", renderRoute);

  // ---------------- Strategies ----------------
  function activeStrategy() {
    var found = STRATEGIES.filter(function (s) { return s.id === state.strategyId; })[0];
    return found || STRATEGIES[0];
  }

  function renderTabs() {
    var s = activeStrategy();
    var html = STRATEGIES.map(function (x) {
      var active = x.id === s.id ? " active" : "";
      return '<button type="button" class="tab-btn' + active + '" data-strategy="' + x.id + '">' + escapeHtml(x.tagline) + "</button>";
    }).join("");
    var el = document.getElementById("strategyTabs");
    el.innerHTML = html;
    el.querySelectorAll("[data-strategy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.strategyId = btn.getAttribute("data-strategy");
        state.hoveredSlice = null;
        renderTabs();
        renderPanel();
      });
    });
  }

  function pieSlices(holdings) {
    var total = holdings.reduce(function (a, h) { return a + h.weight; }, 0);
    var CX = 160, CY = 160, R = 150;
    var rad = function (deg) { return ((deg - 90) * Math.PI) / 180; };
    var a0 = 0;
    return holdings.map(function (h, i) {
      var a1 = a0 + (h.weight / total) * 360;
      var large = a1 - a0 > 180 ? 1 : 0;
      var x0 = CX + R * Math.cos(rad(a0)), y0 = CY + R * Math.sin(rad(a0));
      var x1 = CX + R * Math.cos(rad(a1)), y1 = CY + R * Math.sin(rad(a1));
      var mid = (a0 + a1) / 2;
      var ox = Math.cos(rad(mid)), oy = Math.sin(rad(mid));
      a0 = a1;
      var d = "M " + CX + " " + CY + " L " + x0.toFixed(2) + " " + y0.toFixed(2) +
        " A " + R + " " + R + " 0 " + large + " 1 " + x1.toFixed(2) + " " + y1.toFixed(2) + " Z";
      return { d: d, color: PIE_COLORS[i % PIE_COLORS.length], ox: ox, oy: oy };
    });
  }

  function renderPanel() {
    var s = activeStrategy();
    var hov = state.hoveredSlice;
    var slices = pieSlices(s.holdings);

    var pathsHtml = slices.map(function (sl, i) {
      var isHov = hov === i;
      var dimmed = hov !== null && !isHov;
      var transform = isHov ? "translate(" + (sl.ox * 12).toFixed(1) + "px, " + (sl.oy * 12).toFixed(1) + "px)" : "none";
      var style = "transform:" + transform + "; opacity:" + (dimmed ? 0.4 : 1) + ";";
      return '<path d="' + sl.d + '" fill="' + sl.color + '" stroke="#FBF9F5" stroke-width="1.5" data-slice="' + i + '" style="' + style + '"></path>';
    }).join("");

    var hovH = hov !== null ? s.holdings[hov] : null;
    var caption = hovH ? escapeHtml(hovH.name) + " · " + hovH.weight.toFixed(2) + "%" : "&nbsp;";
    var captionClass = hovH ? "pie-caption is-active" : "pie-caption";

    var holdingsHtml = s.holdings.map(function (h, i) {
      return '<li><span class="swatch" style="background:' + PIE_COLORS[i % PIE_COLORS.length] + ';"></span>' +
        '<span class="name">' + escapeHtml(h.name) + '</span>' +
        '<span class="weight">' + h.weight.toFixed(2) + '%</span></li>';
    }).join("");

    var equityBar = s.equity > 0
      ? '<div class="equity" style="width:' + s.equity + '%;">Equity ' + s.equity + '%</div>'
      : "";
    var fixedBar = s.fixed > 0
      ? '<div class="fixed" style="width:' + s.fixed + '%;">Fixed Income ' + s.fixed + '%</div>'
      : "";

    var html =
      '<div class="strategy-head">' +
        '<div>' +
          '<span class="eyebrow">Genter Advisors</span>' +
          '<h2>' + escapeHtml(s.name) + '</h2>' +
          '<p class="tagline">' + escapeHtml(s.tagline) + '</p>' +
        '</div>' +
        '<div class="strategy-badges">' +
          '<div class="strategy-badge"><span class="label">Equity:</span> <span class="value">' + s.equity + '%</span></div>' +
          '<div class="strategy-badge"><span class="label">Fixed Income:</span> <span class="value">' + s.fixed + '%</span></div>' +
        '</div>' +
      '</div>' +

      '<div>' +
        '<h3 class="section-label">Allocation Breakdown</h3>' +
        '<div class="allocation-box">' +
          '<div class="pie-wrap">' +
            '<div class="' + captionClass + '">' + caption + '</div>' +
            '<svg class="pie-svg" viewBox="0 0 320 320" id="pieSvg">' + pathsHtml + '</svg>' +
          '</div>' +
          '<ul class="holdings-list">' + holdingsHtml + '</ul>' +
        '</div>' +
      '</div>' +

      '<div class="info-grid">' +
        '<div>' +
          '<h3 class="section-label">Strategy Information</h3>' +
          '<dl class="info-dl">' +
            '<div><dt>Strategy Inception Date</dt><dd>' + escapeHtml(s.inception) + '</dd></div>' +
            '<div><dt>Benchmark</dt><dd>' + escapeHtml(s.benchmark) + '</dd></div>' +
          '</dl>' +
          '<h4 class="info-subhead">Asset Allocation</h4>' +
          '<div class="allocation-bar">' + equityBar + fixedBar + '</div>' +
          '<div class="disclosure">' +
            '<p>Performance shown net of trading costs and each portfolio’s actual investment management fee. Past performance is not indicative of future results.</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    var panel = document.getElementById("strategyPanel");
    panel.innerHTML = html;

    var svg = document.getElementById("pieSvg");
    svg.addEventListener("mouseleave", function () {
      state.hoveredSlice = null;
      renderPanel();
    });
    svg.querySelectorAll("[data-slice]").forEach(function (path) {
      path.addEventListener("mouseenter", function () {
        state.hoveredSlice = Number(path.getAttribute("data-slice"));
        renderPanel();
      });
    });
  }

  // ---------------- Insights ----------------
  function renderArticles() {
    var html = ARTICLES.map(function (a) {
      return '<a class="article-row" href="' + a.href + '" target="_blank" rel="noopener noreferrer">' +
        '<div class="article-meta">' +
          '<p class="date">' + escapeHtml(a.date) + '</p>' +
          '<p class="category">' + escapeHtml(a.category) + '</p>' +
        '</div>' +
        '<div class="article-body">' +
          '<h3>' + escapeHtml(a.title) + '</h3>' +
          '<p>' + escapeHtml(a.excerpt) + '</p>' +
          '<span class="article-cta">Open PDF →</span>' +
        '</div>' +
      '</a>';
    }).join("");
    document.getElementById("articlesList").innerHTML = html;
  }

  // ---------------- Contact form ----------------
  function initContactForm() {
    var form = document.getElementById("contactForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      document.getElementById("contactFormArea").innerHTML =
        '<div class="thank-you">' +
          '<h3>Thank you.</h3>' +
          '<p>A member of our team will reach out shortly to schedule a conversation.</p>' +
        '</div>';
    });
  }

  // ---------------- Init ----------------
  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("copyrightYear").textContent =
      "© " + new Date().getFullYear() + " Genter Capital Management. All Rights Reserved.";

    renderRoute();
    renderTabs();
    renderPanel();
    renderArticles();
    initContactForm();
  });
})();
