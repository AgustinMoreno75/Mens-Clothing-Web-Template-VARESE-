const header = document.querySelector(".site-header");
const navShell = document.querySelector(".nav-shell");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');
const sections = document.querySelectorAll("section[id]");
const revealElements = document.querySelectorAll(".reveal");

if ("scrollRestoration" in window.history) {
	window.history.scrollRestoration = "manual";
}

const forceScrollTop = () => {
	window.scrollTo({
		top: 0,
		left: 0,
		behavior: "auto"
	});
};

window.addEventListener("load", forceScrollTop);
window.addEventListener("pageshow", (event) => {
	if (event.persisted) {
		forceScrollTop();
	}
});

if (header) {
	const onScroll = () => {
		header.classList.toggle("is-scrolled", window.scrollY > 12);
	};

	onScroll();
	window.addEventListener("scroll", onScroll, { passive: true });
}

if (navShell && menuToggle) {
	menuToggle.addEventListener("click", () => {
		const isOpen = navShell.classList.toggle("menu-open");
		menuToggle.setAttribute("aria-expanded", String(isOpen));
	});

	document.addEventListener("click", (event) => {
		if (!navShell.classList.contains("menu-open")) {
			return;
		}

		if (!navShell.contains(event.target)) {
			navShell.classList.remove("menu-open");
			menuToggle.setAttribute("aria-expanded", "false");
		}
	});
}

	if (navLinks.length > 0) {
		const getHeaderOffset = () => {
			if (!header) {
				return 20;
			}

			const styles = window.getComputedStyle(header);
			const top = Number.parseFloat(styles.top) || 0;
			return header.offsetHeight + top + 14;
		};

		navLinks.forEach((link) => {
			link.addEventListener("click", (event) => {
				const targetId = link.getAttribute("href");
				if (!targetId || !targetId.startsWith("#")) {
					return;
				}

				const targetSection = document.querySelector(targetId);
				if (!targetSection) {
					return;
				}

				event.preventDefault();
				const offset = getHeaderOffset();
				const y = targetSection.getBoundingClientRect().top + window.scrollY - offset;

				window.scrollTo({
					top: Math.max(y, 0),
					behavior: "smooth"
				});

				if (navShell && navShell.classList.contains("menu-open")) {
					navShell.classList.remove("menu-open");
					menuToggle?.setAttribute("aria-expanded", "false");
				}
			});
		});
	}

	if (sections.length > 0 && navLinks.length > 0) {
		const activateLink = (id) => {
			navLinks.forEach((link) => {
				const isActive = link.getAttribute("href") === `#${id}`;
				link.classList.toggle("active", isActive);
			});
		};

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						activateLink(entry.target.id);
					}
				});
			},
			{
				root: null,
				rootMargin: "-32% 0px -50% 0px",
				threshold: 0.02
			}
		);

		sections.forEach((section) => observer.observe(section));
	}

if (revealElements.length > 0) {
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	if (reduceMotion) {
		revealElements.forEach((element) => element.classList.add("is-visible"));
	} else {
		const revealObserver = new IntersectionObserver(
			(entries, observer) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) {
						return;
					}

					entry.target.classList.add("is-visible");
					observer.unobserve(entry.target);
				});
			},
			{
				root: null,
				rootMargin: "0px 0px -10% 0px",
				threshold: 0.14
			}
		);

		revealElements.forEach((element) => revealObserver.observe(element));
	}
}

const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");
const productCount = document.querySelector("#product-count");
const noResults = document.querySelector("#no-results");
const productGrid = document.querySelector("#product-grid");
const sortControl = document.querySelector("#sort-products");
const cartTrigger = document.querySelector(".cart-trigger");
const cartCount = document.querySelector("#cart-count");
const cartDrawer = document.querySelector("#cart-drawer");
const cartOverlay = document.querySelector("#cart-overlay");
const cartClose = document.querySelector(".cart-close");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartTotalItems = document.querySelector("#cart-total-items");
const addToCartButtons = document.querySelectorAll(".add-to-cart");
const cartContinue = document.querySelector(".cart-continue");
const CART_STORAGE_KEY = "varese-cart";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let cartCountBounceTimeoutId = 0;

const formatCompactNumber = (value) => {
	return new Intl.NumberFormat("es-AR", {
		notation: "compact",
		maximumFractionDigits: 1
	}).format(value);
};

const isRecentProduct = (dateValue) => {
	if (!dateValue) {
		return false;
	}

	const createdAt = new Date(dateValue).getTime();
	if (!Number.isFinite(createdAt)) {
		return false;
	}

	const ONE_HUNDRED_EIGHTY_DAYS = 180 * 24 * 60 * 60 * 1000;
	return Date.now() - createdAt <= ONE_HUNDRED_EIGHTY_DAYS;
};

const enhanceProductCards = () => {
	if (productCards.length === 0) {
		return;
	}

	productCards.forEach((card) => {
		if (card.querySelector(".product-insights")) {
			return;
		}

		const sold = Number.parseInt(card.getAttribute("data-sold") || "0", 10);
		const publishedDate = card.getAttribute("data-new") || "";

		const insights = document.createElement("div");
		insights.className = "product-insights";

		const soldLabel = document.createElement("span");
		soldLabel.textContent = sold > 0 ? `${formatCompactNumber(sold)} vendidos` : "Seleccion premium";

		const status = document.createElement("span");
		status.textContent = isRecentProduct(publishedDate) ? "Nuevo ingreso" : "Stock inmediato";

		insights.append(soldLabel, status);

		const productInfo = card.querySelector(".product-info");
		const productMeta = card.querySelector(".product-meta");
		if (productInfo && productMeta) {
			productInfo.insertBefore(insights, productMeta);
		}
	});
};

enhanceProductCards();

if (productCards.length > 0 && !prefersReducedMotion) {
	productCards.forEach((card) => {
		card.addEventListener("mousemove", (event) => {
			const rect = card.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const y = event.clientY - rect.top;
			const px = x / rect.width - 0.5;
			const py = y / rect.height - 0.5;

			const tiltY = px * 4;
			const tiltX = -py * 4;
			const imgShiftX = px * -8;
			const imgShiftY = py * -8;

			card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
			card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
			card.style.setProperty("--lift-y", "-3px");
			card.style.setProperty("--img-shift-x", `${imgShiftX.toFixed(2)}px`);
			card.style.setProperty("--img-shift-y", `${imgShiftY.toFixed(2)}px`);
		});

		card.addEventListener("mouseleave", () => {
			card.style.setProperty("--tilt-x", "0deg");
			card.style.setProperty("--tilt-y", "0deg");
			card.style.setProperty("--lift-y", "0px");
			card.style.setProperty("--img-shift-x", "0px");
			card.style.setProperty("--img-shift-y", "0px");
		});
	});
}

const formatCurrency = (value) => {
	return new Intl.NumberFormat("es-AR", {
		style: "currency",
		currency: "ARS",
		maximumFractionDigits: 0
	}).format(value);
};

const cartState = [];

const triggerCartCountBounce = () => {
	if (!cartCount || prefersReducedMotion) {
		return;
	}

	if (cartCountBounceTimeoutId) {
		window.clearTimeout(cartCountBounceTimeoutId);
	}

	cartCount.classList.remove("is-bump");
	void cartCount.offsetWidth;
	cartCount.classList.add("is-bump");

	cartCountBounceTimeoutId = window.setTimeout(() => {
		cartCount.classList.remove("is-bump");
		cartCountBounceTimeoutId = 0;
	}, 430);
};

const saveCartState = () => {
	try {
		window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartState));
	} catch {
		// Ignore storage write failures so the UI remains usable.
	}
};

const restoreCartState = () => {
	try {
		const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
		if (!storedCart) {
			return;
		}

		const parsedCart = JSON.parse(storedCart);
		if (!Array.isArray(parsedCart)) {
			return;
		}

		parsedCart.forEach((item) => {
			if (
				item &&
				typeof item.id === "string" &&
				typeof item.name === "string" &&
				typeof item.category === "string" &&
				typeof item.image === "string" &&
				typeof item.price === "number" &&
				typeof item.quantity === "number"
			) {
				cartState.push(item);
			}
		});
	} catch {
		// Ignore malformed data in storage.
	}
};

const openCart = () => {
	if (!cartDrawer || !cartOverlay) {
		return;
	}

	document.body.classList.add("cart-open");
	cartDrawer.classList.add("is-open");
	cartDrawer.setAttribute("aria-hidden", "false");
	cartOverlay.hidden = false;
	requestAnimationFrame(() => cartOverlay.classList.add("is-visible"));
	cartTrigger?.setAttribute("aria-expanded", "true");
	document.body.style.overflow = "hidden";
};

const closeCart = () => {
	if (!cartDrawer || !cartOverlay) {
		return;
	}

	cartDrawer.classList.remove("is-open");
	cartDrawer.setAttribute("aria-hidden", "true");
	cartOverlay.classList.remove("is-visible");
	window.setTimeout(() => {
		if (!cartOverlay.classList.contains("is-visible")) {
			cartOverlay.hidden = true;
		}
	}, 220);
	cartTrigger?.setAttribute("aria-expanded", "false");
	document.body.classList.remove("cart-open");
	document.body.style.overflow = "";
};

const updateCartSummary = () => {
	const totalItems = cartState.reduce((sum, item) => sum + item.quantity, 0);
	const subtotal = cartState.reduce((sum, item) => sum + item.quantity * item.price, 0);

	if (cartCount) {
		cartCount.textContent = String(totalItems);
	}

	if (cartTotalItems) {
		cartTotalItems.textContent = String(totalItems);
	}

	if (cartSubtotal) {
		cartSubtotal.textContent = formatCurrency(subtotal);
	}

	if (cartEmpty) {
		cartEmpty.hidden = cartState.length > 0;
	}

	saveCartState();
};

const renderCart = () => {
	if (!cartItems) {
		return;
	}

	cartItems.innerHTML = cartState
		.map(
			(item) => `
				<article class="cart-item" data-cart-id="${item.id}">
					<div class="cart-item-media">
						<img src="${item.image}" alt="${item.name}">
					</div>
					<div class="cart-item-info">
						<p class="cart-item-category">${item.category}</p>
						<h3 class="cart-item-name">${item.name}</h3>
						<p class="cart-item-price">${formatCurrency(item.price)}</p>
						<div class="cart-item-controls">
							<div class="cart-qty" aria-label="Cantidad de ${item.name}">
								<button type="button" data-action="decrease">-</button>
								<span>${item.quantity}</span>
								<button type="button" data-action="increase">+</button>
							</div>
							<button type="button" class="cart-remove" data-action="remove">Quitar</button>
						</div>
					</div>
				</article>
			`
		)
		.join("");

	updateCartSummary();
	};

const addProductToCart = (card) => {
	const name = card.querySelector("h3")?.textContent?.trim() || "Producto";
	const category = card.querySelector(".product-category")?.textContent?.trim() || "VARESE";
	const image = card.querySelector("img")?.getAttribute("src") || "";
	const price = Number.parseFloat(card.getAttribute("data-price") || "0");
	const id = `${card.getAttribute("data-category") || "producto"}-${name}`;

	const existingItem = cartState.find((item) => item.id === id);
	if (existingItem) {
		existingItem.quantity += 1;
	} else {
		cartState.push({ id, name, category, image, price, quantity: 1 });
	}

	renderCart();
	triggerCartCountBounce();
	openCart();
};

if (cartTrigger) {
	cartTrigger.addEventListener("click", () => {
		const isOpen = cartDrawer?.classList.contains("is-open");
		if (isOpen) {
			closeCart();
			return;
		}

		openCart();
	});
}

cartClose?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);
cartContinue?.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
	if (event.key === "Escape" && cartDrawer?.classList.contains("is-open")) {
		closeCart();
	}
});

addToCartButtons.forEach((button) => {
	button.addEventListener("click", () => {
		const card = button.closest(".product-card");
		if (card) {
			addProductToCart(card);

			if (!prefersReducedMotion) {
				const currentTimeoutId = Number(button.dataset.addedTimeoutId);
				if (currentTimeoutId) {
					window.clearTimeout(currentTimeoutId);
				}

				button.classList.remove("is-added");
				void button.offsetWidth;
				button.classList.add("is-added");

				const timeoutId = window.setTimeout(() => {
					button.classList.remove("is-added");
					delete button.dataset.addedTimeoutId;
				}, 460);

				button.dataset.addedTimeoutId = String(timeoutId);
			}
		}
	});
});

cartItems?.addEventListener("click", (event) => {
	const target = event.target;
	if (!(target instanceof HTMLElement)) {
		return;
	}

	const action = target.getAttribute("data-action");
	const cartItem = target.closest(".cart-item");
	const itemId = cartItem?.getAttribute("data-cart-id");
	if (!action || !itemId) {
		return;
	}

	const itemIndex = cartState.findIndex((item) => item.id === itemId);
	if (itemIndex === -1) {
		return;
	}

	if (action === "increase") {
		cartState[itemIndex].quantity += 1;
	}

	if (action === "decrease") {
		cartState[itemIndex].quantity -= 1;
		if (cartState[itemIndex].quantity <= 0) {
			cartState.splice(itemIndex, 1);
		}
	}

	if (action === "remove") {
		cartState.splice(itemIndex, 1);
	}

	renderCart();
});

restoreCartState();
renderCart();

if (filterButtons.length > 0 && productCards.length > 0 && productGrid) {
	const cards = Array.from(productCards);
	let currentFilter = "all";
	let currentSort = sortControl?.value || "bestsellers";

	const getCardMetric = (card, key) => {
		const value = card.getAttribute(key);
		if (!value) {
			return 0;
		}

		if (key === "data-new") {
			return new Date(value).getTime() || 0;
		}

		return Number.parseFloat(value) || 0;
	};

	const compareBySort = (a, b, sortType) => {
		if (sortType === "price-asc") {
			return getCardMetric(a, "data-price") - getCardMetric(b, "data-price");
		}

		if (sortType === "price-desc") {
			return getCardMetric(b, "data-price") - getCardMetric(a, "data-price");
		}

		if (sortType === "newest") {
			return getCardMetric(b, "data-new") - getCardMetric(a, "data-new");
		}

		return getCardMetric(b, "data-sold") - getCardMetric(a, "data-sold");
	};

	const applyProductView = () => {
		const sorted = [...cards].sort((a, b) => compareBySort(a, b, currentSort));

		sorted.forEach((card) => productGrid.append(card));

		let visibleProducts = 0;
		sorted.forEach((card) => {
			const category = card.getAttribute("data-category") || "";
			const shouldShow = currentFilter === "all" || category === currentFilter;

			card.hidden = !shouldShow;
			if (shouldShow) {
				visibleProducts += 1;
			}
		});

		if (productCount) {
			productCount.textContent = `${visibleProducts} productos`;
		}

		if (noResults) {
			noResults.hidden = visibleProducts > 0;
		}
	};

	filterButtons.forEach((button) => {
		button.addEventListener("click", () => {
			currentFilter = button.getAttribute("data-filter") || "all";

			filterButtons.forEach((btn) => btn.classList.remove("active"));
			button.classList.add("active");
			applyProductView();
		});
	});

	if (sortControl) {
		sortControl.addEventListener("change", () => {
			currentSort = sortControl.value;
			applyProductView();
		});
	}

	applyProductView();
}
 