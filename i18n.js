/* Lightweight language switcher: remembers the choice in a cookie and
   translates known English strings in place (no build step, works offline). */
(function () {
  var COOKIE = "spyro_lang";
  var SW = {
    // navigation
    "Features": "Vipengele",
    "Screenshots": "Picha za skrini",
    "Docs": "Nyaraka",
    "Compare": "Linganisha",
    "Download": "Pakua",
    "Get started": "Anza sasa",
    // hero
    "One local AI agent that": "Wakala mmoja wa AI wa ndani ambaye hufanya",
    "researches, builds and automates.": "utafiti, ujenzi na kazi kiotomatiki.",
    "Spyro Studio turns one prompt into a running full-stack app, a 3D website, a research report or an automation - on your own machine, with your own model.":
      "Spyro Studio hubadilisha ombi moja kuwa app kamili inayoendeshwa, tovuti ya 3D, ripoti ya utafiti au otomesheni - kwenye kompyuta yako, na modeli yako mwenyewe.",
    "Download for Windows": "Pakua kwa Windows",
    "Read the docs": "Soma nyaraka",
    "Runs locally": "Inaendeshwa kwenye kifaa chako",
    "Your files stay on your machine": "Faili zako zinabaki kwenye kompyuta yako",
    "Free forever - no subscription": "Bure milele - hakuna usajili",
    "Bring your own model": "Leta modeli yako mwenyewe",
    // sections
    "Four things it does well": "Mambo manne inayofanya vizuri",
    "General-purpose by design, with real depth in the areas that matter for developers.":
      "Ya kazi nyingi kwa muundo, yenye kina kikubwa kwenye maeneo muhimu kwa watengenezaji.",
    "Build": "Jenga",
    "Research": "Tafiti",
    "Create": "Unda",
    "Automate": "Fanya kiotomatiki",
    "Describe it. Spyro builds it.": "Ieleze. Spyro inaijenga.",
    "Describe what you want": "Eleza unachotaka",
    "A sentence, a file, a URL or a screenshot - it reads the context.":
      "Sentensi, faili, URL au picha - inasoma muktadha.",
    "It plans and builds": "Inapanga na kujenga",
    "Scaffolds from templates, writes the code, runs the commands.":
      "Inaanza kutoka template, inaandika msimbo, inaendesha amri.",
    "You see it running": "Unaiona ikiendeshwa",
    "Quickstart guide": "Mwongozo wa kuanza",
    "See it in action": "Ione ikifanya kazi",
    "Start from a real template": "Anza na template halisi",
    "Questions": "Maswali",
    "Build something today.": "Jenga kitu leo.",
    "Free, local, and it runs on the Windows machine you already have.":
      "Bure, ya ndani, na inaendeshwa kwenye Windows uliyonayo.",
    "Download Spyro Studio": "Pakua Spyro Studio",
    // footer
    "Product": "Bidhaa",
    "Resources": "Rasilimali",
    "Legal": "Sheria",
    "Privacy policy": "Sera ya faragha",
    "Terms of use": "Masharti ya matumizi",
    "Free, local AI agent for research, building and automation. Made by developerling in Kenya.":
      "Wakala wa AI wa bure na wa ndani kwa utafiti, ujenzi na otomesheni. Imefanywa na developerling nchini Kenya.",
    "About": "Kuhusu"
  };
  var DICTS = { sw: SW };

  function getLang() {
    var m = document.cookie.match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]+)"));
    return m ? decodeURIComponent(m[1]) : "en";
  }
  function setLang(lang) {
    document.cookie = COOKIE + "=" + encodeURIComponent(lang) + "; max-age=31536000; path=/; SameSite=Lax";
    location.reload();
  }
  function normalize(s) { return s.replace(/\s+/g, " ").trim(); }

  var lang = getLang();
  var dict = DICTS[lang];
  if (dict) {
    document.documentElement.lang = lang;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var key = normalize(node.nodeValue || "");
      if (!key || !dict[key]) return;
      node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), dict[key]);
    });
  }

  function addSwitcher() {
    var nav = document.querySelector(".nav-links");
    if (!nav || nav.querySelector(".lang-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-btn";
    btn.textContent = lang === "en" ? "SW" : "EN";
    btn.title = lang === "en" ? "Badilisha lugha: Kiswahili" : "Switch language: English";
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", function () { setLang(lang === "en" ? "sw" : "en"); });
    nav.appendChild(btn);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addSwitcher);
  else addSwitcher();
})();
