// Мои заказы: карта клиента, заказы по номерам и предложения цены.

async function loadOrders() {
    const list = document.getElementById("orders");
    const message = document.getElementById("message");
    list.textContent = "";
    message.textContent = "";

    const response = await fetch("/api/orders/my");
    const data = await response.json();

    if (!response.ok) {
        list.appendChild(emptyState("🔑", data.detail, "Войти", "/static/login.html"));
        return;
    }
    if (data.length === 0) {
        list.appendChild(emptyState("📦", "У вас пока нет заказов", "Выбрать товары", "/static/products.html"));
        return;
    }

    // Сервер отдаёт по одной строке на товар. Собираем их в заказы по номеру.
    const orders = new Map();
    for (const item of data) {
        if (!orders.has(item.order_id)) orders.set(item.order_id, []);
        orders.get(item.order_id).push(item);
    }

    for (const [orderId, items] of orders) {
        list.appendChild(orderCard(orderId, items));
    }
}

function orderCard(orderId, items) {
    const card = el("div", "order");

    const head = el("div", "order-head");
    head.appendChild(el("b", "", "Заказ №" + orderId));
    head.appendChild(el("span", "muted", niceDate(items[0].date)));
    card.appendChild(head);

    let sum = 0;
    for (const o of items) {
        sum += o.price * o.quantity;
        const line = el("div", "order-item");

        const left = el("div");
        left.appendChild(el("div", "row-title", o.name));
        left.appendChild(el("div", "row-sub", o.quantity + " " + UNITS[o.unit] + " × " + money(o.price)));
        line.appendChild(left);

        const right = el("div", "row-side");
        const status = ORDER_STATUSES[o.status];
        right.appendChild(el("span", "pill " + status.css, status.name));
        if (o.status === "shipping") {
            const btn = el("button", "btn-green btn-small", "Получил");
            btn.onclick = () => confirmReceived(o.item_id);
            right.appendChild(btn);
        }
        line.appendChild(right);
        card.appendChild(line);
    }

    card.appendChild(el("div", "order-total", "Итого: " + money(sum)));
    return card;
}

async function confirmReceived(itemId) {
    const response = await fetch("/api/orders/" + itemId + "/received", {method: "PUT"});
    const data = await response.json();
    toast(response.ok ? "🎉 " + data.message : data.detail, response.ok ? "ok" : "error");
    loadOrders();
}

async function loadMyOffers() {
    const list = document.getElementById("my-offers");
    list.textContent = "";

    const response = await fetch("/api/offers/my");
    const data = await response.json();
    if (!response.ok) return;

    if (data.length === 0) {
        list.appendChild(emptyState("🤝", "Вы ещё не предлагали свою цену. Нажмите «Торг» на витрине."));
        return;
    }

    for (const o of data) {
        const row = el("div", "row");
        row.appendChild(el("div", "row-icon", "🤝"));
        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", o.name));
        main.appendChild(el("div", "row-sub", "Ваша цена " + money(o.offer_price) + " · было " + money(o.old_price)));
        row.appendChild(main);
        const status = OFFER_STATUSES[o.status] || {name: o.status, css: "pill-muted"};
        row.appendChild(el("span", "pill " + status.css, status.name));
        list.appendChild(row);
    }
}

// Карта постоянного клиента.
async function loadCard() {
    const card = document.getElementById("loyal-card");
    const meResponse = await fetch("/api/me");
    const statusResponse = await fetch("/api/orders/status");
    if (!meResponse.ok || !statusResponse.ok) {
        card.style.display = "none";
        return;
    }
    const me = await meResponse.json();
    const s = await statusResponse.json();

    card.textContent = "";
    if (s.loyal) card.classList.add("card-loyal");

    card.appendChild(el("div", "card-brand", "BAZAR ONLINE"));
    card.appendChild(el("div", "card-name", me.username));
    card.appendChild(el("div", "card-status", s.loyal
        ? "💚 Постоянный клиент: скидка 5% на каждый заказ"
        : "Заказов: " + s.orders_count + " из " + s.loyal_goal + " до скидки 5%"));

    const bar = el("div", "card-bar");
    const fill = el("div", "card-fill");
    fill.style.width = "0%";
    bar.appendChild(fill);
    card.appendChild(bar);
    // небольшая анимация заполнения полоски
    setTimeout(() => {
        fill.style.width = Math.min(100, s.orders_count / s.loyal_goal * 100) + "%";
    }, 100);
}

loadCard();
loadOrders();
loadMyOffers();
