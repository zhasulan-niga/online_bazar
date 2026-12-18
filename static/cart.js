// Корзина: товары, количество, промокод и оформление заказа.

async function loadCart() {
    const list = document.getElementById("cart");
    const summary = document.getElementById("summary");
    list.textContent = "";

    const response = await fetch("/api/cart");
    const data = await response.json();

    if (!response.ok) {
        summary.style.display = "none";
        list.appendChild(emptyState("🔑", data.detail, "Войти", "/static/login.html"));
        return;
    }

    if (data.items.length === 0) {
        summary.style.display = "none";
        list.appendChild(emptyState("🛒", "В корзине пока пусто", "Перейти к товарам", "/static/products.html"));
        return;
    }

    summary.style.display = "block";
    for (const item of data.items) {
        list.appendChild(cartRow(item));
    }

    document.getElementById("count").textContent = data.items.length;
    const total = document.getElementById("total");
    total.textContent = "";
    total.appendChild(el("span", "", "Итого"));
    total.appendChild(el("span", "", money(data.total)));
}

function cartRow(item) {
    const row = el("div", "row");
    const icon = el("div", "row-icon", productIcon(item.name));
    addPhoto(icon, item.name, null, 120);
    row.appendChild(icon);

    const main = el("div", "row-main");
    main.appendChild(el("div", "row-title", item.name));
    main.appendChild(el("div", "row-sub", money(item.price) + " / " + UNITS[item.unit]));
    row.appendChild(main);

    const side = el("div", "row-side");
    const stepper = el("div", "stepper");
    stepper.appendChild(makeButton("−", () => changeQuantity(item.id, item.quantity - 1)));
    stepper.appendChild(el("span", "", item.quantity));
    stepper.appendChild(makeButton("+", () => changeQuantity(item.id, item.quantity + 1)));
    side.appendChild(stepper);
    side.appendChild(el("div", "row-price", money(item.price * item.quantity)));

    const remove = makeButton("✕", () => removeItem(item.id));
    remove.className = "icon-btn";
    remove.title = "Убрать";
    side.appendChild(remove);

    row.appendChild(side);
    return row;
}

function makeButton(text, onClick) {
    const button = document.createElement("button");
    button.textContent = text;
    button.onclick = onClick;
    return button;
}

async function changeQuantity(productId, quantity) {
    const response = await fetch("/api/cart/" + productId, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({quantity: quantity}),
    });
    if (!response.ok) {
        const data = await response.json();
        toast(data.detail, "error");
    }
    loadCart();
    updateCartBadge();
}

async function removeItem(productId) {
    const response = await fetch("/api/cart/" + productId, {method: "DELETE"});
    if (!response.ok) {
        const data = await response.json();
        toast(data.detail, "error");
    }
    loadCart();
    updateCartBadge();
}

async function makeOrder() {
    const button = document.getElementById("order-btn");
    const promo = document.getElementById("promo").value;
    button.disabled = true;

    const response = await fetch("/api/order", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({promo_code: promo})
    });
    const data = await response.json();
    button.disabled = false;

    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("✅ " + data.message);
    document.getElementById("promo").value = "";
    updateCartBadge();
    setTimeout(() => { location.href = "/static/orders.html"; }, 1800);
}

// Промокод для первого заказа и отметка постоянного клиента.
async function loadPromo() {
    const response = await fetch("/api/orders/status");
    if (!response.ok) return;
    const data = await response.json();
    document.getElementById("promo-block").style.display = data.promo_available ? "block" : "none";
    document.getElementById("loyal-note").style.display = data.loyal ? "block" : "none";
}

document.getElementById("order-btn").onclick = makeOrder;
loadCart();
loadPromo();
