// Кабинет продавца: статистика, заказы, предложения цены, товары.

// Подпись кнопки для перехода к следующему статусу.
const NEXT_ACTION = {new: "Начать сборку", preparing: "Отправить покупателю"};

async function loadMyProducts() {
    const list = document.getElementById("my-products");
    const message = document.getElementById("message");
    list.textContent = "";
    message.textContent = "";

    const response = await fetch("/api/seller/products");
    const data = await response.json();

    if (!response.ok) {
        toast(data.detail, "error");
        setTimeout(() => { location.href = "/static/login.html"; }, 1200);
        return;
    }

    document.getElementById("stat-products").textContent = data.length;
    if (data.length === 0) {
        list.appendChild(emptyState("🧺", "У вас пока нет товаров. Добавьте первый ниже."));
        return;
    }

    for (const p of data) {
        const row = el("div", "row");
        const icon = el("div", "row-icon", productIcon(p.name, p.category));
        addPhoto(icon, p.name, p.category, 120);
        row.appendChild(icon);

        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", p.name));
        const sub = el("div", "row-sub", money(p.price) + " / " + UNITS[p.unit] + " · осталось ");
        const stock = el("span", p.quantity < 10 ? "stock-low" : "", p.quantity + " " + UNITS[p.unit]);
        sub.appendChild(stock);
        main.appendChild(sub);
        row.appendChild(main);

        const side = el("div", "row-side");
        const editBtn = el("button", "btn-ghost btn-small", "Изменить");
        editBtn.onclick = () => editProduct(p);
        const deleteBtn = el("button", "btn-danger btn-small", "Удалить");
        deleteBtn.onclick = () => deleteProduct(p);
        side.appendChild(editBtn);
        side.appendChild(deleteBtn);
        row.appendChild(side);

        list.appendChild(row);
    }
}

async function addProduct() {
    const fields = ["name", "price", "quantity", "category", "unit"];
    const value = (id) => document.getElementById(id).value;

    const response = await fetch("/api/seller/add", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            name: value("name"),
            price: Number(value("price")),
            quantity: Number(value("quantity")),
            category: value("category"),
            unit: value("unit"),
        })
    });
    const data = await response.json();

    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("✅ " + data.message);
    for (const id of ["name", "price", "quantity"]) document.getElementById(id).value = "";
    loadMyProducts();
}

async function deleteProduct(p) {
    const answer = await openDialog("Удалить «" + p.name + "»?", [], "Удалить");
    if (answer === null) return;

    const response = await fetch("/api/seller/products/" + p.id, {method: "DELETE"});
    const data = await response.json();
    toast(response.ok ? data.message : data.detail, response.ok ? "ok" : "error");
    loadMyProducts();
}

async function editProduct(p) {
    const answer = await openDialog("Изменить «" + p.name + "»", [
        {name: "price", label: "Цена за " + UNITS[p.unit], type: "number", value: p.price},
        {name: "quantity", label: "Количество, " + UNITS[p.unit], type: "number", value: p.quantity},
    ], "Сохранить");
    if (answer === null) return;

    const response = await fetch("/api/seller/products/" + p.id, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({price: Number(answer.price), quantity: Number(answer.quantity)})
    });
    const data = await response.json();
    toast(response.ok ? data.message : data.detail, response.ok ? "ok" : "error");
    loadMyProducts();
}

async function loadSellerOrders() {
    const list = document.getElementById("seller-orders");
    list.textContent = "";

    const response = await fetch("/api/seller/orders");
    const data = await response.json();
    if (!response.ok) return;

    const waiting = data.filter((o) => o.status === "new" || o.status === "preparing");
    document.getElementById("stat-orders").textContent = waiting.length;

    if (data.length === 0) {
        list.appendChild(emptyState("📦", "Пока никто ничего не заказал"));
        return;
    }

    for (const o of data) {
        const row = el("div", "row");
        row.appendChild(el("div", "row-icon row-icon-num", "№" + o.order_id));

        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", o.name + " · " + o.quantity + " " + UNITS[o.unit]));
        main.appendChild(el("div", "row-sub",
            "Покупатель " + o.buyer + " · " + niceDate(o.date) + " · " + money(o.price * o.quantity)));
        row.appendChild(main);

        const side = el("div", "row-side");
        const status = ORDER_STATUSES[o.status];
        side.appendChild(el("span", "pill " + status.css, status.name));
        if (NEXT_ACTION[o.status]) {
            const nextBtn = el("button", "btn-small", NEXT_ACTION[o.status] + " →");
            nextBtn.onclick = () => advanceStatus(o.item_id);
            side.appendChild(nextBtn);
        }
        row.appendChild(side);
        list.appendChild(row);
    }
}

async function advanceStatus(itemId) {
    const response = await fetch("/api/seller/orders/" + itemId + "/next", {method: "PUT"});
    const data = await response.json();
    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("Статус: " + ORDER_STATUSES[data.status].name);
    loadSellerOrders();
}

async function loadOffers() {
    const list = document.getElementById("offers");
    list.textContent = "";

    const response = await fetch("/api/seller/offers");
    const data = await response.json();
    if (!response.ok) return;

    const pending = data.filter((o) => o.status === "pending");
    document.getElementById("stat-offers").textContent = pending.length;

    if (data.length === 0) {
        list.appendChild(emptyState("🤝", "Предложений цены пока нет"));
        return;
    }

    for (const o of data) {
        const row = el("div", "row");
        row.appendChild(el("div", "row-icon", o.buyer[0].toUpperCase()));

        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", o.buyer + " хочет " + o.name));
        main.appendChild(el("div", "row-sub",
            "Предлагает " + money(o.offer_price) + " вместо " + money(o.old_price)));
        row.appendChild(main);

        const side = el("div", "row-side");
        if (o.status === "pending") {
            const yes = el("button", "btn-green btn-small", "Принять");
            yes.onclick = () => answerOffer(o.id, "accepted");
            const no = el("button", "btn-danger btn-small", "Отклонить");
            no.onclick = () => answerOffer(o.id, "rejected");
            side.appendChild(yes);
            side.appendChild(no);
        } else {
            const status = OFFER_STATUSES[o.status] || {name: o.status, css: "pill-muted"};
            side.appendChild(el("span", "pill " + status.css, status.name));
        }
        row.appendChild(side);
        list.appendChild(row);
    }
}

async function answerOffer(id, status) {
    const response = await fetch("/api/seller/offers/" + id, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({status: status})
    });
    const data = await response.json();
    toast(response.ok ? data.message : data.detail, response.ok ? "ok" : "error");
    loadOffers();
}

document.getElementById("add-btn").onclick = addProduct;
loadMyProducts();
loadSellerOrders();
loadOffers();
