async function loadOrders() {
    const units = {kg: "кг", unit: "шт", packs: "уп"};
    const statusNames = {new: "Принят", preparing: "Собирается", shipping: "В пути", received: "Получен"};
    const response = await fetch("/api/orders/my")
    const data = await response.json();
    const list = document.getElementById("orders");
    const message = document.getElementById("message");
    list.textContent = "";

    if (!response.ok) {
        message.textContent = data.detail;
        return;
    } else if (data.length === 0) {
        message.textContent = "У вас пока нет заказов"
        return;
    }
    for (const o of data) {
        const li = document.createElement("li");
        li.textContent = "Заказ №" + o.order_id + " от " 
        + o.date.slice(0, 10) + ": " + o.name 
        + " - " + o.quantity + " " 
        + units[o.unit] + " x " + o.price +
         " тг, статус: " + statusNames[o.status];
        if (o.status === "shipping") {
            const btn = document.createElement("button");
            btn.textContent = "Получил";
            btn.onclick = function () {
                confirmReceived(o.item_id);
            };
            li.appendChild(btn);
        }
        list.appendChild(li);
    }
}

async function confirmReceived(itemId) {
    const response = await fetch("/api/orders/" + itemId + "/received",
        {method: "PUT"}
    );
    const data = await response.json();
    alert(response.ok ? data.message : data.detail);
    loadOrders();
}

loadOrders();

async function loadMyOffers() {
    const response = await fetch("/api/offers/my");
    const data = await response.json();

    const list = document.getElementById("my-offers");
    list.textContent = "";
    
    if (!response.ok) {
        list.textContent = data.detail;
        return;
    }
    
    for (const o of data) {
        const li = document.createElement("li");
        li.textContent = o.name + ": " + o.offer_price + " тг вместо " 
        + o.old_price + " тг - " + o.status;
        list.appendChild(li);

    }
}

loadMyOffers();

function addLine(parent, className, text) {
    const div = document.createElement("div");
    div.className = className;
    div.textContent = text;
    parent.appendChild(div);
}

async function loadCard() {
    const meResponse = await fetch("/api/me");
    const statusResponse = await fetch("/api/orders/status");
    if (!meResponse.ok || !statusResponse.ok) return;
    const me = await meResponse.json();
    const s = await statusResponse.json();

    const card = document.getElementById("loyal-card");
    card.textContent = "";
    if (s.loyal) card.classList.add("card-loyal");

    addLine(card, "card-brand", "BAZAR ONLINE");
    addLine(card, "card-name", me.username);
    addLine(card, "card-status", s.loyal
        ? "Постоянный клиент: скидка 5%"
        : "Заказов: " + s.orders_count + " из " + s.loyal_goal + " до скидки 5%");

    const bar = document.createElement("div");
    bar.className = "card-bar";
    const fill = document.createElement("div");
    fill.className = "card-fill";
    fill.style.width = Math.min(100, s.orders_count / s.loyal_goal * 100) + "%";
    bar.appendChild(fill);
    card.appendChild(bar);
}

loadCard();
