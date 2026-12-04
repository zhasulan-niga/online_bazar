async function login () {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const response = await fetch("/api/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({username: username, password: password})
    });
    const data = await response.json();
    if(response.ok) {
        if (data.role === "seller") {
            location.href = "/static/seller.html"
        } else {
            location.href = "/static/products.html"
        }
    } else {
        alert(data.detail)
    }
}

document.getElementById("login-btn").onclick = login;