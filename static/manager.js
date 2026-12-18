// Панель менеджера: статистика, все заказы, все товары, пользователи.

const ROLE_LABELS = {buyer: "Покупатель", seller: "Продавец", manager: "Менеджер"};
let allProducts = [];

async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        toast("Эта страница только для менеджера", "error");
        setTimeout(() => location.href = "/static/login.html", 1500);
        throw new Error("no access");
    }
    return response.json();
}

async function loadStats() {
    const s = await getJson("/api/manager/stats");
    document.getElementById("stat-orders").textContent = s.orders;
    document.getElementById("stat-revenue").textContent = Math.round(s.revenue).toLocaleString("ru-RU");
    document.getElementById("stat-products").textContent = s.products;
    document.getElementById("stat-buyers").textContent = s.buyers;
    document.getElementById("stat-sellers").textContent = s.sellers;
    document.getElementById("stat-reviews").textContent = s.reviews;
}

// ---------- Обращения в поддержку ----------
let allSupport = [];
let supportFilter = "active";

async function loadSupport() {
    allSupport = await getJson("/api/manager/support");
    renderSupport();
}

function renderSupport() {
    const list = document.getElementById("manager-support");
    list.textContent = "";
    const shown = supportFilter === "all" ? allSupport : allSupport.filter(r => r.status !== "closed");
    if (shown.length === 0) {
        list.appendChild(emptyState("💌", "Новых обращений нет"));
        return;
    }
    for (const r of shown) {
        const card = supportCard(r, true);
        if (r.status !== "closed") {
            const box = el("textarea");
            box.rows = 3;
            box.maxLength = 1000;
            box.placeholder = r.answer ? "Дописать ответ…" : "Ваш ответ…";
            card.appendChild(box);

            const buttons = el("div", "ticket-buttons");
            const send = el("button", "btn btn-small", "Ответить");
            send.onclick = () => answerSupport(r.id, box.value);
            const close = el("button", "btn-ghost btn-small", "Закрыть обращение");
            close.onclick = () => closeSupport(r.id);
            buttons.appendChild(send);
            buttons.appendChild(close);
            card.appendChild(buttons);
        }
        list.appendChild(card);
    }
}

async function answerSupport(id, text) {
    const response = await fetch("/api/manager/support/" + id + "/answer", {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({text: text})
    });
    const data = await readJson(response);
    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("✅ " + data.message);
    loadSupport();
}

async function closeSupport(id) {
    const response = await fetch("/api/manager/support/" + id + "/close", {method: "PUT"});
    const data = await readJson(response);
    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("📁 " + data.message);
    loadSupport();
}

for (const chip of document.querySelectorAll("#support-filter .chip")) {
    chip.onclick = () => {
        document.querySelectorAll("#support-filter .chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        supportFilter = chip.dataset.status;
        renderSupport();
    };
}

// ---------- Заказы ----------
async function loadOrders() {
    const list = document.getElementById("manager-orders");
    const orders = await getJson("/api/manager/orders");
    list.textContent = "";
    if (orders.length === 0) {
        list.appendChild(emptyState("📦", "Заказов пока нет"));
        return;
    }
    for (const o of orders) {
        const row = el("div", "row");
        row.appendChild(el("div", "row-icon row-icon-num", "№" + o.order_id));

        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", o.name + " · " + o.quantity + " " + UNITS[o.unit]));
        main.appendChild(el("div", "row-sub",
            o.buyer + " купил у " + o.seller + " · " + niceDate(o.date) + " · " + money(o.price * o.quantity)));
        row.appendChild(main);

        const side = el("div", "row-side");
        const select = el("select", "status-select");
        for (const [key, info] of Object.entries(ORDER_STATUSES)) {
            const option = el("option", "", info.name);
            option.value = key;
            if (key === o.status) option.selected = true;
            select.appendChild(option);
        }
        select.onchange = () => changeStatus(o.item_id, select.value);
        side.appendChild(select);
        row.appendChild(side);
        list.appendChild(row);
    }
}

async function changeStatus(itemId, status) {
    const response = await fetch("/api/manager/orders/" + itemId + "/status", {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({status: status})
    });
    const data = await response.json();
    toast(response.ok ? "✅ " + data.message : data.detail, response.ok ? "ok" : "error");
}

// ---------- Товары ----------
async function loadProducts() {
    allProducts = await getJson("/api/manager/products");
    renderProducts();
}

function renderProducts() {
    const list = document.getElementById("manager-products");
    const text = document.getElementById("product-search").value.trim().toLowerCase();
    list.textContent = "";

    const found = allProducts.filter(p =>
        p.name.toLowerCase().includes(text) || p.seller.toLowerCase().includes(text));
    if (found.length === 0) {
        list.appendChild(emptyState("🔍", "Ничего не нашлось"));
        return;
    }
    // чтобы страница не была бесконечной, показываем первые 30
    for (const p of found.slice(0, 30)) {
        const row = el("div", "row");
        const icon = el("div", "row-icon", productIcon(p.name, p.category));
        addPhoto(icon, p.name, p.category, 120);
        row.appendChild(icon);

        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", p.name));
        main.appendChild(el("div", "row-sub",
            money(p.price) + " / " + UNITS[p.unit] + " · осталось " + p.quantity + " · продавец " + p.seller));
        row.appendChild(main);

        const side = el("div", "row-side");
        const hide = el("button", "btn-danger btn-small", "Снять с витрины");
        hide.onclick = () => hideProduct(p);
        side.appendChild(hide);
        row.appendChild(side);
        list.appendChild(row);
    }
    if (found.length > 30) {
        list.appendChild(el("p", "muted", "Показаны 30 из " + found.length + ". Уточните поиск."));
    }
}

async function hideProduct(p) {
    const answer = await openDialog("Снять «" + p.name + "» (" + p.seller + ") с витрины?", [], "Снять");
    if (!answer) return;
    const response = await fetch("/api/manager/products/" + p.id, {method: "DELETE"});
    const data = await response.json();
    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("🗑 " + data.message);
    loadProducts();
    loadStats();
}

// ---------- Пользователи ----------
async function loadUsers() {
    const list = document.getElementById("manager-users");
    const users = await getJson("/api/manager/users");
    list.textContent = "";
    for (const u of users) {
        const row = el("div", "row");
        row.appendChild(el("div", "row-icon", u.username[0].toUpperCase()));

        const main = el("div", "row-main");
        main.appendChild(el("div", "row-title", u.username));
        const fullName = ((u.first_name || "") + " " + (u.last_name || "")).trim();
        let info = fullName || "—";
        if (u.role === "buyer") info += " · заказов: " + u.orders;
        if (u.role === "seller") info += " · товаров: " + u.products;
        main.appendChild(el("div", "row-sub", info));
        row.appendChild(main);

        const side = el("div", "row-side");
        const css = u.role === "seller" ? "pill-received" : u.role === "manager" ? "pill-shipping" : "pill-new";
        side.appendChild(el("span", "pill " + css, ROLE_LABELS[u.role] || u.role));
        row.appendChild(side);
        list.appendChild(row);
    }
}

document.getElementById("product-search").oninput = renderProducts;

loadStats().then(() => {
    loadSupport();
    loadOrders();
    loadProducts();
    loadUsers();
}).catch(() => {});
