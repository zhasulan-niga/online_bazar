async function loadCart() {
    const response = await fetch("/api/cart")
    const data = await response.json()
    const list = document.getElementById("cart")
    const totalP = document.getElementById("total")
    const units = {kg: "кг", units: "шт", packs: "уп"};

    if (!response.ok) {
        totalP.textContent = data.detail;
        return;
    }

    if (data.items.length === 0) {
        totalP.textContent = "Корзина пуста";
        return;
    }

    for (const item of data.items) {
        const li = document.createElement("li");
        li.textContent = item.name + " - " + item.quantity +  " " +  units[item.unit] + " x " +  item.price + " тг";
        list.appendChild(li);
    }

    totalP.textContent = "Итого:" + data.total + " тг";  
}

async function makeOrder() {
    const response = await fetch("/api/order", {method: "POST"});
    const data = await response.json()

    if (response.ok) {
        alert(data.message);
    } else {
        alert(data.detail)
    }

    location.reload();
}

document.getElementById("order-btn").onclick = makeOrder;
loadCart();