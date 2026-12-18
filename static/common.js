// ============================================================
// common.js — общие функции для всех страниц.
// Подключается ПЕРВЫМ скриптом на каждой странице.
// ============================================================

// ---------- Справочники ----------
const UNITS = {kg: "кг", units: "шт", unit: "шт", packs: "уп"};

const CATEGORIES = {
    vegetables: {name: "Овощи", icon: "🥕"},
    fruits: {name: "Фрукты", icon: "🍎"},
    greens: {name: "Зелень", icon: "🌿"},
    berries: {name: "Ягоды", icon: "🍓"},
    exotics: {name: "Экзотика", icon: "🥭"},
    spices: {name: "Специи", icon: "🧂"},
    meat: {name: "Мясо", icon: "🥩"},
    dairy: {name: "Молочное", icon: "🥛"},
    bakery: {name: "Выпечка", icon: "🍞"},
    sweets: {name: "Сладости", icon: "🍯"},
    drinks: {name: "Напитки", icon: "🥤"},
    frozen: {name: "Полуфабрикаты", icon: "🥟"},
};

const ORDER_STATUSES = {
    new: {name: "Принят", css: "pill-new"},
    preparing: {name: "Собирается", css: "pill-preparing"},
    shipping: {name: "В пути", css: "pill-shipping"},
    received: {name: "Получен", css: "pill-received"},
};

const OFFER_STATUSES = {
    pending: {name: "Ждёт ответа", css: "pill-new"},
    accepted: {name: "Принято", css: "pill-received"},
    rejected: {name: "Отклонено", css: "pill-rejected"},
    used: {name: "Использовано", css: "pill-muted"},
};

// Картинка-эмодзи по названию товара (если не нашли — по категории).
const PRODUCT_ICONS = [
    ["яйц", "🥚"], ["пирог", "🥧"], ["торт", "🎂"], ["пельмен", "🥟"], ["манты", "🥟"], ["чебурек", "🥟"],
    ["багет", "🥖"], ["сливк", "🥛"], ["айран", "🥛"], ["йогурт", "🥛"], ["конфет", "🍬"], ["грецк", "🌰"],
    ["миндал", "🌰"], ["соль", "🧂"], ["куриц", "🍗"], ["курин", "🍗"],
    ["чёрный перец", "🧂"], ["черный перец", "🧂"], ["перец молот", "🧂"], ["паприк", "🌶️"],
    ["мёд", "🍯"], ["мед ", "🍯"], ["сыр", "🧀"], ["молок", "🥛"], ["кефир", "🥛"], ["кумыс", "🥛"], ["шубат", "🥛"],
    ["масло", "🧈"], ["яйц", "🥚"], ["круассан", "🥐"], ["батон", "🥖"], ["хлеб", "🍞"], ["лепёшк", "🫓"],
    ["лаваш", "🫓"], ["баурсак", "🍩"], ["самс", "🥟"], ["пирож", "🥟"], ["булоч", "🍞"],
    ["шоколад", "🍫"], ["халв", "🍬"], ["пахлав", "🍯"], ["чак-чак", "🍯"], ["пряник", "🍪"],
    ["зефир", "🍬"], ["варень", "🍯"], ["изюм", "🍇"], ["курага", "🍑"],
    ["куриц", "🍗"], ["индейк", "🍗"], ["утк", "🍗"], ["говядин", "🥩"], ["баранин", "🥩"],
    ["конин", "🥩"], ["фарш", "🥩"], ["казы", "🥩"], ["печень", "🥩"], ["рёбр", "🍖"], ["ребр", "🍖"],
    ["яблок", "🍎"], ["груш", "🍐"], ["банан", "🍌"], ["апельсин", "🍊"], ["мандарин", "🍊"],
    ["лимон", "🍋"], ["виноград", "🍇"], ["арбуз", "🍉"], ["дын", "🍈"], ["персик", "🍑"],
    ["абрикос", "🍑"], ["вишн", "🍒"], ["черешн", "🍒"], ["клубник", "🍓"], ["малин", "🍓"],
    ["черник", "🫐"], ["голубик", "🫐"], ["манго", "🥭"], ["ананас", "🍍"], ["киви", "🥝"],
    ["кокос", "🥥"], ["авокадо", "🥑"], ["морков", "🥕"], ["картоф", "🥔"], ["картошк", "🥔"],
    ["перец остр", "🌶️"], ["лук зел", "🌿"], ["тыкв", "🎃"], ["лайм", "🍋"], ["помидор", "🍅"], ["томат", "🍅"], ["огур", "🥒"], ["лук", "🧅"], ["чеснок", "🧄"],
    ["перец", "🫑"], ["баклажан", "🍆"], ["капуст", "🥬"], ["брокколи", "🥦"], ["кукуруз", "🌽"],
    ["салат", "🥬"], ["кинз", "🌿"], ["укроп", "🌿"], ["петруш", "🌿"], ["зелен", "🌿"], ["базилик", "🌿"], ["мят", "🌿"], ["гриб", "🍄"], ["горох", "🫛"], ["фасол", "🫘"],
];

function productIcon(name, category) {
    const lower = (name || "").toLowerCase();
    for (const [word, icon] of PRODUCT_ICONS) {
        if (lower.includes(word)) return icon;
    }
    return CATEGORIES[category] ? CATEGORIES[category].icon : "🧺";
}

// ---------- Маленькие помощники ----------

// Создать элемент с классом и текстом за одну строку.
function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

// 1500 -> "1 500 тг"
function money(value) {
    return Number(value).toLocaleString("ru-RU") + " тг";
}

// "2026-12-15T10:00:00" -> "15 декабря"
function niceDate(value) {
    const date = new Date(String(value).slice(0, 10));
    return date.toLocaleDateString("ru-RU", {day: "numeric", month: "long"});
}

// Пустое состояние: большая иконка + текст (+ ссылка).
function emptyState(icon, text, linkText, linkHref) {
    const box = el("div", "empty");
    box.appendChild(el("div", "empty-icon", icon));
    box.appendChild(el("p", "", text));
    if (linkText) {
        const a = el("a", "btn", linkText);
        a.href = linkHref;
        box.appendChild(a);
    }
    return box;
}

// Прочитать ответ сервера. Если сервер упал и прислал не JSON — вернём понятную ошибку.
async function readJson(response) {
    try {
        return await response.json();
    } catch (e) {
        return {detail: "Ошибка сервера (код " + response.status + "). Посмотрите терминал."};
    }
}

// ---------- Всплывающие уведомления (вместо alert) ----------
function toast(message, type = "ok") {
    let box = document.getElementById("toasts");
    if (!box) {
        box = el("div", "toasts");
        box.id = "toasts";
        document.body.appendChild(box);
    }
    const item = el("div", "toast toast-" + type, message);
    box.appendChild(item);
    setTimeout(() => item.classList.add("toast-hide"), 3000);
    setTimeout(() => item.remove(), 3400);
}

// ---------- Окно-диалог (вместо prompt / confirm) ----------
// fields: [{name, label, value, type}] -> вернёт {name: value} или null, если нажали «Отмена».
function openDialog(title, fields, submitText = "Готово") {
    return new Promise((resolve) => {
        const overlay = el("div", "overlay");
        const dialog = el("div", "dialog");
        dialog.appendChild(el("h3", "", title));

        const inputs = {};
        for (const f of fields) {
            dialog.appendChild(el("label", "field-label", f.label));
            const input = el("input");
            input.type = f.type || "text";
            input.value = f.value ?? "";
            inputs[f.name] = input;
            dialog.appendChild(input);
        }

        const buttons = el("div", "dialog-buttons");
        const cancel = el("button", "btn-ghost", "Отмена");
        const ok = el("button", "", submitText);
        buttons.appendChild(cancel);
        buttons.appendChild(ok);
        dialog.appendChild(buttons);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        const first = Object.values(inputs)[0];
        if (first) first.focus();

        function close(result) {
            overlay.remove();
            resolve(result);
        }

        cancel.onclick = () => close(null);
        overlay.onclick = (e) => { if (e.target === overlay) close(null); };
        ok.onclick = () => {
            const result = {};
            for (const name in inputs) result[name] = inputs[name].value;
            close(result);
        };
        dialog.onkeydown = (e) => { if (e.key === "Enter") ok.click(); };
    });
}

// ---------- Светлый / тёмный режим ----------
function themeButton() {
    const button = el("button", "theme-btn");
    const paint = () => {
        const light = document.documentElement.dataset.theme === "light";
        button.textContent = light ? "🌙" : "☀️";
        button.title = light ? "Тёмный режим" : "Светлый режим";
    };
    button.onclick = () => {
        const light = document.documentElement.dataset.theme !== "light";
        if (light) document.documentElement.dataset.theme = "light";
        else delete document.documentElement.dataset.theme;
        try { localStorage.setItem("bazar-theme", light ? "light" : "dark"); } catch (e) {}
        paint();
    };
    paint();
    return button;
}

// ---------- Выход ----------
async function logout() {
    await fetch("/api/logout", {method: "POST"});
    location.href = "/static/login.html";
}

// ---------- Шапка: меню зависит от роли ----------
const NAV = {
    guest: [
        ["🏠", "Главная", "/"],
        ["🍎", "Товары", "/static/products.html"],
        ["💬", "Отзывы", "/static/reviews.html"],
        ["ℹ️", "О нас", "/static/about.html"],
    ],
    buyer: [
        ["🏠", "Главная", "/"],
        ["🍎", "Товары", "/static/products.html"],
        ["🛒", "Корзина", "/static/cart.html"],
        ["📦", "Заказы", "/static/orders.html"],
        ["💬", "Отзывы", "/static/reviews.html"],
        ["🆘", "Поддержка", "/static/support.html"],
    ],
    manager: [
        ["🏠", "Главная", "/"],
        ["🛠", "Панель", "/static/manager.html"],
        ["🍎", "Товары", "/static/products.html"],
        ["💬", "Отзывы", "/static/reviews.html"],
    ],
    seller: [
        ["🏠", "Главная", "/"],
        ["🧺", "Кабинет", "/static/seller.html"],
        ["💬", "Отзывы", "/static/reviews.html"],
        ["🆘", "Поддержка", "/static/support.html"],
        ["ℹ️", "О нас", "/static/about.html"],
    ],
};

let currentUser = null;   // {username, role} или null для гостя

async function initHeader() {
    const response = await fetch("/api/me");
    currentUser = response.ok ? await response.json() : null;
    const role = currentUser ? currentUser.role : "guest";

    // меню
    const nav = document.querySelector(".nav");
    if (nav) {
        const active = nav.dataset.active;
        for (const [icon, label, href] of NAV[role]) {
            const a = el("a");
            a.href = href;
            if (label === active) a.className = "active";
            a.appendChild(el("span", "nav-icon", icon));
            a.appendChild(el("span", "nav-label", label));
            if (label === "Корзина") {
                const badge = el("span", "badge");
                badge.id = "cart-badge";
                a.appendChild(badge);
            }
            nav.appendChild(a);
        }
    }

    // справа: пользователь + «Выйти» или кнопка «Войти»
    const right = document.querySelector(".topbar-right");
    if (!right) {
        // на страницах входа/регистрации нет .topbar-right, кнопку темы ставим в шапку
        const top = document.querySelector(".topbar");
        if (top) top.appendChild(themeButton());
    }
    if (right) {
        right.appendChild(themeButton());
        if (currentUser) {
            const chip = el("span", "user-chip");
            chip.appendChild(el("span", "avatar", currentUser.username[0].toUpperCase()));
            chip.appendChild(el("span", "user-name", currentUser.username));
            right.appendChild(chip);
            const out = el("button", "btn-ghost btn-small", "Выйти");
            out.onclick = logout;
            right.appendChild(out);
        } else {
            const enter = el("a", "btn btn-small", "Войти");
            enter.href = "/static/login.html";
            right.appendChild(enter);
        }
    }

    if (role === "buyer") updateCartBadge();
}

// Число товаров в корзине на значке меню.
async function updateCartBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;
    const response = await fetch("/api/cart");
    if (!response.ok) return;
    const data = await response.json();
    const count = data.items.length;
    // если число изменилось — значок подпрыгивает
    if (badge.textContent !== "" && badge.textContent !== String(count)) {
        badge.classList.remove("pop");
        void badge.offsetWidth;          // перезапуск анимации
        badge.classList.add("pop");
    }
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-flex" : "none";
}

initHeader();

// ============================================================
// Настоящие фото товаров.
// Берём главную фотографию статьи из Википедии (бесплатно, без ключа).
// Если фото не загрузилось — остаётся эмодзи.
// ============================================================

// [часть названия товара, статья в английской Википедии]. Сначала более точные слова.
const PHOTO_TITLES = [
    ["яйц", "Egg as food"],
    // напитки (стоят первыми: «сок гранатовый» не должен найти фрукт «гранат»)
    ["чай зел", "Green tea"], ["чабрец", "Thyme"], ["чай", "Black tea"],
    ["кофе в зёрн", "Coffee bean"], ["кофе", "Coffee"], ["какао", "Hot chocolate"],
    ["сбитень", "Sbiten"], ["кисел", "Kissel"], ["сок яблоч", "Apple juice"],
    ["сок гранат", "Pomegranate juice"], ["сок апельсин", "Orange juice"], ["морс", "Mors (drink)"],
    ["компот", "Kompot"], ["квас", "Kvass"], ["лимонад", "Lemonade"],
    ["минерал", "Mineral water"], ["вода", "Drinking water"],
    // специи
    ["чили", "Chili pepper"], ["душист", "Allspice"], ["имбир", "Ginger"], ["мускат", "Nutmeg"],
    ["барбарис", "Berberis vulgaris"], ["ванил", "Vanilla"], ["соль гимал", "Himalayan salt"], ["горчиц", "Mustard seed"],
    ["чёрный перец", "Black pepper"], ["черный перец", "Black pepper"], ["перец молот", "Black pepper"],
    ["паприк", "Paprika"], ["куркум", "Turmeric"], ["зир", "Cumin"], ["кориандр", "Coriander"],
    ["кориц", "Cinnamon"], ["шафран", "Saffron"], ["лавров", "Bay leaf"], ["гвоздик", "Clove"],
    ["кардамон", "Cardamom"],
    // мясо
    ["говядин", "Beef"], ["говяж", "Beef"], ["баран", "Lamb and mutton"], ["курин", "Chicken as food"],
    ["котлет", "Cutlet"], ["манты", "Manti (food)"], ["пельмен", "Pelmeni"], ["гусь", "Goose as food"], ["баранин", "Lamb and mutton"], ["рёбр", "Lamb and mutton"], ["конин", "Horse meat"],
    ["куриц", "Chicken as food"], ["индейк", "Turkey as food"], ["утк", "Duck as food"],
    ["фарш", "Ground meat"], ["казы", "Kazy"], ["печень", "Liver (food)"],
    // молочное
    ["айран", "Ayran"], ["ряженк", "Ryazhenka"], ["сливк", "Cream"], ["брынз", "Bryndza"],
    ["моцарелл", "Mozzarella"], ["йогурт", "Yogurt"], ["каймак", "Kaymak"],
    ["молок", "Milk"], ["кефир", "Kefir"], ["сметан", "Smetana (dairy product)"], ["творог", "Quark (dairy product)"],
    ["сыр", "Cheese"], ["масло", "Butter"], ["курт", "Kurt (food)"], ["кумыс", "Kumis"], ["шубат", "Shubat"],
    ["яйц", "Egg as food"],
    // выпечка
    ["ржан", "Rye bread"], ["багет", "Baguette"], ["медовик", "Medovik"], ["пирог", "Pie"],
    ["чебурек", "Chebureki"], ["беляш", "Belyash"], ["ватрушк", "Vatrushka"], ["кекс", "Pound cake"],
    ["хворост", "Angel wings"],
    ["бородинск", "Borodinsky bread"], ["лепёшк", "Naan"], ["лепешк", "Naan"], ["баурсак", "Baursak"],
    ["лаваш", "Lavash"], ["самс", "Samsa (food)"], ["булоч", "Bun"], ["круассан", "Croissant"],
    ["пирож", "Pirozhki"], ["батон", "Bread"], ["хлеб", "Bread"],
    // сладости
    ["нуга", "Nougat"], ["рахат", "Turkish delight"], ["чурчхел", "Churchkhela"], ["сухофрукт", "Dried fruit"],
    ["грецк", "Walnut"], ["миндал", "Almond"], ["конфет", "Chocolate"],
    ["мёд", "Honey"], ["чак-чак", "Chak-chak"], ["халв", "Halva"], ["пахлав", "Baklava"],
    ["шоколад", "Chocolate"], ["варень", "Varenye"], ["курага", "Dried apricot"], ["изюм", "Raisin"],
    ["зефир", "Zefir (food)"], ["пряник", "Gingerbread"],
    ["черри", "Cherry tomato"], ["помидор", "Tomato"], ["томат", "Tomato"],
    ["цветная капуст", "Cauliflower"], ["пекинск", "Napa cabbage"], ["капуст", "Cabbage"],
    ["перец остр", "Chili pepper"], ["перец", "Bell pepper"],
    ["лук зел", "Scallion"], ["лук пор", "Leek"], ["лук пар", "Leek"], ["лук", "Onion"],
    ["картоф", "Potato"], ["картошк", "Potato"], ["морков", "Carrot"], ["свёкл", "Beetroot"], ["свекл", "Beetroot"],
    ["огур", "Cucumber"], ["баклажан", "Eggplant"], ["кабач", "Zucchini"], ["чеснок", "Garlic"],
    ["тыкв", "Pumpkin"], ["редис", "Radish"], ["брокколи", "Broccoli"], ["кукуруз", "Maize"],
    ["шампиньон", "Agaricus bisporus"], ["гриб", "Agaricus bisporus"],
    ["яблок", "Apple"], ["груш", "Pear"], ["банан", "Banana"], ["апельсин", "Orange (fruit)"],
    ["мандарин", "Mandarin orange"], ["лимон", "Lemon"], ["грейпфрут", "Grapefruit"], ["виноград", "Grape"],
    ["нектарин", "Nectarine"], ["персик", "Peach"], ["абрикос", "Apricot"], ["хурм", "Persimmon"],
    ["гранат", "Pomegranate"], ["слив", "Plum"], ["айв", "Quince"], ["арбуз", "Watermelon"], ["дын", "Melon"],
    ["земляник", "Fragaria vesca"], ["клубник", "Strawberry"], ["малин", "Raspberry"], ["черник", "Bilberry"],
    ["голубик", "Blueberry"], ["ежевик", "Blackberry"], ["смородина красн", "Redcurrant"],
    ["смородин", "Blackcurrant"], ["крыжовник", "Gooseberry"], ["черешн", "Cherry"], ["вишн", "Sour cherry"],
    ["клюкв", "Cranberry"], ["брусник", "Vaccinium vitis-idaea"], ["облепих", "Hippophae rhamnoides"],
    ["жимолост", "Lonicera caerulea"], ["шиповник", "Rose hip"], ["калин", "Viburnum opulus"],
    ["ирг", "Amelanchier"], ["рябин", "Sorbus aucuparia"],
    ["мангостин", "Purple mangosteen"], ["манго", "Mango"], ["ананас", "Pineapple"], ["киви", "Kiwifruit"],
    ["авокадо", "Avocado"], ["кокос", "Coconut"], ["маракуй", "Passion fruit"], ["папай", "Papaya"],
    ["питахай", "Pitaya"], ["личи", "Lychee"], ["фейхоа", "Feijoa"], ["помело", "Pomelo"],
    ["карамбол", "Carambola"], ["лайм", "Lime (fruit)"], ["финик", "Date palm"], ["инжир", "Common fig"],
    ["рамбутан", "Rambutan"], ["кумкват", "Kumquat"], ["гуав", "Guava"], ["физалис", "Physalis peruviana"],
    ["укроп", "Dill"], ["петруш", "Parsley"], ["кинз", "Coriander"], ["базилик", "Basil"], ["мят", "Mentha"],
    ["шпинат", "Spinach"], ["руккол", "Eruca vesicaria"], ["айсберг", "Iceberg lettuce"],
    ["ромэн", "Romaine lettuce"], ["кресс", "Garden cress"], ["салат", "Lettuce"], ["щавел", "Rumex acetosa"],
    ["сельдере", "Celery"], ["тархун", "Tarragon"], ["розмарин", "Rosemary"], ["тимьян", "Thyme"],
    ["черемш", "Allium ursinum"], ["микрозелен", "Microgreen"],
];

// Точные фото для отдельных товаров, чтобы разные товары не получали одинаковую картинку.
// Пробуем по очереди; если статьи нет — берём общее фото по ключевому слову.
const PRODUCT_PHOTOS = {
    "Виноград кишмиш": ["Sultana (grape)"],
    "Куриное филе": ["Chicken breast", "Chicken as food"],
    "Курица целая": ["Roast chicken"],
    "Куриные крылья": ["Buffalo wing"],
    "Клубника садовая": ["Fragaria"],
    "Яблоки Голден": ["Golden Delicious"],
    "Яблоки зелёные": ["Granny Smith"],
    "Яблоки Апорт": ["Aport (apple)", "Aport"],
    "Рёбрышки бараньи": ["Rack of lamb", "Lamb chop"],
    "Баранья нога": ["Leg of lamb", "Roast lamb"],
    "Кориандр семена": ["Coriander seed", "Coriander seeds"],
    "Печень говяжья": ["Liver (food)"],
    "Говяжья вырезка": ["Beef tenderloin"],
    "Фарш говяжий": ["Ground beef"],
    "Приправа для плова": ["Plov", "Pilaf"],
    "Хмели-сунели": ["Khmeli suneli"],
    "Жая": ["Horse meat"],
    "Шұжық": ["Sujuk"],
    "Молоко козье": ["Goat milk", "Goat's milk"],
    "Чили хлопья": ["Crushed red pepper"],
    "Хлеб белый": ["White bread"],
    "Шоколадные конфеты": ["Bonbon", "Chocolate truffle"],
    "Варенье абрикосовое": ["Varenye"],
    "Варенье малиновое": ["Raspberry jam", "Varenye"],
    "Щербет": ["Fudge"],
    "Манты с тыквой": ["Manti (food)"],
    "Вареники с картошкой": ["Varenyky"],
    "Вареники с творогом": ["Pierogi", "Varenyky"],
    "Хинкали": ["Khinkali"],
    "Голубцы": ["Cabbage roll"],
    "Блинчики с мясом": ["Blini", "Crêpe"],
    "Сырники": ["Syrniki"],
    "Котлеты куриные": ["Pozharsky cutlet", "Cutlet"],
    "Наггетсы куриные": ["Chicken nugget"],
    "Овощная смесь замороженная": ["Frozen vegetables", "Frozen food"],
    "Ягоды замороженные": ["Frozen food"],
    "Лимонад Тархун": ["Tarhun (drink)", "Lemonade"],
    "Тан": ["Tan (drink)", "Ayran"],
    "Coca-Cola": ["Coca-Cola"],
    "Coca-Cola Zero": ["Coca-Cola Zero Sugar", "Coca-Cola"],
    "Pepsi": ["Pepsi"],
    "Fanta Апельсин": ["Fanta"],
    "Sprite": ["Sprite (drink)"],
    "Schweppes Тоник": ["Schweppes", "Tonic water"],
    "Лимонад Буратино": ["Buratino (drink)", "Soft drink"],
    "Газировка Дюшес": ["Duchesse (drink)", "Pear soda", "Soft drink"],
    "Крем-сода": ["Cream soda"],
    "Газированная вода": ["Carbonated water"],
    "Компот вишнёвый": ["Kompot"],
    "Компот из сухофруктов": ["Uzvar", "Kompot"],
    "Яйца перепелиные": ["Quail egg", "Quail eggs"],
    "Мёд гречишный": ["Buckwheat honey"],
};

const CATEGORY_PHOTOS = {
    vegetables: "Vegetable", fruits: "Fruit", greens: "Herb", berries: "Berry", exotics: "Tropical fruit",
    spices: "Spice", meat: "Meat", dairy: "Dairy product", bakery: "Bread", sweets: "Confectionery", drinks: "Drink", frozen: "Frozen food",
};

const PHOTO_CACHE_KEY = "bazar-photos-v1";
let photoCache = {};
try {
    photoCache = JSON.parse(localStorage.getItem(PHOTO_CACHE_KEY)) || {};
} catch (e) {
    photoCache = {};
}
const photoRequests = {};

function photoTitle(name, category) {
    const lower = (name || "").toLowerCase();
    for (const [word, title] of PHOTO_TITLES) {
        if (lower.includes(word)) return title;
    }
    return CATEGORY_PHOTOS[category] || null;
}

// Ссылка на фото статьи (или null). Запоминаем ответ, чтобы не спрашивать снова.
function getPhoto(title) {
    if (photoCache[title]) return Promise.resolve(photoCache[title]);
    if (!photoRequests[title]) {
        const url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_"));
        photoRequests[title] = fetch(url)
            .then(r => r.ok ? r.json() : null)
            .then(data => {
                const src = data && data.thumbnail ? data.thumbnail.source : null;
                if (src) {
                    photoCache[title] = src;
                    try { localStorage.setItem(PHOTO_CACHE_KEY, JSON.stringify(photoCache)); } catch (e) {}
                }
                return src;
            })
            .catch(() => null);
    }
    return photoRequests[title];
}

// Положить фото внутрь блока box (карточка, строка, плитка). size — ширина в пикселях.
// Свои фото из static/img: если в названии есть слово — берём этот файл, без Википедии
const LOCAL_PRODUCT_PHOTOS = [
    ["варень", "/static/img/varenye.jpg"],
    ["тесто для бешбармак", "/static/img/beshbarmak.jpg"],
];

function addPhoto(box, name, category, size) {
    const lower = (name || "").toLowerCase();
    const local = LOCAL_PRODUCT_PHOTOS.find(([word]) => lower.includes(word));
    if (local) {
        const img = new Image();
        img.className = "photo";
        img.alt = name || "";
        img.loading = "lazy";
        img.onload = () => box.classList.add("has-photo");
        img.src = local[1];
        box.appendChild(img);
        return;
    }

    // порядок: точное фото товара → по ключевому слову → общее фото категории
    const titles = [...(PRODUCT_PHOTOS[name] || [])];
    const byWord = photoTitle(name, category);
    if (byWord) titles.push(byWord);
    if (CATEGORY_PHOTOS[category]) titles.push(CATEGORY_PHOTOS[category]);
    if (titles.length === 0) return;

    firstPhoto(titles).then(src => {
        if (!src) return;
        const img = new Image();
        img.className = "photo";
        img.alt = name || "";
        img.loading = "lazy";
        img.onload = () => box.classList.add("has-photo");
        // просим картинку нужного размера; если такой нет — берём как есть
        const sized = src.replace(/\/\d+px-/, "/" + (size || 500) + "px-");
        img.onerror = () => { if (img.src !== src) img.src = src; };
        img.src = sized;
        box.appendChild(img);
    });
}

// Пробуем статьи по очереди, пока не найдём фото.
async function firstPhoto(titles) {
    for (const title of titles) {
        const src = await getPhoto(title.trim());
        if (src) return src;
    }
    return null;
}

// Фото для блоков, размеченных в HTML: <div data-photo="Farmers' market">
function fillPagePhotos() {
    for (const box of document.querySelectorAll("[data-photo]")) {
        firstPhoto(box.dataset.photo.split(",")).then(src => {
            if (!src) return;
            const img = new Image();
            img.className = "photo";
            img.alt = "";
            img.onload = () => box.classList.add("has-photo");
            const sized = src.replace(/\/\d+px-/, "/" + (box.dataset.size || 800) + "px-");
            img.onerror = () => { if (img.src !== src) img.src = src; };
            img.src = sized;
            box.prepend(img);
        });
    }
}

fillPagePhotos();

// ============================================================
// Слайд-шоу: <div data-slides="Tomato,Apple,Grape" data-size="600">
// Фото по очереди плавно сменяют друг друга.
// ============================================================
function startSlideshows() {
    document.querySelectorAll("[data-slides]").forEach((box, boxIndex) => {
        const titles = box.dataset.slides.split(",");
        const images = [];
        let current = 0;

        titles.forEach((title, i) => {
            getPhoto(title.trim()).then(src => {
                if (!src) return;
                const img = new Image();
                img.className = "photo slide";
                img.alt = "";
                const sized = src.replace(/\/\d+px-/, "/" + (box.dataset.size || 600) + "px-");
                img.onerror = () => { if (img.src !== src) img.src = src; };
                img.onload = () => {
                    box.classList.add("has-photo");
                    // первое загруженное фото показываем сразу
                    if (!box.querySelector(".slide.active")) {
                        img.classList.add("active");
                        current = images.indexOf(img);
                    }
                };
                img.src = sized;
                images.push(img);
                box.appendChild(img);
            });
        });

        // каждая ячейка меняется со своим сдвигом, чтобы не все сразу
        setTimeout(() => {
            setInterval(() => {
                if (images.length < 2) return;
                images[current].classList.remove("active");
                current = (current + 1) % images.length;
                images[current].classList.add("active");
            }, 4500);
        }, boxIndex * 1500);
    });
}

startSlideshows();
