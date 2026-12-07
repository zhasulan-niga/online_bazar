async function register() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value; 
    const first_name = document.getElementById("first_name").value;
    const last_name = document.getElementById("last_name").value;

    const response = await fetch ("/api/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({username: username, password: password,
             role: role, first_name: first_name, last_name: last_name})

    });
    const data = await response.json();
    if(response.ok) {
        location.href = "/static/login.html"
    } else {
        alert(data.detail)
    }
}

document.getElementById("register-btn").onclick = register;

