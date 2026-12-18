// Отзывы о сайте: список и форма.

const ROLE_NAMES = {buyer: "Покупатель", seller: "Продавец", manager: "Менеджер"};

let me = null;   // кто вошёл: {username, role} или null

async function loadReviews() {
    const list = document.getElementById("reviews");
    list.textContent = "";

    if (me === null) {
        const meResponse = await fetch("/api/me");
        me = meResponse.ok ? await meResponse.json() : {};
    }

    const response = await fetch("/api/reviews");
    const reviews = await response.json();

    document.getElementById("reviews-count").textContent =
        reviews.length > 0 ? "Отзывов: " + reviews.length + " · от покупателей и продавцов" : "Пока нет отзывов. Будьте первым!";

    if (reviews.length === 0) {
        list.appendChild(emptyState("💬", "Отзывов пока нет. Напишите первый!"));
        return;
    }

    for (const r of reviews) {
        const card = el("div", "review");
        card.appendChild(el("div", "avatar", r.username[0].toUpperCase()));

        const body = el("div", "row-main");
        const head = el("div", "review-head");
        head.appendChild(el("b", "", r.username));
        head.appendChild(el("span", "pill " + (r.role === "seller" ? "pill-received" : "pill-new"), ROLE_NAMES[r.role]));
        head.appendChild(el("span", "muted", niceDate(r.date)));
        // удалить может автор или менеджер
        if (me.username === r.username || me.role === "manager") {
            const del = el("button", "btn-danger btn-small review-delete", "Удалить");
            del.onclick = () => deleteReview(r);
            head.appendChild(del);
        }
        body.appendChild(head);
        body.appendChild(el("p", "review-text", r.text));

        card.appendChild(body);
        list.appendChild(card);
    }
}

async function deleteReview(r) {
    const answer = await openDialog("Удалить отзыв?", [], "Удалить");
    if (!answer) return;
    const response = await fetch("/api/reviews/" + r.id, {method: "DELETE"});
    const data = await readJson(response);
    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("🗑 " + data.message);
    loadReviews();
}

async function sendReview() {
    const textarea = document.getElementById("review-text");
    const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({text: textarea.value})
    });
    const data = await response.json();

    if (!response.ok) {
        toast(response.status === 401 ? "Войдите, чтобы оставить отзыв" : data.detail, "error");
        return;
    }
    toast("💛 " + data.message);
    textarea.value = "";
    updateCounter();
    loadReviews();
}

function updateCounter() {
    document.getElementById("chars").textContent = document.getElementById("review-text").value.length;
}

document.getElementById("review-text").oninput = updateCounter;
document.getElementById("review-btn").onclick = sendReview;
loadReviews();
