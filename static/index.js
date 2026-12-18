// Главная: приветствие и быстрые действия в зависимости от роли.

const QUICK_LINKS = {
    guest: [
        ["🍎", "Товары", "Смотреть витрину", "/static/products.html"],
        ["🔑", "Войти", "Уже есть аккаунт", "/static/login.html"],
        ["✍️", "Регистрация", "Покупатель или продавец", "/static/register.html"],
        ["💬", "Отзывы", "Что говорят люди", "/static/reviews.html"],
    ],
    buyer: [
        ["🍎", "Товары", "Свежее сегодня", "/static/products.html"],
        ["🛒", "Корзина", "Оформить заказ", "/static/cart.html"],
        ["📦", "Мои заказы", "Статусы и карта клиента", "/static/orders.html"],
        ["💬", "Отзывы", "Поделиться мнением", "/static/reviews.html"],
    ],
    manager: [
        ["🛠", "Панель", "Заказы и статистика", "/static/manager.html"],
        ["🍎", "Товары", "Витрина сайта", "/static/products.html"],
        ["👥", "Пользователи", "Покупатели и продавцы", "/static/manager.html#users"],
        ["💬", "Отзывы", "Проверить и удалить", "/static/reviews.html"],
    ],
    seller: [
        ["🧺", "Кабинет", "Заказы и товары", "/static/seller.html"],
        ["➕", "Добавить товар", "Новая позиция", "/static/seller.html#add"],
        ["💬", "Отзывы", "Поделиться мнением", "/static/reviews.html"],
        ["ℹ️", "О нас", "Про Online Bazar", "/static/about.html"],
    ],
};

function addLink(icon, title, subtitle, href) {
    const a = el("a", "tile");
    a.href = href;
    a.appendChild(el("span", "tile-icon", icon));
    a.appendChild(el("span", "", title));
    a.appendChild(el("small", "", subtitle));
    document.getElementById("links").appendChild(a);
}

async function loadHome() {
    const response = await fetch("/api/me");
    const hello = document.getElementById("hello");
    let role = "guest";

    if (response.ok) {
        const user = await response.json();
        role = user.role;
        hello.textContent = "Привет, " + user.username + "! 👋";
    } else {
        hello.textContent = "Привет! 👋 Войдите, чтобы делать заказы";
    }

    for (const [icon, title, subtitle, href] of QUICK_LINKS[role]) {
        addLink(icon, title, subtitle, href);
    }
    if (role === "seller") setupSellerHome();
    loadMarquee(role);
}

// Продавец не видит витрину: на главной только его лавка
function setupSellerHome() {
    document.querySelector(".hero-text h1").innerHTML = "Ваша <b>лавка</b><br>на базаре.";
    document.querySelector(".hero-text p").textContent = "Добавляйте товары и следите за заказами в кабинете.";
    const button = document.querySelector(".hero-text .btn");
    button.textContent = "Мой кабинет →";
    button.href = "/static/seller.html";
    document.getElementById("cat-head").hidden = true;
    document.getElementById("cat-tiles").hidden = true;
}

loadHome();

// ---------- Бегущая лента настоящих товаров на главном баннере ----------
async function loadMarquee(role) {
    // продавцу показываем только его собственные товары
    const isSeller = role === "seller";
    const response = await fetch(isSeller ? "/api/seller/products" : "/api/products");
    if (!response.ok) return;
    const products = await response.json();

    // по одному товару каждого названия, в случайном порядке
    const unique = [];
    const seen = new Set();
    for (const p of products) {
        if (!seen.has(p.name)) {
            seen.add(p.name);
            unique.push(p);
        }
    }
    unique.sort(() => Math.random() - 0.5);

    // мало товаров (например, у продавца) — в обеих строках одни и те же, в разном порядке
    let first, second;
    if (unique.length < 10) {
        first = unique;
        second = [...unique].reverse();
    } else {
        const half = Math.ceil(Math.min(unique.length, 28) / 2);
        first = unique.slice(0, half);
        second = unique.slice(half, half * 2);
    }
    fillRow(document.getElementById("row1"), first, isSeller);
    fillRow(document.getElementById("row2"), second, isSeller);
}

function fillRow(row, items, isSeller) {
    if (!row || items.length === 0) return;
    // ленте нужно хотя бы ~10 карточек, чтобы закрыть всю ширину экрана
    while (items.length < 10) items = items.concat(items);
    // список повторяем дважды — так лента крутится без «шва»
    for (const p of [...items, ...items]) {
        const tile = el("a", "marquee-tile");
        tile.href = isSeller ? "/static/seller.html" : "/static/products.html?cat=" + p.category;
        const photo = el("div", "marquee-photo bg-" + p.category, productIcon(p.name, p.category));
        addPhoto(photo, p.name, p.category, 400);
        tile.appendChild(photo);
        tile.appendChild(el("span", "marquee-name", p.name + " · " + money(p.price)));
        row.appendChild(tile);
    }
}

// ---------- «А вы знали?»: факты + живые истории из Википедии ----------
const FACT_SECONDS = 15;

// Свои короткие факты (проверенные)
const FACTS = [
    {title: "Алматы — родина яблок", photo: "Malus sieversii",
     text: "Дикая яблоня Сиверса из гор Тянь-Шаня считается предком почти всех домашних яблонь мира. Название Алма-Ата часто переводят как «отец яблок»."},
    {title: "Апорт — гигант среди яблок", photo: "Almaty",
     text: "Знаменитое алматинское яблоко Апорт бывает таким крупным, что одно может весить больше полкилограмма."},
    {title: "Бешбармак значит «пять пальцев»", photo: "Beshbarmak",
     text: "Раньше это блюдо из варёного мяса и тонкого теста ели руками. Это главное угощение для дорогих гостей."},
    {title: "Голова барана — самому уважаемому", photo: "Beshbarmak",
     text: "Варёную голову барана подают самому почётному гостю. Он отрезает кусочки и раздаёт их остальным: ухо — детям, чтобы слушались, нёбо — девушкам."},
    {title: "Курт — еда кочевников", photo: "Qurut",
     text: "Высушенные солёные шарики из кислого молока хранятся месяцами, поэтому их брали в далёкие перекочёвки и военные походы."},
    {title: "Кумыс и шубат", photo: "Kumis",
     text: "Кумыс делают из кобыльего молока, а шубат — из верблюжьего. Оба напитка получают брожением, и оба слегка шипят."},
    {title: "Лошадей доили 5500 лет назад", photo: "Botai culture",
     text: "На поселении Ботай в Северном Казахстане археологи нашли следы кобыльего молока на древней посуде. Это одно из самых ранних свидетельств того, что люди доили лошадей."},
    {title: "Геродот и кобылье молоко", photo: "Scythians",
     text: "Ещё древнегреческий историк Геродот писал, что скифы — степные кочевники — доят кобылиц и делают из молока напиток."},
    {title: "Толстой лечился кумысом", photo: "Leo Tolstoy",
     text: "В XIX веке в России были кумысолечебницы. Лев Толстой несколько раз ездил в степь пить кумыс и говорил, что он возвращает ему силы."},
    {title: "Саба и писпек", photo: "Kumis",
     text: "Кумыс готовили в большом кожаном мешке — сабе — и взбивали деревянной мешалкой писпеком. Чем дольше взбивают, тем вкуснее напиток."},
    {title: "Чай наливают понемногу", photo: "Tea",
     text: "Хозяйка наливает чай в пиалу на донышко, чтобы он не остывал. Пиала, налитая до краёв, по традиции намекает гостю, что пора домой."},
    {title: "Страна чаепития", photo: "Samovar",
     text: "Казахстан — одна из самых «чаепьющих» стран мира. Чай пьют много раз в день, чаще всего чёрный, с молоком или сливками."},
    {title: "Казы — колбаса из конины", photo: "Horse meat",
     text: "Её делают из рёберного мяса вместе с жиром, в натуральной оболочке. Казы — украшение праздничного дастархана."},
    {title: "Шужук и карта", photo: "Horse meat",
     text: "Шужук — колбаса из рубленой конины, в отличие от казы, где мясо целыми кусками. А карта из конских кишок считается одним из самых ценных угощений."},
    {title: "Согым — мясо на всю зиму", photo: "Horse",
     text: "Поздней осенью, когда наступают холода, семьи забивали скот и заготавливали мясо на всю зиму. Мороз заменял холодильник."},
    {title: "Сыбаға — доля для своего", photo: "Kazakh cuisine",
     text: "Лучший кусок мяса из зимнего запаса специально оставляли для близкого человека, даже если он приедет только весной."},
    {title: "Куырдак сразу после забоя", photo: "Kazakh cuisine",
     text: "Куырдак — жаркое из печени, сердца и лёгких. Его готовят в первый же день после забоя скота, пока всё самое свежее."},
    {title: "Сорпа после бешбармака", photo: "Broth",
     text: "После бешбармака гостям наливают в пиалы наваристый бульон — сорпу. Считается, что она помогает переварить сытную еду."},
    {title: "Наурыз-коже из семи продуктов", photo: "Nowruz",
     text: "Главное блюдо весеннего праздника Наурыз готовят из семи ингредиентов — на счастье и достаток в новом году."},
    {title: "Семь лепёшек в память о предках", photo: "Flatbread",
     text: "По традиции в пятницу пекут семь лепёшек — «жеті нан» — и угощают соседей. Считается, что запах свежего хлеба радует духов предков."},
    {title: "Хлеб — святыня", photo: "Bread",
     text: "Лепёшку нельзя класть вверх дном, бросать или наступать на крошки. Даже упавший кусочек поднимают и целуют."},
    {title: "Баурсаки — к празднику", photo: "Baursak",
     text: "Пышные жареные баурсаки готовят к свадьбам, праздникам и поминкам. Их кладут на дастархан горкой — это знак щедрости хозяев."},
    {title: "Талкан — походная мука", photo: "Tolokno",
     text: "Талкан — обжаренное и перемолотое зерно. Его не нужно варить, достаточно залить водой или молоком, поэтому кочевники брали его в дорогу."},
    {title: "Жент — сладость из талкана", photo: "Kazakh cuisine",
     text: "Жент делают из талкана, сахара и сливочного масла, иногда добавляют изюм. Это одна из старейших казахских сладостей."},
    {title: "Иримшик — степной сыр", photo: "Cheese",
     text: "Иримшик — сладковатый творожный сыр, который сушат на солнце. Он долго не портится и хорошо хранится в дороге."},
    {title: "Шалап от жары", photo: "Ayran",
     text: "Летом пьют шалап — айран, разбавленный холодной водой. Он хорошо утоляет жажду в степной зной."},
    {title: "Верблюжье молоко", photo: "Bactrian camel",
     text: "В верблюжьем молоке витамина C в несколько раз больше, чем в коровьем. Поэтому шубат ценили в пустыне, где мало свежих фруктов."},
    {title: "Почётное место — тор", photo: "Yurt",
     text: "В юрте самое почётное место — тор, напротив входа. Туда сажают старших и самых дорогих гостей."},
    {title: "Гость от Бога", photo: "Dastarkhan",
     text: "У казахов есть выражение «Құдайы қонақ» — гость, посланный Богом. Даже незнакомого путника обязательно накормят."},
    {title: "Отрар и Чингисхан", photo: "Otrar",
     text: "В 1218 году в городе Отрар перебили торговый караван, посланный Чингисханом. Это стало поводом для монгольского похода в Среднюю Азию."},
    {title: "Тараз — 2000 лет", photo: "Taraz",
     text: "Тараз — один из древнейших городов Казахстана. В 2002 году он официально отметил своё 2000-летие. Здесь проходил Великий шёлковый путь."},
    {title: "Пряности Шёлкового пути", photo: "Silk Road",
     text: "По караванным дорогам через юг Казахстана везли шёлк, специи, чай и сухофрукты. Зира, перец и шафран пришли к нам именно так."},
    {title: "Хлеб на экспорт", photo: "Wheat",
     text: "Казахстан — один из крупнейших в мире экспортёров муки. Пшеница с северных полей уходит в десятки стран."},
    {title: "Чёрная икра Каспия", photo: "Caviar",
     text: "В Каспийском море живут осетровые рыбы — главный источник чёрной икры в мире. Сейчас их ловля строго ограничена."},
    {title: "Зелёный базар", photo: "Green Bazaar",
     text: "Зелёный базар в Алматы работает уже больше ста лет. Здесь продают казы, курт, сухофрукты, специи и знаменитые алматинские яблоки."},
    {title: "На базаре принято торговаться", photo: "Bazaar",
     text: "На восточном базаре торг — часть общения. Продавец называет цену с запасом, а покупатель вежливо сбивает её. Без торга сделка кажется скучной."},
    {title: "Караван-сараи", photo: "Caravanserai",
     text: "Вдоль Шёлкового пути через каждый день пути стояли караван-сараи — постоялые дворы для купцов, верблюдов и товаров. Там же шла торговля и обмен новостями."},
    {title: "Базар — сердце города", photo: "Bazaar",
     text: "В древних городах Средней Азии базар был не просто рынком: там узнавали новости, заключали сделки, встречались с друзьями и слушали сказителей."},
    {title: "Горный мёд Алтая", photo: "Honey",
     text: "Мёд из Восточного Казахстана собирают с горных трав Алтая. Он густой, ароматный и ценится далеко за пределами страны."},
    {title: "Самса из тандыра", photo: "Samsa (food)",
     text: "Настоящую самсу лепят прямо к горячей глиняной стенке тандыра. Поэтому у неё хрустящее дно и сочная начинка."},
    {title: "Помидоры боялись есть", photo: "Tomato",
     text: "Когда томаты привезли из Америки в Европу, их долго выращивали как украшение. Многие считали их ядовитыми и не решались попробовать."},
    {title: "Картофель — родом из Анд", photo: "Potato",
     text: "Картофель тысячи лет выращивали индейцы в горах Южной Америки. В Европу он попал только в XVI веке, а сейчас без него трудно представить кухню почти любой страны."},
    {title: "Какао вместо денег", photo: "Cocoa bean",
     text: "У ацтеков и майя бобы какао служили деньгами. Из них же готовили горький пряный напиток — предок современного шоколада."},
    {title: "Самая дорогая пряность", photo: "Saffron",
     text: "Шафран — это высушенные рыльца цветков крокуса. Чтобы получить килограмм пряности, нужно вручную собрать около 150 тысяч цветков."},
    {title: "Мёд, который не портится", photo: "Honey",
     text: "Мёд почти не портится. Археологи находили горшочки с мёдом в древнеегипетских гробницах, и он всё ещё был похож на мёд."},
    {title: "Перец ценой в золото", photo: "Black pepper",
     text: "В Средние века чёрный перец был так дорог, что им платили долги и пошлины. В 408 году вождь готов Аларих потребовал у Рима выкуп, в том числе перцем."},
    {title: "Козы и кофе", photo: "Coffee",
     text: "По легенде, кофе открыл эфиопский пастух Калди: он заметил, что его козы становятся бодрыми, поев красных ягод с одного куста."},
    {title: "Чай и император", photo: "Tea",
     text: "Китайская легенда рассказывает, что в чашку с кипятком императора Шэнь-нуна случайно упали листья чайного куста. Так появился чай."},
    {title: "Гранд-базар Стамбула", photo: "Grand Bazaar, Istanbul",
     text: "Гранд-базар — один из старейших и крупнейших крытых рынков мира. В нём десятки улиц и тысячи лавок, а торгуют там уже больше пятисот лет."},
    {title: "Тунец за миллионы", photo: "Toyosu Market",
     text: "На главном рыбном рынке Токио каждое утро проходят аукционы тунца. На первых торгах года одна рыба может уйти за сумму больше миллиона долларов."},
    {title: "Суши были консервами", photo: "Narezushi",
     text: "Первые суши были способом хранить рыбу: её месяцами держали в забродившем рисе, а сам рис выбрасывали. Свежие суши появились гораздо позже."},
    {title: "Колумб искал пряности", photo: "Spice trade",
     text: "Колумб плыл на запад, чтобы найти короткий морской путь к пряностям Индии. Вместо этого он добрался до Америки."},
    {title: "Мускатный орех и Манхэттен", photo: "Nutmeg",
     text: "В 1667 году голландцы оставили англичанам Манхэттен, а взамен закрепили за собой крошечный остров Ран, где рос мускатный орех. Тогда это казалось выгодной сделкой."},
    {title: "Кетчуп пришёл из Азии", photo: "Ketchup",
     text: "Первые кетчупы в Азии были рыбными соусами. Томатным кетчуп стал уже в Америке в XIX веке."},
    {title: "Пицца для королевы", photo: "Pizza Margherita",
     text: "По известной легенде, в 1889 году неаполитанский пиццайоло приготовил пиццу в цветах флага Италии для королевы Маргариты, и её назвали в честь королевы."},
    {title: "Ваниль — капризная орхидея", photo: "Vanilla",
     text: "Ваниль — плод орхидеи. Вне Мексики её цветки опыляют вручную, поэтому ваниль — одна из самых дорогих пряностей после шафрана."},
    {title: "Граф, который не хотел вставать из-за стола", photo: "Sandwich",
     text: "Сэндвич назван в честь английского графа Сэндвича. По легенде, он так увлекался карточной игрой, что просил подать мясо между двумя кусками хлеба, чтобы не отрываться."},
    {title: "Торт в честь балерины", photo: "Pavlova (cake)",
     text: "Воздушный торт «Павлова» из безе назван в честь русской балерины Анны Павловой. Австралия и Новая Зеландия до сих пор спорят, кто придумал его первым."},
    {title: "Персик для оперной певицы", photo: "Peach Melba",
     text: "Знаменитый повар Огюст Эскофье придумал десерт «Персик Мельба» в честь австралийской певицы Нелли Мельбы: персики, ванильное мороженое и малиновый соус."},
    {title: "Бефстроганов — фамилия графов", photo: "Beef Stroganoff",
     text: "Блюдо из тонких полосок говядины в сметанном соусе названо в честь богатого рода Строгановых. Его готовили на их кухне в XIX веке."},
    {title: "Оливье был с рябчиками", photo: "Olivier salad",
     text: "Салат придумал повар Люсьен Оливье в московском ресторане «Эрмитаж» в XIX веке. В оригинальном рецепте были рябчики, раковые шейки и каперсы."},
    {title: "Карпаччо и художник", photo: "Carpaccio",
     text: "Тонко нарезанную сырую говядину придумали в венецианском «Баре Гарри» и назвали в честь художника Витторе Карпаччо, который любил красные тона."},
    {title: "Круассан родом из Вены", photo: "Croissant",
     text: "Предок круассана — австрийская булочка кипферль. Во Францию её, по одной из версий, привезли венские пекари в XIX веке."},
    {title: "Чай в гавани", photo: "Boston Tea Party",
     text: "В 1773 году американские колонисты в знак протеста выбросили в Бостонскую гавань 342 ящика чая. Бостонское чаепитие стало одним из шагов к независимости США."},
    {title: "Ганза — союз торговых городов", photo: "Hanseatic League",
     text: "В Средние века десятки городов Северной Европы объединились в Ганзейский союз. Они вместе торговали рыбой, зерном, мехами и солью по всей Балтике."},
    {title: "Соляная дорога Рима", photo: "Via Salaria",
     text: "Одна из древнейших дорог Рима называлась Виа Салариа — «соляная дорога». По ней везли соль, без которой нельзя было хранить мясо и рыбу."},
    {title: "Почти все бананы — клоны", photo: "Banana",
     text: "У диких бананов внутри крупные твёрдые семена. А бананы сорта Кавендиш, которые продают в магазинах, размножают отростками, и почти все они генетически одинаковы."},
    {title: "Морковь была фиолетовой", photo: "Carrot",
     text: "Первая культурная морковь была фиолетовой и жёлтой. Привычная оранжевая морковь широко распространилась благодаря голландским селекционерам в XVII веке."},
    {title: "Арахис — не орех", photo: "Peanut",
     text: "Арахис — родственник гороха и фасоли. Его стручки созревают под землёй, поэтому его ещё называют земляным орехом."},
    {title: "Клубника — не ягода", photo: "Strawberry",
     text: "С точки зрения ботаники клубника — разросшееся цветоложе. Настоящие плоды — это маленькие «семечки» на её поверхности."},
];

// Темы для живого поиска историй в русской Википедии
const STORY_TOPICS = [
    // национальная еда
    "казахская кухня", "среднеазиатская кухня", "итальянская кухня", "французская кухня", "японская кухня",
    "китайская кухня", "индийская кухня", "мексиканская кухня", "турецкая кухня", "грузинская кухня",
    "арабская кухня", "корейская кухня", "тайская кухня", "испанская кухня", "греческая кухня",
    "русская кухня", "перуанская кухня", "эфиопская кухня", "марокканская кухня", "вьетнамская кухня",
    "национальное блюдо", "уличная еда",
    // десерты и сладости
    "история десерта", "история мороженого", "торт история", "пирожное история", "кондитерские изделия история",
    "халва", "пахлава", "марципан", "история шоколада", "конфеты история", "восточные сладости",
    // родина продуктов
    "происхождение культурных растений", "одомашнивание растений", "история риса", "история кукурузы",
    "история пшеницы", "история томата", "история картофеля", "история банана", "цитрусовые происхождение",
    "история кофе", "история чая", "история сахара", "история сыра", "история хлеба", "история пасты",
    "пельмени история", "колбаса история", "мёд история", "специи происхождение",
    // знаменитые люди и еда
    "блюдо названо в честь", "бефстроганов", "салат Оливье", "сэндвич история", "персик Мельба",
    "торт Павлова", "карпаччо", "Огюст Эскофье", "Мари-Антуан Карем", "Брийя-Саварен", "повар королевский двор",
    // торговля, рынки, торговые пути
    "Великий шёлковый путь торговля", "торговля пряностями", "Путь благовоний", "Чайный путь",
    "Соляной путь", "Ганзейский союз", "Венецианская республика торговля", "Ост-Индская компания",
    "Голландская Ост-Индская компания", "Бостонское чаепитие", "чайные клиперы", "караван-сарай",
    "Гранд-базар", "крытый рынок", "рыбный рынок", "плавучий рынок", "Ла Бокерия", "Ле-Аль",
    "ярмарка история", "базар восточный рынок", "купцы средневековье торговля", "Зелёный базар",
];

const STORY_BAD = /назван|называ|по-казахски|по-киргизски|в переводе|переводится|распространен|синоним|известн[аоы]й? также|произнош|транскрип|орфограф|означает слово|в словар|в языке|статья|данные|список/i;
const STORY_GOOD = /легенд|предани|обыча|традиц|считал|верил|впервые|хан|кочев|праздник|гост|древн|археолог|шёлков|караван|рецепт|запрет|самы[йе]|крупнейш|рекорд|век[аеу]?\b|\b1\d{3}\b|\b\d{3}\b|войн|царь|импер|путешеств|торгов|лечеб|целеб|свадьб/gi;
const STORY_STOP = /^(Примечания|Литература|Ссылки|См\. также|Источники|Галерея|Библиография)$/;
// история должна быть про еду, готовку, базары или торговлю
const STORY_THEME = /десерт|торт|пирож|конфет|сладост|мороже|шоколад|какао|кофе|кондитер|повар|кулинар|ресторан|ярмарк|экспорт|импорт|блюд|кухн|еда|еды|пищ|мяс|молок|молоч|кумыс|хлеб|лепёш|тест|мук[аи]|зерн|пшениц|рис|плов|сыр|масл|чай|чая|напит|вкус|готов|варят|варил|жарят|жарил|печь|пекут|тандыр|котел|казан|рецепт|специ|пряност|перц|соль|сахар|мёд|фрукт|овощ|ягод|яблок|базар|рынк|рынок|торгов|торг|купц|купе|караван|товар|продав|покупа|шёлков/i;
const SEEN_KEY = "bazar-seen-stories";

function shuffle(list) {
    return list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

function wikiApi(params) {
    const query = new URLSearchParams(Object.assign({action: "query", format: "json", origin: "*"}, params));
    return fetch("https://ru.wikipedia.org/w/api.php?" + query).then(r => r.json());
}

// убираем всё в скобках: там обычно названия на разных языках и даты жизни
function dropBrackets(text) {
    let prev = "";
    while (prev !== text) {
        prev = text;
        text = text.replace(/\s*\([^()]*\)/g, "").replace(/\s*\[[^\[\]]*\]/g, "");
    }
    return text.replace(/\s+([,.;:])/g, "$1").replace(/\s{2,}/g, " ").trim();
}

// Из текста статьи выбираем самый «историйный» кусок: 2–3 предложения подряд
function pickStory(fullText) {
    const paragraphs = [];
    for (const line of fullText.split("\n")) {
        const clean = line.trim();
        if (STORY_STOP.test(clean)) break;
        if (clean.length < 80 || !/[.!?]$/.test(clean)) continue; // заголовки и мусор
        paragraphs.push(dropBrackets(clean));
    }

    let best = null;
    paragraphs.forEach((paragraph, pIndex) => {
        const sentences = paragraph.split(/(?<=[.!?])\s+(?=[А-ЯЁA-Z«])/);
        for (let i = 0; i < sentences.length; i++) {
            for (const size of [2, 3]) {
                const part = sentences.slice(i, i + size);
                if (part.length < size) continue;
                const text = part.join(" ");
                if (text.length < 140 || text.length > 480) continue;
                if (part.some(s => STORY_BAD.test(s))) continue;
                if (!STORY_THEME.test(text)) continue;
                let score = (text.match(STORY_GOOD) || []).length * 2;
                if (pIndex === 0 && i === 0) score -= 3; // первая фраза — обычно сухое определение
                score += Math.random(); // чтобы каждый раз немного по-разному
                if (!best || score > best.score) best = {text, score};
            }
        }
    });
    return best && best.score >= 1 ? best.text : null;
}

// Бесконечный поток статей: ищем по темам, листаем результаты дальше
function makeStoryFeed() {
    const topics = shuffle(STORY_TOPICS).map(q => ({q, offset: Math.floor(Math.random() * 3) * 20, done: false}));
    let seen = new Set();
    try { seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || "[]")); } catch (e) {}
    const queue = [];
    let topicIndex = 0;

    function remember(title) {
        seen.add(title);
        try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-3000))); } catch (e) {}
    }

    async function refill() {
        for (let tries = 0; tries < topics.length && queue.length < 10; tries++) {
            const topic = topics[topicIndex++ % topics.length];
            if (topic.done) continue;
            try {
                const data = await wikiApi({
                    generator: "search", gsrsearch: topic.q, gsrnamespace: 0, gsrlimit: 20, gsroffset: topic.offset,
                    prop: "pageimages|info", piprop: "thumbnail", pithumbsize: 1280, inprop: "url",
                });
                topic.offset += 20;
                if (!data.continue || topic.offset >= 200) topic.done = true;
                const pages = Object.values((data.query && data.query.pages) || {});
                for (const page of shuffle(pages)) {
                    if (!page.thumbnail || seen.has(page.title) || /Список|значения/.test(page.title)) continue;
                    queue.push(page);
                }
            } catch (e) {
                topic.done = true;
            }
        }
        if (topics.every(t => t.done)) { // всё посмотрели — начинаем по кругу
            topics.forEach(t => { t.done = false; t.offset = 0; });
            seen = new Set();
        }
    }

    async function next() {
        for (let attempts = 0; attempts < 8; attempts++) {
            if (queue.length === 0) await refill();
            const page = queue.shift();
            if (!page) return null;
            remember(page.title);
            try {
                const data = await wikiApi({
                    prop: "extracts", explaintext: 1, exsectionformat: "plain", exchars: 6000, titles: page.title,
                });
                const full = Object.values(data.query.pages)[0].extract || "";
                const text = pickStory(full);
                // историю без загрузившегося фото не показываем: иначе слайд пустой и тёмный
                if (text && await photoLoads(page.thumbnail.source)) {
                    return {title: page.title, text, src: page.thumbnail.source, link: page.fullurl};
                }
            } catch (e) {}
        }
        return null;
    }

    return {next};
}

// проверяем, что фото реально загружается (не дольше 8 секунд)
function photoLoads(src) {
    return new Promise(resolve => {
        const img = new Image();
        const timer = setTimeout(() => resolve(false), 8000);
        img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 200); };
        img.onerror = () => { clearTimeout(timer); resolve(false); };
        img.src = src;
    });
}

// Свои фотографии: положи файл в static/img/ — и он заменит фото из Википедии
const LOCAL_PHOTOS = [
    {match: /бешбармак|голова барана/i, file: "/static/img/beshbarmak.jpg"},
];

function makeSlide(item, isStory) {
    const slide = el("div", "fact-slide");
    const bg = el("div", "fact-bg");
    slide.appendChild(bg);

    function setPhoto(src) {
        const img = new Image();
        img.className = "photo";
        img.alt = "";
        img.onload = () => bg.classList.add("has-photo");
        img.onerror = () => { if (img.src !== src) img.src = src; };
        img.src = src; // это фото уже проверено и загружено, берём его из кэша
        bg.appendChild(img);
    }

    function wikiPhoto() {
        if (item.src) setPhoto(item.src);
        else if (item.photo) firstPhoto([item.photo]).then(src => { if (src) setPhoto(src); });
    }

    // своё фото из static/img важнее фото из Википедии
    const local = LOCAL_PHOTOS.find(x => x.match.test(item.title));
    if (local) {
        const test = new Image();
        test.onload = () => setPhoto(local.file);
        test.onerror = wikiPhoto;
        test.src = local.file;
    } else {
        wikiPhoto();
    }

    const body = el("div", "fact-body");
    body.appendChild(el("span", "fact-num", isStory ? "История · Википедия" : "Факт"));
    body.appendChild(el("h3", "", item.title));
    body.appendChild(el("p", "", item.text));
    if (item.link) {
        const more = el("a", "fact-more", "Читать полностью →");
        more.href = item.link;
        more.target = "_blank";
        body.appendChild(more);
    }
    slide.appendChild(body);
    return slide;
}

function startFacts() {
    const box = document.getElementById("fact-slides");
    if (!box) return;

    const facts = shuffle(FACTS);
    const feed = makeStoryFeed();
    const slides = [];
    let current = 0;
    let left = FACT_SECONDS * 10;
    let paused = false;
    let loading = false;
    let storiesSinceFact = 0;
    const dotsBox = document.getElementById("fact-dots");
    const timer = document.getElementById("fact-timer");
    const counter = el("span", "fact-counter", "");
    dotsBox.textContent = "";
    dotsBox.appendChild(counter);

    function add(item, isStory) {
        const slide = makeSlide(item, isStory);
        box.appendChild(slide);
        slides.push(slide);
        if (slides.length === 1) show(0);
        updateCounter();
    }

    function updateCounter() {
        counter.textContent = (current + 1) + " / " + slides.length + (loading ? "…" : "");
    }

    // подгружаем новые истории заранее, пока до конца осталось мало слайдов
    async function loadMore() {
        if (loading) return;
        loading = true;
        updateCounter();
        for (let i = 0; i < 4; i++) {
            const story = await feed.next();
            if (story) {
                add(story, true);
                storiesSinceFact++;
            }
            if ((storiesSinceFact >= 2 || !story) && facts.length) {
                add(facts.shift(), false);
                storiesSinceFact = 0;
            }
        }
        loading = false;
        updateCounter();
    }

    function show(index, keepTimer) {
        if (slides.length === 0) return;
        if (slides[current]) slides[current].classList.remove("active");
        current = (index + slides.length) % slides.length;
        slides[current].classList.add("active");
        if (!keepTimer) left = FACT_SECONDS * 10;
        updateCounter();
        if (slides.length - current <= 3) loadMore();
    }

    document.getElementById("fact-prev").onclick = () => show(current - 1);
    document.getElementById("fact-next").onclick = () => show(current + 1);
    const slider = document.getElementById("facts");
    slider.onmouseenter = () => paused = true;
    slider.onmouseleave = () => paused = false;

    setInterval(() => {
        if (paused || slides.length === 0) return;
        left -= 1;
        timer.style.width = (100 - left / (FACT_SECONDS * 10) * 100) + "%";
        if (left <= 0) show(current + 1);
    }, 100);

    add(facts.shift(), false); // первый факт виден сразу
    loadMore();
}

startFacts();
