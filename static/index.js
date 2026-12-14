function addLink(text, href) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.textContent = text;
    a.href = href;
    li.appendChild(a);
    document.getElementById("links").appendChild(li);
}

async function loadHome() {
    const response = await fetch("/api/me");
    const hello = document.getElementById("hello");
    addLink("Отзывы", "/static/reviews.html");

    if (!response.ok) {
        hello.textContent = "Привет, гость!";
        addLink("Товары", "/static/products.html");
        addLink("Войти", "/static/login.html");
        addLink("Регистрация", "/static/register.html");
        return;
    }

    const user = await response.json();
    hello.textContent = "Привет, " + user.username + "!";

    if (user.role === "buyer") {
        addLink("Товары", "/static/products.html");
        addLink("Корзина", "/static/cart.html");
        addLink("Мои заказы", "/static/orders.html");
    } else if (user.role === "seller") {
        addLink("Кабинет продавца", "/static/seller.html");
    }

    const btn = document.createElement("button");
    btn.textContent = "Выйти";
    btn.onclick = logout;
    document.body.appendChild(btn);
}

loadHome();