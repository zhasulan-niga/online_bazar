// Витрина: все товары, поиск и фильтр по категориям.

let allProducts = [];          // всё, что пришло с сервера
let currentCategory = "all";   // выбранная категория ("fav" — избранное)
let sameName = {};
let viewOnly = false;          // true для продавца и менеджера             // название товара -> все предложения разных продавцов
const params = new URLSearchParams(location.search);
const sellerFilter = params.get("seller");   // products.html?seller=aidar — лавка одного продавца

// ---------- Избранное: хранится в браузере ----------
const FAV_KEY = "bazar-favorites";
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem(FAV_KEY)) || []); } catch (e) {}

function toggleFavorite(id, button) {
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favorites])); } catch (e) {}
    button.classList.toggle("on", favorites.has(id));
    button.textContent = favorites.has(id) ? "❤️" : "🤍";
    if (currentCategory === "fav") renderProducts();
    renderChips();
}

async function loadProducts() {
    const list = document.getElementById("list");
    list.textContent = "";
    for (let i = 0; i < 8; i++) list.appendChild(el("div", "skeleton"));   // заглушки, пока грузится

    // продавец и менеджер смотрят витрину, но не покупают
    const meResponse = await fetch("/api/me");
    const me = meResponse.ok ? await meResponse.json() : null;
    // продавец витрину не видит — сразу в его кабинет
    if (me && me.role === "seller") {
        location.replace("/static/seller.html");
        return;
    }
    viewOnly = me !== null && me.role !== "buyer";
    if (viewOnly) showViewOnlyNote(me.role);

    const response = await fetch("/api/products");
    allProducts = await response.json();
    // Перемешиваем витрину, чтобы одинаковые товары разных продавцов не стояли рядом.
    // Порядок всегда один и тот же (зависит от id), поэтому страница не «прыгает» при обновлении.
    allProducts.sort((a, b) => mixKey(a.id) - mixKey(b.id));

    // группируем одинаковые товары, чтобы сравнивать цены
    sameName = {};
    for (const p of allProducts) {
        const key = p.name.trim().toLowerCase();
        (sameName[key] = sameName[key] || []).push(p);
    }
    for (const key in sameName) sameName[key].sort((a, b) => a.price - b.price);

    // категория из адреса: products.html?cat=fruits
    const fromUrl = params.get("cat");
    if (fromUrl && (CATEGORIES[fromUrl] || fromUrl === "fav")) currentCategory = fromUrl;

    if (sellerFilter) showSellerHead();

    renderChips();
    renderProducts();
}

function renderChips() {
    const chips = document.getElementById("chips");
    chips.textContent = "";
    const options = [["all", "Все", "🧺"], ["fav", "Избранное" + (favorites.size ? " · " + favorites.size : ""), "❤️"]];
    for (const key in CATEGORIES) {
        options.push([key, CATEGORIES[key].name, CATEGORIES[key].icon]);
    }
    for (const [key, name, icon] of options) {
        const chip = el("button", "chip" + (key === currentCategory ? " active" : ""), icon + " " + name);
        chip.onclick = () => {
            currentCategory = key;
            renderChips();
            renderProducts();
        };
        chips.appendChild(chip);
    }
}

function mixKey(id) {
    return (id * 7919) % 1009;
}

function renderProducts() {
    const list = document.getElementById("list");
    const query = document.getElementById("search").value.trim().toLowerCase();
    list.textContent = "";

    const shown = allProducts.filter((p) =>
        (currentCategory === "all" || p.category === currentCategory ||
            (currentCategory === "fav" && favorites.has(p.id))) &&
        (!sellerFilter || p.username === sellerFilter) &&
        (p.name.toLowerCase().includes(query) || p.username.toLowerCase().includes(query))
    );

    const sort = document.getElementById("sort").value;
    if (sort === "cheap") shown.sort((a, b) => a.price - b.price);
    if (sort === "expensive") shown.sort((a, b) => b.price - a.price);
    if (sort === "name") shown.sort((a, b) => a.name.localeCompare(b.name, "ru"));

    if (shown.length === 0) {
        list.appendChild(currentCategory === "fav"
            ? emptyState("🤍", "В избранном пока пусто. Нажмите на сердечко у товара.")
            : emptyState("🔍", "Ничего не нашлось. Попробуйте другой запрос или категорию."));
        return;
    }

    for (const p of shown) {
        list.appendChild(productCard(p));
    }
}

function productCard(p) {
    const category = CATEGORIES[p.category];
    const card = el("div", "product");

    const image = el("div", "product-image bg-" + (category ? p.category : "default"), productIcon(p.name, p.category));
    addPhoto(image, p.name, p.category, 500);
    if (p.cheapest) image.appendChild(el("span", "pill pill-hot", "🔥 Дешевле всех"));
    const fav = el("button", "fav-btn" + (favorites.has(p.id) ? " on" : ""), favorites.has(p.id) ? "❤️" : "🤍");
    fav.title = "В избранное";
    fav.onclick = () => toggleFavorite(p.id, fav);
    image.appendChild(fav);
    card.appendChild(image);

    const body = el("div", "product-body");
    body.appendChild(el("div", "product-name", p.name));
    const seller = el("a", "product-seller", "Продавец: " + p.username);
    seller.href = "/static/products.html?seller=" + encodeURIComponent(p.username);
    seller.title = "Все товары этого продавца";
    body.appendChild(seller);

    const price = el("div", "product-price", money(p.price) + " ");
    price.appendChild(el("small", "", "/ " + UNITS[p.unit]));
    body.appendChild(price);

    // тот же товар у других продавцов — можно сравнить цены
    const others = sameName[p.name.trim().toLowerCase()] || [];
    if (others.length > 1) {
        const compare = el("button", "compare-link",
            "⚖️ У " + others.length + " продавцов · от " + money(others[0].price));
        compare.onclick = () => showCompare(p);
        body.appendChild(compare);
    }

    if (viewOnly) {
        card.appendChild(body);
        return card;
    }

    const actions = el("div", "product-actions");
    const add = el("button", "", "В корзину");
    add.onclick = () => addToCart(p.id);
    const offer = el("button", "btn-ghost", "Торг");
    offer.title = "Предложить свою цену";
    offer.onclick = () => makeOffer(p);
    actions.appendChild(add);
    actions.appendChild(offer);
    body.appendChild(actions);

    card.appendChild(body);
    return card;
}

function showViewOnlyNote(role) {
    const note = el("div", "view-only-note");
    note.appendChild(el("b", "", "👀 Режим просмотра для менеджера"));
    note.appendChild(el("span", "", "Товары можно снять с витрины в панели менеджера."));
    document.querySelector(".toolbar").before(note);
}

// Окно сравнения цен одного товара у разных продавцов
function showCompare(p) {
    const offers = sameName[p.name.trim().toLowerCase()];
    const overlay = el("div", "overlay");
    const dialog = el("div", "dialog compare-dialog");
    dialog.appendChild(el("h3", "", "⚖️ " + p.name));
    dialog.appendChild(el("p", "muted", "Цены у разных продавцов, от дешёвых к дорогим"));

    const best = offers[0].price;
    for (const o of offers) {
        const row = el("div", "compare-row" + (o.id === p.id ? " current" : ""));
        const who = el("div", "compare-who");
        const link = el("a", "", o.username);
        link.href = "/static/products.html?seller=" + encodeURIComponent(o.username);
        who.appendChild(link);
        if (o.price === best) who.appendChild(el("span", "pill pill-hot", "лучшая цена"));
        else who.appendChild(el("span", "muted", "+" + Math.round((o.price / best - 1) * 100) + "%"));
        row.appendChild(who);
        row.appendChild(el("b", "", money(o.price) + " / " + UNITS[o.unit]));
        if (!viewOnly) {
            const add = el("button", "btn-small", "В корзину");
            add.onclick = () => addToCart(o.id);
            row.appendChild(add);
        }
        dialog.appendChild(row);
    }

    const buttons = el("div", "dialog-buttons");
    const close = el("button", "btn-ghost", "Закрыть");
    close.onclick = () => overlay.remove();
    buttons.appendChild(close);
    dialog.appendChild(buttons);
    overlay.appendChild(dialog);
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);
}

// Шапка страницы в режиме «лавка продавца»
function showSellerHead() {
    const mine = allProducts.filter(p => p.username === sellerFilter);
    const cats = new Set(mine.map(p => p.category));
    const head = document.querySelector(".page-head > div");
    head.textContent = "";
    head.appendChild(el("a", "back-link", "← Все товары")).href = "/static/products.html";
    head.appendChild(el("h1", "", "🏪 Лавка " + sellerFilter));
    head.appendChild(el("p", "muted",
        "Товаров: " + mine.length + " · категорий: " + cats.size +
        (mine.filter(p => p.cheapest).length ? " · дешевле всех: " + mine.filter(p => p.cheapest).length : "")));
    document.title = "Лавка " + sellerFilter + " · Online Bazar";
}

async function addToCart(productId) {
    const response = await fetch("/api/cart/add", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({product_id: productId})
    });
    const data = await response.json();

    if (response.ok) {
        toast("🛒 " + data.message);
        updateCartBadge();
    } else if (response.status === 401) {
        toast("Войдите как покупатель, чтобы добавлять в корзину", "error");
    } else {
        toast(data.detail, "error");
    }
}

async function makeOffer(p) {
    const answer = await openDialog(
        "Предложить цену: " + p.name,
        [{name: "price", label: "Ваша цена за " + UNITS[p.unit] + " (сейчас " + money(p.price) + ")",
          type: "number", value: Math.round(p.price * 0.9)}],
        "Отправить продавцу"
    );
    if (answer === null) return;

    const response = await fetch("/api/offers", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({product_id: p.id, price: Number(answer.price)})
    });
    const data = await response.json();
    if (response.ok) {
        toast("🤝 " + data.message);
    } else if (response.status === 401) {
        toast("Войдите как покупатель, чтобы торговаться", "error");
    } else {
        toast(data.detail, "error");
    }
}

document.getElementById("search").oninput = renderProducts;
document.getElementById("sort").onchange = renderProducts;
loadProducts();
