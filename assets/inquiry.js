(() => {
  const form = document.getElementById("maincore-inquiry");
  if (!(form instanceof HTMLFormElement)) return;

  const connection = document.querySelector("[data-inquiry-https]");
  if (connection && location.protocol === "https:" && window.isSecureContext) connection.hidden = false;

  const status = form.querySelector("[data-inquiry-status]");
  const submit = form.querySelector('button[type="submit"]');
  const required = new Map([
    ["given_name", "Bitte geben Sie Ihren Vornamen ein."],
    ["family_name", "Bitte geben Sie Ihren Nachnamen ein."],
    ["phone", "Bitte geben Sie Ihre Telefonnummer ein."],
    ["email", "Bitte geben Sie Ihre E-Mail-Adresse ein."],
  ]);
  const fields = [...required].map(([name, text]) => ({
    input: form.elements.namedItem(name),
    error: document.getElementById(name + "-error"),
    requiredMessage: text,
  }));

  if (!status || !submit || fields.some(({input, error}) => !input || !error)) return;

  function validate(field) {
    const {input, requiredMessage} = field;
    const value = input.value.trim();

    if (!value) return requiredMessage;

    if (input.type === "tel") {
      const digitCount = value.replace(/\D/g, "").length;
      if (!/^\+?[\d\s().-]+$/.test(value) || digitCount < 7 || digitCount > 15) {
        return "Bitte geben Sie eine gültige Telefonnummer ein.";
      }
    }

    if (input.validity.typeMismatch) return "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
    return "";
  }

  function showError(field, message) {
    field.error.textContent = message;
    field.error.hidden = !message;
    if (message) field.input.setAttribute("aria-invalid", "true");
    else field.input.removeAttribute("aria-invalid");
  }

  for (const field of fields) {
    field.input.addEventListener("input", () => {
      if (!field.error.hidden) showError(field, validate(field));
      status.textContent = "";
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    let firstInvalid;
    for (const field of fields) {
      const message = validate(field);
      showError(field, message);
      if (message && !firstInvalid) firstInvalid = field.input;
    }

    if (firstInvalid) {
      status.textContent = "";
      firstInvalid.focus();
      return;
    }
    status.textContent = "Angaben geprüft. Diese Vorschau übermittelt keine Anfrage.";
  });

  form.noValidate = true;
  submit.disabled = false;
})();
