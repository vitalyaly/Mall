document.addEventListener("DOMContentLoaded", () => {

    const logoutBtn = document.querySelector("#logoutBtn");
    const loginBtn = document.querySelector("#loginBtn");
    const adminLink = document.querySelector("#adminPanelLink");

    const user = JSON.parse(localStorage.getItem("user"));

    if (user) {
        // если логин есть — показываем выход
        loginBtn.style.display = "none";
        logoutBtn.style.display = "block";

        // если почта admin → показать админку
        if (user.email === "admin@gmail.com") {
            adminLink.style.display = "inline-block";
        }
    } else {
        loginBtn.style.display = "block";
        logoutBtn.style.display = "none";
        adminLink.style.display = "none";
    }

    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("user");
        location.reload();
    });
});
