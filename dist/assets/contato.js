const contactForm = document.querySelector(".contact-form");
const interestArea = contactForm.elements.namedItem("area");
const interestDetails = document.querySelector("#contato-area-detalhes");
const contactStatus = document.querySelector("#contato-status");
const submitButton = contactForm.querySelector('button[type="submit"]');
const contactFields = contactForm.querySelector(".contact-fields");
const availabilityStatus = document.querySelector("#contato-disponibilidade");
const submissionNote = document.querySelector("#contato-envio-nota");

async function checkAvailability() {
  try {
    const response = await fetch(contactForm.action, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5_000),
    });
    if (response.ok && (await response.json()).disponivel === true) {
      contactFields.disabled = false;
      submitButton.disabled = false;
      availabilityStatus.hidden = true;
      submissionNote.hidden = false;
      return;
    }
  } catch {
    // Os canais de contato na página continuam disponíveis.
  }
  availabilityStatus.textContent = "O envio automático está indisponível no momento. Use o WhatsApp ou o e-mail para falar com o escritório.";
}

function updateInterestDetails() {
  interestDetails.textContent = interestArea.selectedOptions[0]?.dataset.services ?? "";
}
interestArea.addEventListener("change", updateInterestDetails);
updateInterestDetails();
checkAvailability();

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const fields = new URLSearchParams(new FormData(contactForm));
  submitButton.disabled = true;
  contactStatus.textContent = "Enviando mensagem…";
  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: fields,
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.mensagem);
    contactForm.reset();
    updateInterestDetails();
    contactStatus.textContent = result.mensagem;
  } catch (error) {
    contactStatus.textContent = error instanceof Error && error.name === "Error" && error.message
      ? error.message
      : "Não foi possível enviar agora. Tente novamente ou use o e-mail do escritório.";
  } finally {
    submitButton.disabled = false;
  }
});
