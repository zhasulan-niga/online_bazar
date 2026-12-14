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