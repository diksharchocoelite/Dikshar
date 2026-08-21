// Insert Dikshar's real WhatsApp number in international format.
// Example: 919876543210 (without +, spaces or dashes)
const WHATSAPP_NUMBER = "917028162722";

$(function () {
  $("#currentYear").text(new Date().getFullYear());

  $(window).on("scroll", function () {
    $("#mainNav").toggleClass("navbar-scrolled", $(this).scrollTop() > 20);
  });

  $(".navbar-nav .nav-link").on("click", function () {
    const collapse = bootstrap.Collapse.getInstance(document.getElementById("navbarContent"));
    if (collapse) collapse.hide();
  });

  const orderModalElement = document.getElementById("orderModal");
  const orderModal = new bootstrap.Modal(orderModalElement);

  /*
  $(".order-trigger").on("click", function () {
    const product = $(this).data("product") || "General chocolate order";
    $("#productName").val(product);
    orderModal.show();
  });
  */
  document.querySelectorAll('.order-trigger').forEach(function(button) {

    button.addEventListener('click', function() {

      const product = this.dataset.product || '';
      const productSelect = document.getElementById('productName');

      if (product && productSelect) {

        let optionExists = false;

        Array.from(productSelect.options).forEach(function(option) {
            if (option.value === product) {
                optionExists = true;
            }
        });

        // If selected product/variant is not already in the modal selector,
        // add it dynamically
        if (!optionExists) {
            const newOption = new Option(product, product, true, true);
            productSelect.add(newOption);
        }

        // Select it
        productSelect.value = product;
      }

        const modalElement = document.getElementById('orderModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.show();
    });

  });

  const phoneInput = document.getElementById("customerPhone");

  phoneInput.addEventListener("input", function () {
    let digits = this.value.replace(/\D/g, "").substring(0, 10);

    let formatted = "";

    if (digits.length > 0) {
        formatted = digits.substring(0, 3);
    }

    if (digits.length > 3) {
        formatted += "-" + digits.substring(3, 6);
    }

    if (digits.length > 6) {
        formatted += "-" + digits.substring(6, 8);
    }

    if (digits.length > 8) {
        formatted += "-" + digits.substring(8, 10);
    }

    this.value = formatted;

    // Clear or apply the validation error immediately
    if (digits.length === 10) {
        this.setCustomValidity("");
        this.classList.remove("is-invalid");
        this.classList.add("is-valid");
    } else {
        this.setCustomValidity(
            "Please enter a valid 10-digit Indian mobile number."
        );
        this.classList.remove("is-valid");
    }
  });

  $("#orderForm").on("submit", function (event) {
    event.preventDefault();
    event.stopPropagation();

    const form = this;
    $(form).addClass("was-validated");

    const phoneInput = document.getElementById("customerPhone");
    const phoneDigits = phoneInput.value.replace(/\D/g, "");

    if (phoneDigits.length !== 10) {

      phoneInput.setCustomValidity("Please enter a valid 10-digit Indian mobile number.");

    } else {

      phoneInput.setCustomValidity("");

    }

    const privacyCheckbox = $("#privacyConsent")[0];

    if (!privacyCheckbox.checked) {
        privacyCheckbox.setCustomValidity("Please accept the Privacy Policy.");
    } else {
        privacyCheckbox.setCustomValidity("");
    }
    

    if (!form.checkValidity()) {
      $("#formNotice")
        .removeClass("d-none alert-success")
        .addClass("alert-danger")
        .text("Please complete all required fields before continuing.");
      return;
    }

    if (WHATSAPP_NUMBER.includes("X")) {
      $("#formNotice")
        .removeClass("d-none alert-success")
        .addClass("alert-danger")
        .html("The website owner must add the real WhatsApp number in <strong>script.js</strong> before this form can send orders.");
      return;
    }

    const dateValue = $("#requiredDate").val();
    const formattedDate = dateValue
      ? new Date(dateValue + "T00:00:00").toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"})
      : "Not specified";

    const message = [
      "Hello Diksha, I would like to place an order.",
      "",
      `Name: ${$("#customerName").val().trim()}`,
      `Phone: ${"+91 " + $("#customerPhone").val().trim()}`,
      `Product: ${$("#productName").val()}`,
      `Quantity / boxes: ${$("#orderQuantity").val()}`,
      `Delivery city: ${$("#deliveryCity").val().trim()}`,
      `Required date: ${formattedDate}`,
      `Details: ${$("#orderNotes").val().trim() || "None"}`,
      "",
      "I understand that courier charges are calculated separately."
    ].join("\n");

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    $("#formNotice")
      .removeClass("d-none alert-danger")
      .addClass("alert-success")
      .text("Your order message is ready. WhatsApp will open in a new tab.");

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });

  $("#orderModal").on("hidden.bs.modal", function () {
    $("#orderForm").removeClass("was-validated")[0].reset();
    $("#formNotice").addClass("d-none").removeClass("alert-success alert-danger").text("");
  });

  $("#privacyConsent").on("change", function () {
    this.setCustomValidity("");
  });

});

document.addEventListener("DOMContentLoaded", () => {
    const nav = document.getElementById("policyNav"),
        btn = document.getElementById("backToTop"),
        links = [...document.querySelectorAll(".policy-toc a")],
        sections = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    document.getElementById("currentYear").textContent = new Date().getFullYear();
    const update = () => {
        const y = window.scrollY;
        nav.classList.toggle("is-scrolled", y > 20);
        btn.classList.toggle("visible", y > 500);
        let current = sections[0];
        sections.forEach(s => {
            if (s.getBoundingClientRect().top <= 145) current = s
        });
        links.forEach(a => a.classList.toggle("active", current && a.getAttribute("href") === `#${current.id}`))
    };
    window.addEventListener("scroll", update, {
        passive: true
    });
    update();
    btn.addEventListener("click", () => window.scrollTo({
        top: 0,
        behavior: "smooth"
    }));
    document.querySelectorAll("#policyMenu .nav-link").forEach(a => a.addEventListener("click", () => {
        const menu = document.getElementById("policyMenu"),
            c = bootstrap.Collapse.getInstance(menu);
        if (c) c.hide()
    }))
});

/* =========================================
   PRODUCT VARIATIONS
========================================= */

document.querySelectorAll('.product-with-variants').forEach(function(card) {

    const select = card.querySelector('.variant-select');
    /*const priceElement = card.querySelector('.product-price');*/
    const priceValue = card.querySelector('.price-value');
    const variantLabel = card.querySelector('.selected-variant');
    const orderButton = card.querySelector('.variant-order-button');

    const productName = card.dataset.productName;

    if (!select) return;

    select.addEventListener('change', function() {

        const selectedOption = select.options[select.selectedIndex];

        const variant = selectedOption.value;
        const price = selectedOption.dataset.price;

        variantLabel.textContent = variant;
        priceValue.textContent = price;

        orderButton.dataset.product =
            productName + ', ' + variant + ', ₹' + price;

    });

});