// Поддержка: покупатель или продавец пишет менеджеру и видит ответы.

const SUPPORT_STATUSES = {
    open: {name: "Ждёт ответа", css: "pill-new"},
    answered: {name: "Есть ответ", css: "pill-received"},
    closed: {name: "Закрыто", css: "pill-shipping"},
};

// Карточка одного обращения (её же использует панель менеджера)
function supportCard(r, showAuthor) {
    const card = el("div", "panel ticket");
    const head = el("div", "ticket-head");
    head.appendChild(el("b", "", r.subject));
    const status = SUPPORT_STATUSES[r.status] || {name: r.status, css: "pill-new"};
    head.appendChild(el("span", "pill " + status.css, status.name));
    card.appendChild(head);

    let sub = niceDate(r.date) + " · №" + r.id;
    if (showAuthor) sub = r.username + " (" + (r.role === "seller" ? "продавец" : "покупатель") + ") · " + sub;
    card.appendChild(el("div", "row-sub", sub));
    card.appendChild(el("p", "ticket-text", r.message));

    if (r.answer) {
        const answer = el("div", "ticket-answer");
        answer.appendChild(el("b", "", "Ответ менеджера"));
        answer.appendChild(el("p", "", r.answer));
        card.appendChild(answer);
    }
    return card;
}

async function loadMyRequests() {
    const list = document.getElementById("support-list");
    const response = await fetch("/api/support/my");
    list.textContent = "";
    if (response.status === 401) {
        list.appendChild(emptyState("🔑", "Войдите, чтобы написать в поддержку"));
        return;
    }
    const requests = await readJson(response);
    if (!response.ok) {
        toast(requests.detail, "error");
        return;
    }
    if (requests.length === 0) {
        list.appendChild(emptyState("💌", "Обращений пока нет"));
        return;
    }
    for (const r of requests) list.appendChild(supportCard(r, false));
}

async function sendRequest() {
    const subject = document.getElementById("support-subject");
    const message = document.getElementById("support-message");
    const response = await fetch("/api/support", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({subject: subject.value, message: message.value})
    });
    const data = await readJson(response);
    if (!response.ok) {
        toast(response.status === 401 ? "Сначала войдите" : data.detail, "error");
        return;
    }
    toast("📨 " + data.message);
    subject.value = "";
    message.value = "";
    updateSupportCounter();
    loadMyRequests();
}

function updateSupportCounter() {
    document.getElementById("support-chars").textContent = document.getElementById("support-message").value.length;
}

if (document.getElementById("support-btn")) {
    document.getElementById("support-message").oninput = updateSupportCounter;
    document.getElementById("support-btn").onclick = sendRequest;
    loadMyRequests();
}
