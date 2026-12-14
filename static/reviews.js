const roleNames = {buyer: "Покупатель", seller: "Продавец"};

async function loadReviews() {
    const response = await fetch("/api/reviews");
    const reviews = await response.json()
    const list = document.getElementById("reviews");
    list.textContent ="";

    for (const r of reviews) {
        const li = document.createElement("li");
        li.textContent = r.date + " " + r.username + " (" + 
roleNames[r.role] + "): " + r.text;
        list.appendChild(li);
    }
}

async function sendReview () {
    const textarea = document.getElementById("review-text");
    const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({text: textarea.value})
    });
    const data = await response.json();
    alert(response.ok ? data.message: data.detail);

    if (response.ok) {
        textarea.value = "";
        loadReviews();
    }
}

document.getElementById("review-btn").onclick = sendReview;
loadReviews();