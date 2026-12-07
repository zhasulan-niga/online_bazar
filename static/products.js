async function loadProducts() {
    const response = await fetch("/api/products");
    const products = await response.json();
    const list = document.getElementById("list");
    const units = {kg: "кг", units: "шт", packs: "уп"};

    for (const p of products) {
        const li = document.createElement("li");
        li.textContent = p.name + " - " + p.price + " тг/" + units[p.unit] + " (" + p.username + ")" + (p.cheapest ? " 🔥 дешевле всех в категории" : "");
        const button = document.createElement("button");
        button.textContent = "В корзину";
        button.onclick = function() { addToCart(p.id); };
        li.appendChild(button);
        const offerBtn = document.createElement("button");
        offerBtn.textContent = "Предложить цену";
        offerBtn.onclick = function () { makeOffer(p.id, p.price); };
        li.appendChild(offerBtn);
        list.appendChild(li);
    }
}

async function addToCart(productId) {
    const response = await fetch("/api/cart/add",{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({product_id: productId})
    });

    const data = await response.json();

    if (response.ok) {
        alert(data.message);
    } else {
        alert(data.detail);
    }
}

loadProducts();

async function makeOffer(productId, oldPrice) {
    const price = prompt("Ваша цена (сейчас " + oldPrice + " тг):");
    if (price === null) return;

    const response = await fetch("/api/offers", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({product_id: productId, price: Number(price)})
    });
    const data = await response.json();
    if (!response.ok) {
        alert(data.detail);
        return;
    } 
    alert(data.message);
}