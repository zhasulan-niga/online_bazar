const units = {kg: "кг", unit: "шт", packs: "уп"};

async function loadCart() {
    const response = await fetch("/api/cart");
    const data = await response.json();
    const list = document.getElementById("cart");
    const totalP = document.getElementById("total");

    list.innerHTML = "";   // очищаем список перед перерисовкой

    if (!response.ok) {
        totalP.textContent = data.detail;
        return;
    }

    if (data.items.length === 0) {
        totalP.textContent = "Корзина пуста";
        return;
    }

    for (const item of data.items) {
        const li = document.createElement("li");
        li.textContent = item.name + " - " + item.quantity + " " + units[item.unit] + " x " + item.price + " тг ";

        li.appendChild(makeButton("−", () => changeQuantity(item.id, item.quantity - 1)));
        li.appendChild(makeButton("+", () => changeQuantity(item.id, item.quantity + 1)));
        li.appendChild(makeButton("Убрать", () => removeItem(item.id)));

        list.appendChild(li);
    }

    totalP.textContent = "Итого: " + data.total + " тг";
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
        alert(data.detail);
    }

    loadCart();
}

async function removeItem(productId) {
    const response = await fetch("/api/cart/" + productId, {method: "DELETE"});

    if (!response.ok) {
        const data = await response.json();
        alert(data.detail);
    }

    loadCart();
}

async function makeOrder() {    
    const promo = document.getElementById("promo").value;
    const response = await fetch("/api/order", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({promo_code: promo})
    });
    const data = await response.json();

    if (response.ok) {
        alert(data.message);
    } else {
        alert(data.detail);
    }

    loadCart();
    loadPromo();
}

async function loadPromo() {
    const response = await fetch("/api/orders/status");
    if (!response.ok) return;
    const data = await response.json();
    document.getElementById("promo-block").style.display = data.promo_available ? "block" : "none";
}

document.getElementById("order-btn").onclick = makeOrder;
loadCart();
loadPromo();