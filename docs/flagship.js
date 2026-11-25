(() => {
  const demo = document.getElementById("idc-demo");
  const button = document.getElementById("idc-action");
  const signal = document.getElementById("idc-signal");
  const status = document.getElementById("idc-state");
  const detail = document.getElementById("idc-detail");
  let timer;
  let telemetryClock;
  let ticks = 0;
  const readings = ["speed", "coolant", "voltage", "dtc"].map(id => document.getElementById(id));

  function updateTelemetry() {
    const stage = demo.dataset.stage;
    if (stage === "captured") return;
    const warning = stage === "warning";
    const values = [`${48 + ticks % 13} km/h`, `${warning ? 108 + ticks % 3 : 87 + ticks % 4} °C`,
      `${(13.7 + (ticks % 4) / 10).toFixed(1)} V`, warning ? "P0217" : "None"];
    readings.forEach((node, i) => { node.textContent = values[i]; });
    ticks++;
  }

  const stages = {
    driving: {
      signal: "Driving",
      status: "Drive in progress",
      detail: "The simulated vehicle is on the move.",
      action: "Driving…"
    },
    warning: {
      signal: "Warning",
      status: "Temperature warning",
      detail: "A warning just appeared. Press Log Defect to save the evidence.",
      action: "Log Defect"
    },
    cleared: {
      signal: "Cleared",
      status: "The warning has cleared",
      detail: "The dashboard looks normal again. You can still log the event in this scenario.",
      action: "Log Defect"
    },
    captured: {
      signal: "Saved",
      status: "Evidence captured",
      detail: "Freeze-frame held for this browser demo.",
      action: "Replay scenario"
    }
  };

  function show(stage) {
    const reading = stages[stage];
    demo.dataset.stage = stage;
    signal.textContent = reading.signal;
    status.textContent = reading.status;
    detail.textContent = reading.detail;
    button.textContent = reading.action;
    button.setAttribute("aria-disabled", String(stage === "driving"));
  }

  button.addEventListener("click", () => {
    switch (demo.dataset.stage) {
      case "ready":
      case "captured":
        ticks = 0;
        show("driving");
        updateTelemetry();
        telemetryClock = window.setInterval(updateTelemetry, 400);
        timer = window.setTimeout(() => {
          show("warning");
          updateTelemetry();
          timer = window.setTimeout(() => show("cleared"), 4200);
        }, 950);
        break;
      case "warning":
      case "cleared":
        window.clearTimeout(timer);
        window.clearInterval(telemetryClock);
        show("captured");
        break;
    }
  });

  button.hidden = false;
})();
