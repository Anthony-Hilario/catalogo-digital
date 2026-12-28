const STORAGE_KEY = "sabore-cart";

function loadCart() {
    try {
        const savedCart = localStorage.getItem(STORAGE_KEY);

        if (!savedCart) {
            return [];
        }

        const parsedCart = JSON.parse(savedCart);

        return Array.isArray(parsedCart) ? parsedCart : [];

    } catch (error) {
        console.error("Erro ao carregar carrinho:", error);
        return [];
    }
}

export let cart = loadCart();

function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function addToCart(product) {

    const existingItem = cart.find(
        item => item.id === product.id
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCart();
}

export function removeFromCart(productId) {

    cart = cart.filter(
        item => item.id !== productId
    );

    saveCart();
}

export function updateQuantity(productId, amount) {

    const item = cart.find(
        item => item.id === productId
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
}

export function getCartTotal() {

    return cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
}

export function getCartCount() {

    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
}

export function clearCart() {
    cart = [];
    saveCart();
}
