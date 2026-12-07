async function loadOrders() {
    const response = await fetch("/api/orders/my")
    const data = await response.json();
    const list = document.getElementById("orders");
    const message = document.getElementById("message");

    if (!response.ok) {
        message.textContent = data.detail;
        return;
    } else if (data.length === 0) {
        message.textContent = "У вас пока нет заказов"
        return;
    }
    for (const o of data) {
        const li = document.createElement("li");
        li.textContent = "Заказ №" + o.id + " от " + o.date.slice(0, 10)
        + " - " + o.total + " тг, статус: " + o.status;
        list.appendChild(li);
    }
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