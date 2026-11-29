document.addEventListener("DOMContentLoaded", function () {

  // Copyright year
  document.querySelectorAll(".year").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });

  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".navigation");

  if (menuButton && navigation) {

    menuButton.addEventListener("click", function () {
      const opened = navigation.classList.toggle("open");

      menuButton.setAttribute("aria-expanded", String(opened));
      menuButton.textContent = opened ? "✕" : "☰";
    });

    navigation.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "☰";
      });
    });
  }

  // Contact form
  const form = document.getElementById("contactForm");

  if (!form) return;

  const status = document.getElementById("formStatus");
  const button = document.getElementById("submitButton");

  const serviceField = document.getElementById("service");

  const requestedService =
    new URLSearchParams(window.location.search).get("service");

  if (serviceField && requestedService) {
    const option = Array.from(serviceField.options).find(function (item) {
      return item.text.toLowerCase() === requestedService.toLowerCase();
    });

    if (option) serviceField.value = option.value;
  }

  form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const db = window.enquirySupabase;

    if (!db) {
      status.textContent = "Connection unavailable. Please try again later.";
      return;
    }

    const enquiry = {
      customer_name: document.getElementById("name").value.trim(),
      customer_email: document.getElementById("email").value.trim(),
      requested_service: serviceField.value,
      message: document.getElementById("message").value.trim(),
      status: "New"
    };

    button.disabled = true;
    button.textContent = "Submitting...";
    status.textContent = "Sending your enquiry...";

    try {

      const { error } = await db
        .from("customer_enquiries")
        .insert([enquiry]);

      if (error) throw error;

      status.textContent =
        "Your enquiry was submitted successfully. Thank you for contacting ELG-SPIDERS!";

      form.reset();

    } catch (error) {

      console.error("Enquiry submission error:", error);

      status.textContent =
        "We could not submit your enquiry. Please try again later.";

    } finally {

      button.disabled = false;
      button.textContent = "Submit Enquiry →";

    }

  });

});
