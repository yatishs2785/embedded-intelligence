(() => {
  const form = document.getElementById("contact-form");
  const fields = form.querySelector("fieldset");
  const message = document.getElementById("contact-message");
  const send = document.getElementById("contact-send");
  const status = document.getElementById("contact-status");

  const walkthrough = document.getElementById("idc-walkthrough");
  const subject = form.elements.namedItem("subject");
  const defaultSubject = subject.value;
  const walkthroughSubject = `Walkthrough request: ${walkthrough.dataset.project}`;

  walkthrough.addEventListener("click", () => {
    if (send.disabled) return;
    subject.value = walkthroughSubject;
    if (!message.value.trim()) message.value = walkthroughSubject + "\n\n";
    message.setCustomValidity("");
    window.requestAnimationFrame(() => {
      message.focus({ preventScroll: true });
      message.setSelectionRange(message.value.length, message.value.length);
    });
  });

  function showStatus(text, state) {
    status.dataset.state = state;
    status.textContent = text;
  }

  message.addEventListener("input", () => message.setCustomValidity(""));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (send.disabled || form.elements.botcheck.checked) return;

    const text = message.value.trim();
    message.setCustomValidity(text && text !== walkthroughSubject ? "" : "Please enter a message.");
    if (!form.reportValidity()) return;

    const request = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, value.trim()]).filter(([, value]) => value)
    );

    fields.disabled = true;
    send.disabled = true;
    form.setAttribute("aria-busy", "true");
    showStatus("Sending your message…", "pending");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error("Message was not accepted");
      form.reset();
      subject.value = defaultSubject;
      showStatus("Thanks. Your message was sent.", "success");
    } catch {
      showStatus("We couldn’t confirm your message was sent. Please try again.", "error");
    } finally {
      window.clearTimeout(timeout);
      form.removeAttribute("aria-busy");
      fields.disabled = false;
      send.disabled = false;
    }
  });
})();
