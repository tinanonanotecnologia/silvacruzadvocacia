const contactForm = document.querySelector(".contact-form");
const interestArea = contactForm.elements.namedItem("area");
const interestDetails = document.querySelector("#contato-area-detalhes");
const contactStatus = document.querySelector("#contato-status");
const submitButton = contactForm.querySelector('button[type="submit"]');

function updateInterestDetails() {
  interestDetails.textContent = interestArea.selectedOptions[0]?.dataset.services ?? "";
}
interestArea.addEventListener("change", updateInterestDetails);
updateInterestDetails();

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
