(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  const file = window.location.pathname.split("/").pop();
  const legacy = {
    projects: "projects.html", "local-ai-assistant": "projects.html",
    "adaptive-idc": "projects.html", driveduty: "projects.html",
    fleetsentinel: "projects.html", "deetya-core": "projects.html",
    "prayati-quant": "projects.html", "key-skills": "skills.html",
    experience: "experience.html", clients: "experience.html",
    about: "experience.html", "autosar-comparison": "autosar.html",
    insights: "insights.html", contact: "contact.html"
  };
  function routeLegacyLink() {
    if (file && file !== "index.html") return;
    const anchor = window.location.hash.slice(1);
    if (legacy[anchor]) window.location.replace(legacy[anchor] + "#" + anchor);
  }
  routeLegacyLink();
  window.addEventListener("hashchange", routeLegacyLink);
})();

