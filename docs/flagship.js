(() => {
  const demo = document.getElementById("idc-demo");
  const button = document.getElementById("idc-action");
  const signal = document.getElementById("idc-signal");
  const status = document.getElementById("idc-state");
  const detail = document.getElementById("idc-detail");
  let timer;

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
      detail: "The simulated event is saved for engineering review.",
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
        show("driving");
        timer = window.setTimeout(() => {
          show("warning");
          timer = window.setTimeout(() => show("cleared"), 4200);
        }, 950);
        break;
      case "warning":
      case "cleared":
        window.clearTimeout(timer);
        show("captured");
        break;
    }
  });

  button.hidden = false;
})();
