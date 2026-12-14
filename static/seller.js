const units = {kg: "кг", unit: "шт", packs: "уп"};
const statusNames = {new: "Принят", preparing: "Собирается", shipping: "В пути", received: "Получен"};

async function loadMyProducts() {
    const response = await fetch("/api/seller/products");
    const data = await response.json();
    const list = document.getElementById("my-products");
    const message = document.getElementById("message");
    list.textContent = "";
    message.textContent = "";
    if(!response.ok) {
        alert(data.detail);
        location.href = "/static/products.html";
        return;
    } else if(data.length === 0 ) {
        message.textContent = "У вас нет товара"; return;
    }
    for (const p of data) {
        const li = document.createElement("li");
        li.textContent = p.name + " - " + p.price + " тг/" + units[p.unit] + " осталось " + p.quantity + " " + units[p.unit];

        const btn = document.createElement("button");
        btn.textContent = "Удалить";
        btn.onclick = function () { deleteProduct(p.id)};
        li.appendChild(btn);

        const editBtn = document.createElement("button");
        editBtn.textContent = "Изменить";
        editBtn.onclick = function() { editProduct(p.id, p.price, p.quantity); };
        li.appendChild(editBtn);

        list.appendChild(li);
    }
}

loadMyProducts();

async function addProduct() {
    const name = document.getElementById("name").value;
    const price = Number(document.getElementById("price").value);
    const quantity = Number(document.getElementById("quantity").value);
    const category = document.getElementById("category").value;
    const unit = document.getElementById("unit").value;

    const response = await fetch("/api/seller/add", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name: name, price: price, quantity: quantity, category: category, unit: unit})
    });

    const data = await response.json()
    
    if (response.ok) {
        alert(data.message);
        loadMyProducts();       
    } else {
        alert(data.detail);
    }
}

document.getElementById("add-btn").onclick = addProduct;

async function deleteProduct(id) {
    const response = await fetch("/api/seller/products/" + id, {
        method: "DELETE"
    });
    const data = await response.json();
    if (!response.ok) {
        alert(data.detail);
        return;
    }
    loadMyProducts();
}

async function editProduct(id, OldPrice, OldQuantity) {
    const price = prompt("Новая цена: ", OldPrice);
    if (price == null) return;
    const quantity = prompt("Новое количество: ", OldQuantity);
    if (quantity == null) return;

    const response = await fetch("/api/seller/products/" + id, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({price: Number(price), quantity: Number(quantity)})
    });
    const data = await response.json();
    if (!response.ok) {
        alert(data.detail);
        return;
    }
    loadMyProducts();
}
async function loadSellerOrders() {
    const response = await fetch("/api/seller/orders");
    const data = await response.json();
    const list = document.getElementById("seller-orders");
    list.textContent = "";
    if (!response.ok) return;
    if (data.length === 0) {
        list.textContent = "Пока никто ничего не заказал"
        return;
    }
    for (const o of data) {
        const li = document.createElement("li");
        li.textContent = "Заказ №" + o.order_id + " ("
        + o.date.slice(0, 10) + "): " + o.buyer + " купил "
        + o.name + " - " + o.quantity + " " + units[o.unit] + " x " 
        + o.price + " тг - " + statusNames[o.status] + " ";

        if (o.status === "new" || o.status === "preparing") {
            const nextBtn = document.createElement("button");
            nextBtn.textContent = "Дальше";
            nextBtn.onclick = function () {
                advanceStatus(o.item_id);
            };
            li.appendChild(nextBtn);
        }
        list.appendChild(li);
    }
}

async function advanceStatus(itemId) {
    const response = await fetch("/api/seller/orders/" + itemId + "/next",
        {method: "PUT"});
    const data = await response.json();
    if (!response.ok) {
        alert(data.detail);
        return;
    }
    loadSellerOrders();
}

loadSellerOrders();

async function loadOffers() {
    const response = await fetch("/api/seller/offers");
    const data = await response.json();
    const list = document.getElementById("offers");
    list.textContent = "";
    if (!response.ok) return;
    if (data.length === 0) {
        list.textContent = "Предложений пока нет";
        return;
    }
    for (const o of data) {
        const li = document.createElement("li");
        li.textContent = o.buyer + " предлагает за " + o.name + ": " 
        + o.offer_price + " тг вместо " + o.old_price + " тг - "
        + o.status;
        if (o.status === "pending") {
            const yes = document.createElement("button");
            yes.textContent = "Принять";
            yes.onclick = function () { answerOffer(o.id, "accepted"); };
            li.appendChild(yes);
            const no = document.createElement("button");
            no.textContent = "Отклонить";
            no.onclick = function () { answerOffer(o.id, "rejected")};
            li.appendChild(no);
        }
        list.appendChild(li);
    }   
}

async function answerOffer(id, status) {
    const response = await fetch("/api/seller/offers/" + id, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({status: status})
    });
    const data = await response.json();
    if (!response.ok) {
        alert(data.detail);
        return;
    }
    loadOffers();
}
loadOffers();