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

  document.querySelectorAll('.order-trigger').forEach(function(button) {

  button.addEventListener('click', function() {

    renderCartItems();
    updateMinimumOrderStatus();

    const note = this.dataset.note || '';

    const notesField =
      document.getElementById('orderNotes');

    if (note && notesField) {
      notesField.value = note;
    }

    const modalElement =
      document.getElementById('orderModal');

    const modal =
      bootstrap.Modal.getOrCreateInstance(modalElement);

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

  const notice = $("#formNotice");


  /* =========================================
     CHECK CART
  ========================================= */

  if (orderCart.length === 0) {

    notice
      .removeClass("d-none alert-success alert-danger")
      .addClass("alert-warning")
      .text("Please add at least one product to your order.");

    return;
  }


  /* =========================================
     CHECK MINIMUM ORDER
  ========================================= */

  const cartTotal = getCartTotal();

  if (cartTotal < MINIMUM_ORDER) {

    const remaining = MINIMUM_ORDER - cartTotal;

    notice
      .removeClass("d-none alert-success alert-danger")
      .addClass("alert-warning")
      .html(
        "Minimum order value is <strong>₹" +
        MINIMUM_ORDER +
        "</strong>. Please add <strong>₹" +
        remaining +
        "</strong> more to continue."
      );

    return;
  }


  /* =========================================
     PHONE VALIDATION
  ========================================= */

  const phoneInput =
    document.getElementById("customerPhone");

  const phoneDigits =
    phoneInput.value.replace(/\D/g, "");


  if (phoneDigits.length !== 10) {

    phoneInput.setCustomValidity(
      "Please enter a valid 10-digit Indian mobile number."
    );

  } else {

    phoneInput.setCustomValidity("");

  }


  /* =========================================
     PRIVACY VALIDATION
  ========================================= */

  const privacyCheckbox =
    $("#privacyConsent")[0];


  if (!privacyCheckbox.checked) {

    privacyCheckbox.setCustomValidity(
      "Please accept the Privacy Policy."
    );

  } else {

    privacyCheckbox.setCustomValidity("");

  }


  /* =========================================
     FORM VALIDATION
  ========================================= */

  if (!form.checkValidity()) {

    notice
      .removeClass(
        "d-none alert-success alert-warning"
      )
      .addClass("alert-danger")
      .text(
        "Please complete all required fields before continuing."
      );

    return;
  }


  /* =========================================
     WHATSAPP NUMBER CHECK
  ========================================= */

  if (WHATSAPP_NUMBER.includes("X")) {

    notice
      .removeClass(
        "d-none alert-success alert-warning"
      )
      .addClass("alert-danger")
      .html(
        'The website owner must add the real WhatsApp number in <strong>script.js</strong> before this form can send orders.'
      );

    return;
  }


  /* =========================================
     DATE
  ========================================= */

  const dateValue =
    $("#requiredDate").val();


  const formattedDate =
    dateValue
      ? new Date(
          dateValue + "T00:00:00"
        ).toLocaleDateString(
          "en-IN",
          {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }
        )
      : "Not specified";


  /* =========================================
     BUILD ORDER LIST
  ========================================= */

  const orderLines = [];


  orderCart.forEach(function(item) {

    const lineTotal =
      item.price * item.quantity;


    orderLines.push(
      item.quantity +
      " × " +
      item.product
    );


    if (item.variant) {

      orderLines.push(
        item.variant +
        " — ₹" +
        item.price +
        " each"
      );

    }


    orderLines.push(
      "Subtotal: ₹" +
      lineTotal
    );


    orderLines.push("");

  });


  /* =========================================
     BUILD WHATSAPP MESSAGE
  ========================================= */

  const message = [

    "Hello Diksha, I would like to place an order.",

    "",

    "ORDER:",

    "",

    ...orderLines,

    "Total: ₹" + cartTotal,

    "",

    `Name: ${$("#customerName").val().trim()}`,

    `Phone: ${"+91 " + $("#customerPhone").val().trim()}`,

    `Delivery city: ${$("#deliveryCity").val().trim()}`,

    `Required date: ${formattedDate}`,

    `Details: ${
      $("#orderNotes").val().trim() || "None"
    }`,

    "",

    "I understand that courier charges are calculated separately."

  ].join("\n");


  /* =========================================
     OPEN WHATSAPP
  ========================================= */

  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;


  notice
    .removeClass(
      "d-none alert-danger alert-warning"
    )
    .addClass("alert-success")
    .text(
      "Your order message is ready. WhatsApp will open in a new tab."
    );


  window.open(
    whatsappUrl,
    "_blank",
    "noopener,noreferrer"
  );

});

  $("#orderModal").on("hidden.bs.modal", function () {
    $("#orderForm").removeClass("was-validated")[0].reset();
    $("#formNotice").addClass("d-none").removeClass("alert-success alert-danger alert-warning").text("");
  });

  $("#privacyConsent").on("change", function () {
    this.setCustomValidity("");
  });

  /* =========================================
   CLEAR FORM VALIDATION WARNING
  ========================================= */

  $("#orderForm").on(
    "input change",
    "input, select, textarea",
    function () {

      const form =
        document.getElementById("orderForm");

      const notice =
        document.getElementById("formNotice");


      if (!form || !notice) return;


      /*
        Only remove the "complete all required fields"
        warning once the form becomes valid.
      */

      if (
        form.checkValidity() &&
        notice.classList.contains("alert-danger")
      ) {

        notice.classList.add("d-none");

        notice.classList.remove(
          "alert-danger",
          "alert-warning",
          "alert-success"
        );

        notice.textContent = "";

      }

    }
  );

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

    const productName = card.dataset.productName;

    if (!select) return;

    select.addEventListener('change', function() {

        const selectedOption = select.options[select.selectedIndex];

        const variant = selectedOption.value;
        const price = selectedOption.dataset.price;

        variantLabel.textContent = variant;
        priceValue.textContent = price;

    });

});

/* =========================================
   DIKSHAR ORDER CART
========================================= */

const CART_STORAGE_KEY = 'diksharOrderCart';
const MINIMUM_ORDER = 350;

let orderCart = loadCart();


/* -----------------------------------------
   LOAD / SAVE
----------------------------------------- */

function loadCart() {

    try {

        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

        if (!savedCart) {
            return [];
        }

        return JSON.parse(savedCart);

    } catch (error) {

        console.error('Could not load cart:', error);

        return [];
    }

}


function saveCart() {

    localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(orderCart)
    );

    updateCartUI();
}


/* -----------------------------------------
   ADD PRODUCT
----------------------------------------- */

document.querySelectorAll('.add-to-order').forEach(function(button) {

    button.addEventListener('click', function() {

        const card = button.closest('.product-card');

        if (!card) return;


        const productName =
            card.dataset.productName ||
            button.dataset.product;


        const select =
            card.querySelector('.variant-select');


        let variant = '';
        let price = 0;


        if (select) {

            const selectedOption =
                select.options[select.selectedIndex];

            variant = selectedOption.value;

            price = Number(
                selectedOption.dataset.price
            ) || 0;

        } else {

            variant =
                card.querySelector('.selected-variant')
                    ?.textContent.trim() || '';

            price =
                Number(
                    card.querySelector('.price-value')
                        ?.textContent
                        .replace(/[^\d.]/g, '')
                ) || 0;

        }


        addToCart(
            productName,
            variant,
            price
        );


        showAddedFeedback(button);

    });

});


function addToCart(product, variant, price) {

    /*
        Product + variant together identify
        a unique cart item.
    */

    const existingItem = orderCart.find(function(item) {

        return (
            item.product === product &&
            item.variant === variant
        );

    });


    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        orderCart.push({

            id: Date.now() + Math.random(),

            product: product,

            variant: variant,

            price: price,

            quantity: 1

        });

    }


    saveCart();

}


/* -----------------------------------------
   BUTTON FEEDBACK
----------------------------------------- */

function showAddedFeedback(button) {

    const originalHTML = button.innerHTML;

    button.classList.add('added');

    button.innerHTML =
        '<i class="bi bi-check2 me-2"></i>Added';


    setTimeout(function() {

        button.classList.remove('added');

        button.innerHTML = originalHTML;

    }, 900);

}


/* -----------------------------------------
   CART COUNTS
----------------------------------------- */

function getCartQuantity() {

    return orderCart.reduce(function(total, item) {

        return total + item.quantity;

    }, 0);

}


function getCartTotal() {

    return orderCart.reduce(function(total, item) {

        return total +
            (item.price * item.quantity);

    }, 0);

}


/* -----------------------------------------
   UPDATE UI
----------------------------------------- */

function updateCartUI() {

  updateFloatingCart();

  renderCartItems();

  updateMinimumOrderStatus();

}


function updateFloatingCart() {

  const button =
    document.getElementById(
        'floatingOrderButton'
    );

  const count =
    document.getElementById(
        'cartCount'
    );


  if (!button || !count) return;


  const quantity =
      getCartQuantity();


  count.textContent =
      quantity;


  if (quantity > 0) {

      button.classList.add('visible');

  } else {

      button.classList.remove('visible');

  }

}


/* -----------------------------------------
   RENDER CART IN MODAL
----------------------------------------- */

function renderCartItems() {

  const container =
    document.getElementById(
      'cartItems'
    );

  const total =
    document.getElementById(
      'cartTotal'
    );


  if (!container || !total) return;


  container.innerHTML = '';


  if (orderCart.length === 0) {

    container.innerHTML = `
      <p class="text-secondary mb-0">
        Your order is empty.
      </p>
    `;

    total.textContent = '0';

    return;

  }


  orderCart.forEach(function(item) {

    const itemTotal =
      item.price * item.quantity;


    const element =
      document.createElement('div');


    element.className =
      'cart-item';


    element.innerHTML = `

      <div>
        <p class="cart-item-name">
          ${escapeHtml(item.product)}
        </p>
        <p class="cart-item-variant">
          ${escapeHtml(item.variant)}
        </p>
      </div>

      <div class="cart-item-right">
        <strong class="cart-item-price">
          ₹${itemTotal}
        </strong>
        <div class="cart-quantity">
          <button
            type="button"
            class="cart-minus"
            data-id="${item.id}"
            aria-label="Decrease quantity">
            −
          </button>
          <span>
            ${item.quantity}
          </span>
          <button
            type="button"
            class="cart-plus"
            data-id="${item.id}"
            aria-label="Increase quantity">
            +
          </button>
        </div>
        <button type="button" class="remove-cart-item" data-id="${item.id}">
          Remove
        </button>
      </div>
    `;


    container.appendChild(element);

  });


  total.textContent =
    getCartTotal();


  attachCartItemEvents();

}

/* -----------------------------------------
   CART ITEM CONTROLS
----------------------------------------- */

function attachCartItemEvents() {

  document
    .querySelectorAll('.cart-plus')
    .forEach(function(button) {

      button.addEventListener(
        'click',
        function() {

          changeQuantity(
            button.dataset.id,
            1
          );

        }
      );

    });


  document
      .querySelectorAll('.cart-minus')
      .forEach(function(button) {

        button.addEventListener(
          'click',
          function() {

            changeQuantity(
              button.dataset.id,
              -1
            );

          }
        );

      });


  document
    .querySelectorAll('.remove-cart-item')
    .forEach(function(button) {

      button.addEventListener(
        'click',
        function() {

          removeCartItem(
            button.dataset.id
          );

        }
      );

      });

}


function changeQuantity(id, amount) {

  const item =
    orderCart.find(function(item) {

      return String(item.id) === String(id);

    });


  if (!item) return;


  item.quantity += amount;


  if (item.quantity <= 0) {

    removeCartItem(id);

    return;
  }


  saveCart();

}


function removeCartItem(id) {

  orderCart =
    orderCart.filter(function(item) {

        return String(item.id) !== String(id);

    });


  saveCart();

}


/* -----------------------------------------
   CLEAR CART
----------------------------------------- */

const clearCartButton =
  document.getElementById(
    'clearCartButton'
  );


if (clearCartButton) {

  clearCartButton.addEventListener(
    'click',
    function() {

      orderCart = [];

      saveCart();

    }
  );

}

/* -----------------------------------------
   OPEN CART MODAL
----------------------------------------- */

const floatingOrderButton =
  document.getElementById(
    'floatingOrderButton'
  );


if (floatingOrderButton) {

  floatingOrderButton.addEventListener(
    'click',
    function() {

      renderCartItems();


      const modalElement =
        document.getElementById(
          'orderModal'
        );


      const modal =
        bootstrap.Modal.getOrCreateInstance(
          modalElement
        );


      modal.show();

    }
  );
}

/* -----------------------------------------
   BASIC HTML SAFETY
----------------------------------------- */

function escapeHtml(value) {

  const div =
    document.createElement('div');

  div.textContent =
    value || '';

  return div.innerHTML;

}


/* Initialise cart on page load */

updateCartUI();


function updateMinimumOrderStatus() {

  const status =
    document.getElementById('minimumOrderStatus');

  const submitButton =
    document.getElementById('submitOrderButton');

  const formNotice =
    document.getElementById('formNotice');

  if (!status) return;


  const total = getCartTotal();
  const remaining = MINIMUM_ORDER - total;


  if (remaining > 0) {

    status.classList.add('not-reached');
    status.classList.remove('reached');

    status.innerHTML =
      'Add <strong>₹' + remaining +
      '</strong> more to place your order.';


    if (submitButton) {

      submitButton.disabled = true;

      submitButton.innerHTML =
        'Add ₹' + remaining + ' more';

    }

  } else {

    status.classList.remove('not-reached');
    status.classList.add('reached');

    status.innerHTML =
      '<i class="bi bi-check-circle me-1"></i>' +
      'Minimum order reached';


    if (submitButton) {

      submitButton.disabled = false;

      submitButton.innerHTML =
        '<i class="bi bi-whatsapp me-2"></i>' +
        'Continue to WhatsApp';

    }


    /* Clear old minimum-order warning */

    if (formNotice && formNotice.classList.contains('alert-warning')) {

      formNotice.classList.add('d-none');

      formNotice.classList.remove(
        'alert-warning',
        'alert-danger',
        'alert-success'
      );

      formNotice.textContent = '';

    }

  }

}

/* =========================================
   CUSTOM GIFT CONSULTATION
========================================= */

const giftPhoneInput =
    document.getElementById("giftCustomerPhone");

if (giftPhoneInput) {

  giftPhoneInput.addEventListener("input", function () {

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

    if (digits.length === 10) {
      this.setCustomValidity("");
    } else {
        this.setCustomValidity(
          "Please enter a valid 10-digit Indian mobile number."
        );
      }
  });
}

$("#customGiftForm").on("submit", function(event) {

  event.preventDefault();
  event.stopPropagation();

  const form = this;
  const notice = $("#giftFormNotice");

  $(form).addClass("was-validated");

  const phoneInput = document.getElementById("giftCustomerPhone");
  const phoneDigits = phoneInput.value.replace(/\D/g, "");

  if (phoneDigits.length !== 10) {
    phoneInput.setCustomValidity(
        "Please enter a valid 10-digit Indian mobile number."
    );
  } else {
    phoneInput.setCustomValidity("");
  }

  const privacyCheckbox = document.getElementById("giftPrivacyConsent");

  if (!privacyCheckbox.checked) {
    privacyCheckbox.setCustomValidity(
      "Please accept the Privacy Policy."
    );
  } else {
      privacyCheckbox.setCustomValidity("");
  }

  if (!form.checkValidity()) {
    notice.removeClass("d-none alert-success").addClass("alert-danger").text(
      "Please complete all required fields before continuing."
    );
    return;
  }

  const dateValue = $("#giftDate").val();

  const formattedDate =
    dateValue
      ? new Date(dateValue + "T00:00:00").toLocaleDateString(
          "en-IN",
          {
              day: "2-digit",
              month: "short",
              year: "numeric"
          }
        )
      : "Not specified";


  const message = [

    "Hello Diksha, I would like to discuss a customized chocolate gift.",
    "",
    `Name: ${$("#giftCustomerName").val().trim()}`,
    `Phone: ${"+91 " + $("#giftCustomerPhone").val().trim()}`,
    `Delivery city: ${$("#giftCity").val().trim() || "Not specified"}`,
    `Required date: ${formattedDate}`,
    "",
    "Gift details:",
    $("#giftDetails").val().trim()

  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  notice.removeClass("d-none alert-danger").addClass("alert-success").text(
    "Your message is ready. WhatsApp will open in a new tab."
  );

  window.open(
    whatsappUrl,
    "_blank",
    "noopener,noreferrer"
  );
});

/* =========================================
   CLEAR CUSTOM GIFT FORM WARNING
========================================= */

$("#customGiftForm").on("input change", "input, textarea, select",
  function () {

    const form = document.getElementById("customGiftForm");

    const notice = document.getElementById("giftFormNotice");

    if (!form || !notice) return;

    if (form.checkValidity() && notice.classList.contains("alert-danger")) {

      notice.classList.add("d-none");

      notice.classList.remove("alert-danger", "alert-success");

      notice.textContent = "";

    }

  }
);

$("#giftPrivacyConsent").on("change", function () {
  this.setCustomValidity("");
});

$("#giftCustomerPhone").on("input", function () {

  const digits =
    this.value.replace(/\D/g, "");

  if (digits.length === 10) {
    this.setCustomValidity("");
  }

});

$("#customGiftModal").on("hidden.bs.modal", function() {

  const form = $("#customGiftForm")[0];

  form.reset();

  $("#customGiftForm").removeClass("was-validated");

  $("#giftFormNotice").addClass("d-none").removeClass("alert-success alert-danger").text("");

});