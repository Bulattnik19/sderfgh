import { APP_CONFIG } from "./config.js";

const DEMO_ADMIN = {
    login: "admin",
    password: "admin123",
    fullName: "Администратор"
};

const form = document.querySelector("#loginForm");
const errorMessage = document.querySelector("#loginError");

// Если пользователь уже вошёл в этой вкладке — открываем панель.
if (sessionStorage.getItem(APP_CONFIG.authKey)) {
    window.location.replace("admin.html");
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const login = form.elements.login.value.trim();
    const password = form.elements.password.value;
    const error = errorMessage;

    if (login === DEMO_ADMIN.login && password === DEMO_ADMIN.password) {
        sessionStorage.setItem(APP_CONFIG.authKey, DEMO_ADMIN.fullName);
        window.location.assign("admin.html");
        return;
    }

    error.textContent = "Неверный логин или пароль.";
    error.hidden = false;
});