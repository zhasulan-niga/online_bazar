async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const response = await fetch("/api/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({username: username, password: password})
    });
    const data = await response.json();

    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    location.href = data.role === "seller" ? "/static/seller.html" : "/static/products.html";
}

document.getElementById("login-btn").onclick = login;
// Enter в поле пароля тоже входит
document.getElementById("password").onkeydown = (e) => { if (e.key === "Enter") login(); };
