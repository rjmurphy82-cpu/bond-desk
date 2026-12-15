// District 214 Finance & Investing: sidebar, mobile menu and text size, shared by every page that uses site.css.
// To add a page to the menu, add it to NAV below. The page's <body data-page="..."> marks it as current.
(function () {
  var NAV = [
    { group: "Final Exam Review" },
    { href: "/test-sim", ch: "✓", label: "Test Sim: practice tests", page: "test-sim" },
    { href: "/final-review-live", ch: "★", label: "Final Review Live", page: "final-review-live" },
    { href: "/vault", ch: "#", label: "The Vault: Math Heist", page: "vault" },
    { href: "/vault-heist", ch: "#", label: "Vault Heist (class)", page: "vault-heist" },
    { href: "/bid-answer", ch: "$", label: "Bid & Answer (class)", page: "bid-answer" },
    { href: "/duel-math", ch: "#", label: "Math Duel (class)", page: "duel-math" },
    { href: "/duel-concept", ch: "★", label: "Concept Duel (class)", page: "duel-concept" },
    { href: "/duel-solo?kind=math", ch: "#", label: "Duels: on your own", page: "duel-solo" },
    { href: "/bid-solo", ch: "$", label: "Bid & Answer: on your own", page: "bid-solo" },
    { href: "/duel-review?kind=concept", ch: "↻", label: "My 10 Most Missed: concepts", page: "duel-review-c" },
    { href: "/duel-review?kind=math", ch: "↻", label: "My 10 Most Missed: math", page: "duel-review-m" },
    { group: "Current Events" },
    { href: "/ipo-live", ch: "★", label: "IPO Live: Anthropic & Nvidia", page: "ipo-live" },
    { group: "Unit 7: Investment Theory" },
    { href: "/htl", ch: "7", label: "Hold the Line", page: "htl" },
    { href: "/legends-live", ch: "7", label: "Legends Live", page: "legends-live" },
    { href: "/theory-live", ch: "7", label: "Theory Live", page: "theory-live" },
    { href: "/backtest", ch: "7", label: "The Backtest Lab", page: "backtest" },
    { group: "Unit 5: Derivatives" },
    { sub: "Live class games" },
    { href: "/deriv", ch: "5", label: "Derivatives Live", page: "deriv" },
    { href: "/futures-live", ch: "5", label: "Futures Live (quiz)", page: "futures-live" },
    { href: "/teach-it-back", ch: "5", label: "Teach It Back", page: "teach-it-back" },
    { sub: "Review games" },
    { href: "/review", ch: "5", label: "Futures, Options, Swaps & CDS Reviews", page: "review" },
    { href: "/teach-it-back-review", ch: "5", label: "Teach It Back: Review", page: "teach-it-back-review" },
    { href: "/derivatives-live", ch: "5", label: "Derivatives Live (review quiz)", page: "derivatives-live" },
    { href: "/lock-it-in", ch: "5", label: "Lock It In", page: "lock-it-in" },
    { sub: "Practice on your own" },
    { href: "/practice-hedging-desk", ch: "5", label: "The Hedging Desk", page: "practice-hedging-desk" },
    { group: "Unit 4: Bonds" },
    { sub: "Live class games" },
    { href: "/bonds-live", ch: "4", label: "Bonds Live (quiz)", page: "bonds-live" },
    { href: "/credit", ch: "4", label: "Credit Desk Live", page: "credit" },
    { href: "/join", ch: "4", label: "Bond Desk Live", page: "join" },
    { href: "/radar", ch: "4", label: "Recession Radar Live", page: "radar" },
    { href: "/curves-live", ch: "4", label: "Curves Live (quiz)", page: "curves-live" },
    { href: "/bond-ladder/", ch: "4", label: "Bond Ladder", page: "bond-ladder" },
    { sub: "Review games" },
    { href: "/bond-feud", ch: "4", label: "Bond Feud", page: "bond-feud" },
    { href: "/rating-room", ch: "4", label: "The Rating Room", page: "rating-room" },
    { sub: "Practice on your own" },
    { href: "/practice-credit-desk", ch: "4", label: "The Credit Desk", page: "practice-credit-desk" },
    { href: "/practice-bond-desk", ch: "4", label: "Bond Desk Solo", page: "practice-bond-desk" },
    { href: "/practice-recession-radar", ch: "4", label: "Recession Radar Solo", page: "practice-recession-radar" },
    { href: "/practice-rating-room", ch: "4", label: "Rating Room Practice", page: "practice-rating-room" },
    { href: "/practice-fair-yield-sprint", ch: "4", label: "Fair Yield Sprint", page: "practice-fair-yield-sprint" },
    { href: "/practice-bond-terms", ch: "4", label: "Bond Terms", page: "practice-bond-terms" },
    { href: "/practice-bond-short-answer", ch: "4", label: "Short Answer", page: "practice-bond-short-answer" },
    { group: "When You're Done" },
    { href: "/my-report", ch: "✓", label: "My Report", page: "my-report" }
  ];
  var cur = document.body.getAttribute("data-page") || "";
  var links = NAV.map(function (n) {
    if (n.group) return '<div class="ng">' + n.group + "</div>";
    if (n.sub) return '<div class="nch">' + n.sub + "</div>";
    return '<a href="' + n.href + '"' + (n.page === cur ? ' aria-current="page"' : "") + '><span class="ch">' + n.ch + "</span>" + n.label + "</a>";
  }).join("");
  var shell = document.querySelector(".shell");
  if (shell) {
    shell.insertAdjacentHTML("afterbegin",
      '<div class="mbar"><a href="/"><img src="/logo-214.png" alt="High School District 214"></a><button id="menuBtn" aria-expanded="false" aria-controls="side">Menu</button></div>' +
      '<aside class="side" id="side"><a class="brandlink" href="/"><img src="/logo-214.png" alt="High School District 214"></a>' +
      '<div class="sitename">Finance &amp; Investing</div><nav aria-label="Site"><a class="home" href="/"' + (cur === "home" ? ' aria-current="page"' : "") + '><span class="ch">⌂</span>Home</a>' + links + "</nav>" +
      '<div class="sidefoot">High School District 214 | Finance &amp; Investing</div></aside><div class="scrim" id="scrim"></div>');
    var s = document.getElementById("side"), b = document.getElementById("menuBtn"), c = document.getElementById("scrim");
    var set = function (o) { s.classList.toggle("open", o); c.classList.toggle("on", o); b.setAttribute("aria-expanded", o); b.textContent = o ? "Close" : "Menu"; };
    b.addEventListener("click", function () { set(!s.classList.contains("open")); });
    c.addEventListener("click", function () { set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  }
  // Text size: scales the main content, remembered across pages
  document.body.insertAdjacentHTML("beforeend",
    '<div id="tsz" role="group" aria-label="Text size"><button type="button" data-d="-1" aria-label="Smaller text">A−</button><button type="button" data-d="0" class="pct" aria-label="Reset text size">100%</button><button type="button" data-d="1" class="big" aria-label="Bigger text">A+</button></div>');
  var STEPS = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6, 1.8, 2], KEY = "d214-fin-text-size", box = document.getElementById("tsz");
  var target = document.querySelector("main") || document.body, i = 2;
  try { var j = STEPS.indexOf(parseFloat(localStorage.getItem(KEY))); if (j >= 0) i = j; } catch (e) {}
  function apply() {
    var z = STEPS[i]; target.style.zoom = z;
    box.children[1].textContent = Math.round(z * 100) + "%";
    box.children[0].disabled = i === 0; box.children[2].disabled = i === STEPS.length - 1;
    try { localStorage.setItem(KEY, z); } catch (e) {}
  }
  box.addEventListener("click", function (e) { var t = e.target.closest("button"); if (!t) return; var d = +t.dataset.d; i = d === 0 ? 2 : Math.max(0, Math.min(STEPS.length - 1, i + d)); apply(); t.blur(); });
  apply();
})();
