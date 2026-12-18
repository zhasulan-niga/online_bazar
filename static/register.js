async function register() {
    const value = (id) => document.getElementById(id).value;

    const response = await fetch("/api/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: value("username"),
            password: value("password"),
            role: value("role"),
            first_name: value("first_name"),
            last_name: value("last_name"),
        })
    });
    const data = await response.json();

    if (!response.ok) {
        toast(data.detail, "error");
        return;
    }
    toast("🎉 " + data.message);
    setTimeout(() => { location.href = "/static/login.html"; }, 1500);
}

document.getElementById("register-btn").onclick = register;
