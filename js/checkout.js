const CART_STORAGE_KEY = "varese-cart";
const CHECKOUT_FORM_STORAGE_KEY = "varese-checkout-form";
const checkoutItems = document.querySelector("#checkout-items");
const checkoutSubtotal = document.querySelector("#checkout-subtotal");
const checkoutShipping = document.querySelector("#checkout-shipping");
const checkoutTotal = document.querySelector("#checkout-total");
const checkoutEmptyState = document.querySelector("#checkout-empty-state");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutSuccess = document.querySelector("#checkout-success");
const shippingFields = document.querySelector("#shipping-fields");
const cardFields = document.querySelector("#card-fields");
const emailField = document.querySelector("#email");
const phoneField = document.querySelector("#telefono");
const cardNumberField = document.querySelector("#numero");
const expiryField = document.querySelector("#vencimiento");
const cvvField = document.querySelector("#cvv");

const validationFields = [emailField, phoneField, cardNumberField, expiryField, cvvField].filter(Boolean);

const formatCurrency = (value) => {
	return new Intl.NumberFormat("es-AR", {
		style: "currency",
		currency: "ARS",
		maximumFractionDigits: 0
	}).format(value);
};

const getCartState = () => {
	try {
		const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
		const parsedCart = storedCart ? JSON.parse(storedCart) : [];
		return Array.isArray(parsedCart) ? parsedCart : [];
	} catch {
		return [];
	}
};

const getCheckoutDraft = () => {
	try {
		const storedDraft = window.localStorage.getItem(CHECKOUT_FORM_STORAGE_KEY);
		const parsedDraft = storedDraft ? JSON.parse(storedDraft) : {};
		return parsedDraft && typeof parsedDraft === "object" ? parsedDraft : {};
	} catch {
		return {};
	}
};

const saveCheckoutDraft = () => {
	if (!checkoutForm) {
		return;
	}

	if (cartState.length === 0) {
		clearCheckoutDraft();
		return;
	}

	const formData = new FormData(checkoutForm);
	const draft = {};

	for (const [key, value] of formData.entries()) {
		draft[key] = value;
	}

	try {
		window.localStorage.setItem(CHECKOUT_FORM_STORAGE_KEY, JSON.stringify(draft));
	} catch {
		// Ignore storage failures to avoid blocking checkout.
	}
};

const clearCheckoutDraft = () => {
	try {
		window.localStorage.removeItem(CHECKOUT_FORM_STORAGE_KEY);
	} catch {
		// Ignore storage failures.
	}
};

const getFeedbackNode = (field) => {
	if (!field?.id) {
		return null;
	}

	return document.querySelector(`#${field.id}-feedback`);
};

const setFieldState = (field, state, message = "") => {
	if (!field) {
		return;
	}

	field.classList.remove("is-valid", "is-invalid");
	const feedbackNode = getFeedbackNode(field);
	feedbackNode?.classList.remove("is-valid", "is-invalid");

	if (state === "valid") {
		field.classList.add("is-valid");
		if (feedbackNode) {
			feedbackNode.textContent = message;
			feedbackNode.classList.add("is-valid");
		}
		return;
	}

	if (state === "invalid") {
		field.classList.add("is-invalid");
		if (feedbackNode) {
			feedbackNode.textContent = message;
			feedbackNode.classList.add("is-invalid");
		}
		return;
	}

	if (feedbackNode) {
		feedbackNode.textContent = message;
	}
};

const digitsOnly = (value) => value.replace(/\D/g, "");

const formatPhone = (value) => {
	const digits = digitsOnly(value).slice(0, 15);
	if (digits.length <= 4) {
		return digits;
	}
	if (digits.length <= 8) {
		return `${digits.slice(0, 4)} ${digits.slice(4)}`;
	}
	return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`;
};

const formatCardNumber = (value) => {
	return digitsOnly(value)
		.slice(0, 19)
		.replace(/(\d{4})(?=\d)/g, "$1 ")
		.trim();
};

const formatExpiry = (value) => {
	const digits = digitsOnly(value).slice(0, 4);
	if (digits.length <= 2) {
		return digits;
	}
	return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const passesLuhn = (value) => {
	const digits = digitsOnly(value);
	let sum = 0;
	let shouldDouble = false;

	for (let index = digits.length - 1; index >= 0; index -= 1) {
		let digit = Number.parseInt(digits[index], 10);
		if (shouldDouble) {
			digit *= 2;
			if (digit > 9) {
				digit -= 9;
			}
		}
		sum += digit;
		shouldDouble = !shouldDouble;
	}

	return digits.length >= 13 && digits.length <= 19 && sum % 10 === 0;
};

const validateEmail = () => {
	if (!emailField) {
		return true;
	}

	const value = emailField.value.trim();
	if (!value) {
		setFieldState(emailField, null, "");
		emailField.setCustomValidity("");
		return true;
	}

	const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
	emailField.setCustomValidity(isValid ? "" : "Ingresa un correo valido.");
	setFieldState(emailField, isValid ? "valid" : "invalid", isValid ? "Correo valido." : "Ingresa un correo valido, por ejemplo nombre@dominio.com.");
	return isValid;
};

const validatePhone = () => {
	if (!phoneField) {
		return true;
	}

	phoneField.value = formatPhone(phoneField.value);
	const digits = digitsOnly(phoneField.value);
	if (!digits) {
		setFieldState(phoneField, null, "");
		phoneField.setCustomValidity("");
		return true;
	}

	const isValid = digits.length >= 10 && digits.length <= 15;
	phoneField.setCustomValidity(isValid ? "" : "Ingresa un telefono valido.");
	setFieldState(phoneField, isValid ? "valid" : "invalid", isValid ? "Telefono valido." : "Ingresa entre 10 y 15 digitos para un telefono valido.");
	return isValid;
};

const validateCardNumber = () => {
	if (!cardNumberField || cardNumberField.disabled) {
		cardNumberField?.setCustomValidity("");
		setFieldState(cardNumberField, null, "");
		return true;
	}

	cardNumberField.value = formatCardNumber(cardNumberField.value);
	if (!cardNumberField.value.trim()) {
		setFieldState(cardNumberField, null, "");
		cardNumberField.setCustomValidity("");
		return true;
	}

	const isValid = passesLuhn(cardNumberField.value);
	cardNumberField.setCustomValidity(isValid ? "" : "Ingresa una tarjeta valida.");
	setFieldState(cardNumberField, isValid ? "valid" : "invalid", isValid ? "Tarjeta valida." : "Revisa el numero de tarjeta. Debe ser valido y completo.");
	return isValid;
};

const validateExpiry = () => {
	if (!expiryField || expiryField.disabled) {
		expiryField?.setCustomValidity("");
		setFieldState(expiryField, null, "");
		return true;
	}

	expiryField.value = formatExpiry(expiryField.value);
	const value = expiryField.value.trim();
	if (!value) {
		setFieldState(expiryField, null, "");
		expiryField.setCustomValidity("");
		return true;
	}

	const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
	let isValid = false;
	if (match) {
		const month = Number.parseInt(match[1], 10);
		const year = 2000 + Number.parseInt(match[2], 10);
		const now = new Date();
		const expiryDate = new Date(year, month, 0, 23, 59, 59);
		isValid = expiryDate >= now;
	}

	expiryField.setCustomValidity(isValid ? "" : "Ingresa un vencimiento valido.");
	setFieldState(expiryField, isValid ? "valid" : "invalid", isValid ? "Fecha valida." : "Usa el formato MM/AA y verifica que la tarjeta no este vencida.");
	return isValid;
};

const validateCvv = () => {
	if (!cvvField || cvvField.disabled) {
		cvvField?.setCustomValidity("");
		setFieldState(cvvField, null, "");
		return true;
	}

	cvvField.value = digitsOnly(cvvField.value).slice(0, 4);
	if (!cvvField.value.trim()) {
		setFieldState(cvvField, null, "");
		cvvField.setCustomValidity("");
		return true;
	}

	const isValid = /^\d{3,4}$/.test(cvvField.value);
	cvvField.setCustomValidity(isValid ? "" : "Ingresa un CVV valido.");
	setFieldState(cvvField, isValid ? "valid" : "invalid", isValid ? "CVV valido." : "El CVV debe tener 3 o 4 digitos.");
	return isValid;
};

const validateCheckoutFields = () => {
	const results = [validateEmail(), validatePhone(), validateCardNumber(), validateExpiry(), validateCvv()];
	return results.every(Boolean);
};

const restoreCheckoutDraft = () => {
	if (!checkoutForm) {
		return;
	}

	const draft = getCheckoutDraft();
	Object.entries(draft).forEach(([key, value]) => {
		const field = checkoutForm.elements.namedItem(key);
		if (!field) {
			return;
		}

		if (field instanceof RadioNodeList) {
			field.value = String(value);
			return;
		}

		field.value = String(value);
	});

	if (phoneField) {
		phoneField.value = formatPhone(phoneField.value);
	}

	if (cardNumberField) {
		cardNumberField.value = formatCardNumber(cardNumberField.value);
	}

	if (expiryField) {
		expiryField.value = formatExpiry(expiryField.value);
	}

	validateCheckoutFields();
};

const setSectionEnabled = (container, enabled) => {
	if (!container) {
		return;
	}

	container.querySelectorAll("input, textarea, select").forEach((field) => {
		field.disabled = !enabled;
		field.required = enabled && field.hasAttribute("data-required");
	});
	container.hidden = !enabled;
};

const cartState = getCartState();

if (shippingFields) {
	shippingFields.querySelectorAll("input, textarea").forEach((field) => {
		field.setAttribute("data-required", "true");
	});
}

if (cardFields) {
	cardFields.querySelectorAll("input").forEach((field) => {
		field.setAttribute("data-required", "true");
	});
}

const updateModeVisibility = () => {
	const deliveryMode = document.querySelector('input[name="delivery"]:checked')?.value || "pickup";
	const paymentMode = document.querySelector('input[name="payment"]:checked')?.value || "card";

	setSectionEnabled(shippingFields, deliveryMode === "shipping");
	setSectionEnabled(cardFields, paymentMode === "card");

	if (checkoutShipping) {
		checkoutShipping.textContent = deliveryMode === "shipping" ? formatCurrency(12000) : "Gratis";
	}

	const subtotal = cartState.reduce((sum, item) => sum + item.price * item.quantity, 0);
	const shippingCost = deliveryMode === "shipping" ? 12000 : 0;
	if (checkoutTotal) {
		checkoutTotal.textContent = formatCurrency(subtotal + shippingCost);
	}

	validateCardNumber();
	validateExpiry();
	validateCvv();
	saveCheckoutDraft();
};

const renderCheckout = () => {
	const subtotal = cartState.reduce((sum, item) => sum + item.price * item.quantity, 0);

	if (checkoutItems) {
		checkoutItems.innerHTML = cartState
			.map(
				(item) => `
					<article class="checkout-item">
						<div class="checkout-item-media">
							<img src="${item.image}" alt="${item.name}">
						</div>
						<div class="checkout-item-info">
							<p class="checkout-item-category">${item.category}</p>
							<h3 class="checkout-item-name">${item.name}</h3>
							<div class="checkout-item-meta">
								<span>Cantidad: ${item.quantity}</span>
								<strong>${formatCurrency(item.price * item.quantity)}</strong>
							</div>
						</div>
					</article>
				`
			)
			.join("");
	}

	if (checkoutSubtotal) {
		checkoutSubtotal.textContent = formatCurrency(subtotal);
	}

	if (checkoutEmptyState) {
		checkoutEmptyState.hidden = cartState.length > 0;
	}

	if (checkoutForm) {
		checkoutForm.hidden = cartState.length === 0;
	}

	updateModeVisibility();
};

document.querySelectorAll('input[name="delivery"], input[name="payment"]').forEach((input) => {
	input.addEventListener("change", updateModeVisibility);
});

phoneField?.addEventListener("input", () => {
	validatePhone();
	saveCheckoutDraft();
});

emailField?.addEventListener("input", () => {
	validateEmail();
	saveCheckoutDraft();
});

cardNumberField?.addEventListener("input", () => {
	validateCardNumber();
	saveCheckoutDraft();
});

expiryField?.addEventListener("input", () => {
	validateExpiry();
	saveCheckoutDraft();
});

cvvField?.addEventListener("input", () => {
	validateCvv();
	saveCheckoutDraft();
});

checkoutForm?.querySelectorAll("input, select, textarea").forEach((field) => {
	if (validationFields.includes(field)) {
		return;
	}

	field.addEventListener("input", saveCheckoutDraft);
	field.addEventListener("change", saveCheckoutDraft);
});

validationFields.forEach((field) => {
	field.addEventListener("blur", validateCheckoutFields);
});

checkoutForm?.addEventListener("submit", (event) => {
	event.preventDefault();

	if (cartState.length === 0) {
		return;
	}

	const isValid = validateCheckoutFields();
	if (!checkoutForm.reportValidity() || !isValid) {
		return;
	}

	window.localStorage.removeItem(CART_STORAGE_KEY);
	clearCheckoutDraft();
	cartState.length = 0;

	if (checkoutSuccess) {
		checkoutSuccess.hidden = false;
		checkoutSuccess.textContent = "Pedido confirmado. Enviaremos el detalle y la confirmacion de pago a tu correo en los proximos minutos.";
	}

	checkoutForm.reset();
	renderCheckout();
	window.scrollTo({ top: 0, behavior: "smooth" });
});

restoreCheckoutDraft();
renderCheckout();