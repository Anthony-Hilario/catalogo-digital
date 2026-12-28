import { products, categories } from "./products.js";

import {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    getCartTotal,
    getCartCount,
    clearCart
} from "./cart.js";

// ==============================
// ELEMENTOS HTML
// ==============================

const productList = document.getElementById("product-list");
const popularProducts = document.getElementById("popular-products");
const categoryList = document.getElementById("category-list");

const searchInput = document.getElementById("search-input");
const emptyMessage = document.getElementById("empty-message");

const cartSidebar = document.getElementById("cart-sidebar");
const cartOverlay = document.getElementById("cart-overlay");
const cartItems = document.getElementById("cart-items");

const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

// ==============================
// ESTADO DA INTERFACE
// ==============================

let selectedCategory = "Todos";
let searchTerm = "";

// ==============================
// FORMATAÇÃO
// ==============================

function formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(value);
}

// ==============================
// RENDERIZAÇÃO DOS PRODUTOS
// ==============================

function createProductCard(product, popular = false) {

    return `
        <article class="product-card">

            <div class="product-image">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                >

                ${popular ? `
                    <span class="popular-tag">
                        Mais pedido
                    </span>
                ` : ""}

            </div>

            <div class="product-info">

                <h3>${product.name}</h3>

                <p class="product-description">
                    ${product.description}
                </p>

                <div class="product-bottom">

                    <span class="product-price">
                        ${formatCurrency(product.price)}
                    </span>

                    <button
                        class="add-button"
                        data-add="${product.id}"
                        aria-label="Adicionar ${product.name} ao carrinho"
                        ${!product.available ? "disabled" : ""}
                    >
                        +
                    </button>

                </div>

            </div>

        </article>
    `;
}

function renderProducts() {

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            selectedCategory === "Todos" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm);

        return matchesCategory &&
            matchesSearch &&
            product.available;
    });

    productList.innerHTML = filteredProducts
        .map(product => createProductCard(product))
        .join("");

    emptyMessage.classList.toggle(
        "hidden",
        filteredProducts.length > 0
    );
}

// ==============================
// PRODUTOS MAIS PEDIDOS
// ==============================

function renderPopularProducts() {

    const popular = [...products]
        .filter(product => product.available)
        .sort((a, b) => b.orders - a.orders)
        .slice(0, 4);

    popularProducts.innerHTML = popular
        .map(product => createProductCard(product, true))
        .join("");
}

// ==============================
// CATEGORIAS
// ==============================

function renderCategories() {

    categoryList.innerHTML = categories
        .map(category => `
            <button
                class="category-button ${category === selectedCategory ? "active" : ""
            }"
                data-category="${category}"
            >
                ${category}
            </button>
        `)
        .join("");
}

function selectCategory(category) {

    selectedCategory = category;

    renderCategories();
    renderProducts();
}

// ==============================
// CARRINHO
// ==============================

function renderCart() {

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="cart-empty">
                Seu carrinho está vazio.
            </p>
        `;

    } else {

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">

                <div class="cart-item-info">

                    <h3>${item.name}</h3>

                    <p>
                        ${formatCurrency(item.price)}
                    </p>

                    <div class="quantity-controls">

                        <button
                            data-decrease="${item.id}"
                            aria-label="Diminuir quantidade"
                        >
                            -
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            data-increase="${item.id}"
                            aria-label="Aumentar quantidade"
                        >
                            +
                        </button>

                    </div>

                    <button
                        class="remove-button"
                        data-remove="${item.id}"
                    >
                        Remover
                    </button>

                </div>

                <strong>
                    ${formatCurrency(item.price * item.quantity)}
                </strong>

            </div>
        `).join("");

    }

    cartCount.textContent = getCartCount();

    cartTotal.textContent = formatCurrency(
        getCartTotal()
    );
}

// ==============================
// ADICIONAR PRODUTOS
// ==============================

function handleAddProduct(productId) {

    const product = products.find(
        item => item.id === productId
    );

    if (!product || !product.available) return;

    addToCart(product);

    renderCart();
}

// ==============================
// ABRIR E FECHAR CARRINHO
// ==============================

function openCart() {

    cartSidebar.classList.add("active");
    cartOverlay.classList.add("active");
}

function closeCart() {

    cartSidebar.classList.remove("active");
    cartOverlay.classList.remove("active");
}

// ==============================
// EVENTOS DOS PRODUTOS
// ==============================

document.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add]");

    if (addButton) {

        handleAddProduct(Number(addButton.dataset.add));
        return;
    }

    const categoryButton = event.target.closest("[data-category]");

    if (categoryButton) {

        selectCategory(categoryButton.dataset.category);
        return;
    }

});

// ==============================
// EVENTOS DO CARRINHO
// ==============================

cartItems.addEventListener("click", event => {

    const increaseButton = event.target.closest("[data-increase]");
    const decreaseButton = event.target.closest("[data-decrease]");
    const removeButton = event.target.closest("[data-remove]");

    if (increaseButton) {

        updateQuantity(
            Number(increaseButton.dataset.increase),
            1
        );

    } else if (decreaseButton) {

        updateQuantity(
            Number(decreaseButton.dataset.decrease),
            -1
        );

    } else if (removeButton) {

        removeFromCart(
            Number(removeButton.dataset.remove)
        );

    } else {
        return;
    }

    renderCart();
});

// ==============================
// PESQUISA
// ==============================

searchInput.addEventListener("input", event => {

    searchTerm = event.target.value
        .trim()
        .toLowerCase();

    renderProducts();
});

// ==============================
// CONTROLES DA INTERFACE
// ==============================

document.getElementById("open-cart")
    .addEventListener("click", openCart);

document.getElementById("close-cart")
    .addEventListener("click", closeCart);

cartOverlay.addEventListener("click", closeCart);

// ==============================
// FINALIZAÇÃO DO PEDIDO
// ==============================

document.getElementById("checkout-button")
    .addEventListener("click", () => {

        if (cart.length === 0) {
            alert("Adicione produtos ao carrinho primeiro.");
            return;
        }

        alert(
            "Pedido demonstrativo realizado!\n" +
            "Total: " + formatCurrency(getCartTotal())
        );

        clearCart();
        renderCart();
        closeCart();

    });

// ==============================
// INICIALIZAÇÃO
// ==============================

function initializeApp() {

    renderCategories();
    renderProducts();
    renderPopularProducts();
    renderCart();

}

initializeApp();
