(() => {
  const form = document.getElementById("contact-form");
  const fields = form.querySelector("fieldset");
  const message = document.getElementById("contact-message");
  const send = document.getElementById("contact-send");
  const status = document.getElementById("contact-status");

  const subject = form.elements.namedItem("subject");
  const defaultSubject = subject.value;
  const walkthroughSubject = "Project walkthrough";

  const inquiry = document.getElementById("inquiry-type");
  const purposeGroup = document.getElementById("access-purpose");
  const purpose = document.getElementById("evaluation-purpose");
  const email = document.getElementById("contact-email");
  const accessType = "Source Code Access Request";
  const neutralEmailLabel = "Email address";

  function syncInquiry() {
    const access = inquiry.value === accessType;
    purposeGroup.hidden = !access;
    purpose.disabled = !access;
    purpose.required = access;
    email.labels[0].textContent = access ? "Work or academic email address" : neutralEmailLabel;
  }

  inquiry.addEventListener("change", () => {
    subject.value = inquiry.value === "General inquiry" ? defaultSubject : inquiry.value;
    syncInquiry();
  });

  let prefill = "";
  const params = new URLSearchParams(window.location.search);
  const requestedProject = (params.get("project") || "").slice(0, 160);
  const requestedWalkthrough = (params.get("walkthrough") || "").slice(0, 160);
  if (requestedProject || requestedWalkthrough) {
    inquiry.value = requestedProject ? accessType : "Project walkthrough";
    subject.value = (requestedProject ? accessType : "Walkthrough request") + ": " + (requestedProject || requestedWalkthrough);
    prefill = requestedProject
      ? "Hello Yatish, I would like to request access to review " + requestedProject + ". My role/organization and intended evaluation purpose are:"
      : "Hello Yatish, I would like a project walkthrough of " + requestedWalkthrough + ".";
    message.value = prefill + "\n\n";
  }
  syncInquiry();

  for (const link of document.querySelectorAll("[data-access-project], #idc-walkthrough")) {
    link.addEventListener("click", () => {
      if (send.disabled) return;
      const project = link.dataset.accessProject;
      inquiry.value = project ? accessType : "Project walkthrough";
      syncInquiry();
      subject.value = project ? `${accessType}: ${project}` : walkthroughSubject;
      const template = project
        ? `Hello Yatish, I would like to request private repository access to review the source code for ${project}. My role/organization and intended evaluation purpose are:`
        : walkthroughSubject;
      if (!message.value.trim() || message.value.trim() === prefill) {
        message.value = template + "\n\n";
        prefill = template;
      }
      message.setCustomValidity("");
      window.requestAnimationFrame(() => {
        const target = project ? purpose : message;
        target.focus({ preventScroll: true });
        if (!project) message.setSelectionRange(message.value.length, message.value.length);
      });
    });
  }

  function showStatus(text, state) {
    status.dataset.state = state;
    status.textContent = text;
  }

  message.addEventListener("input", () => message.setCustomValidity(""));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (send.disabled || form.elements.website_url.value.trim()) return;

    const text = message.value.trim();
    message.setCustomValidity(text && (text !== prefill || (inquiry.value === accessType && purpose.value.trim())) ? "" : "Please enter a message.");
    if (!form.reportValidity()) return;

    const request = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, value.trim()]).filter(([, value]) => value)
    );

    delete request.website_url;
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
      prefill = "";
      syncInquiry();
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

