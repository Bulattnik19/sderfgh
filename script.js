(() => {
    "use strict";

    const SESSION_KEY = "technoservice_demo_admin";
    const REQUESTS_KEY = "technoservice_demo_requests";

    const DEMO_LOGIN = "admin";
    const DEMO_PASSWORD = "admin123";

    const STATUS_LABELS = {
        new: "Новая",
        in_progress: "В работе",
        done: "Выполнена"
    };

    const DEMO_REQUESTS = [
        {
            id: 1,
            fullName: "Иван Петров",
            login: "ivan.petrov",
            description: "Не включается ноутбук. Индикатор питания мигает.",
            status: "new",
            createdAt: "2025-03-08T10:30:00"
        },
        {
            id: 2,
            fullName: "Мария Смирнова",
            login: "m.smirnova",
            description: "Нужно заменить экран на смартфоне.",
            status: "in_progress",
            createdAt: "2025-03-07T15:20:00"
        },
        {
            id: 3,
            fullName: "Алексей Иванов",
            login: "alex.ivanov",
            description: "Компьютер перегревается во время работы.",
            status: "done",
            createdAt: "2025-03-06T09:00:00"
        },
        {
            id: 4,
            fullName: "Ольга Соколова",
            login: "olga.s",
            description: "Принтер печатает полосами, нужна диагностика.",
            status: "new",
            createdAt: "2025-03-09T12:10:00"
        },
        {
            id: 5,
            fullName: "Дмитрий Кузнецов",
            login: "dkuznetsov",
            description: "Нужно проверить внешний жёсткий диск.",
            status: "in_progress",
            createdAt: "2025-03-09T09:45:00"
        },
        {
            id: 6,
            fullName: "Елена Морозова",
            login: "elena.m",
            description: "Телефон быстро разряжается и нагревается.",
            status: "new",
            createdAt: "2025-03-10T08:20:00"
        },
        {
            id: 7,
            fullName: "Сергей Волков",
            login: "s.volkov",
            description: "Не работает подключение к домашней Wi-Fi сети.",
            status: "done",
            createdAt: "2025-03-05T16:00:00"
        },
        {
            id: 8,
            fullName: "Анна Крылова",
            login: "anna.k",
            description: "Нужна установка и настройка офисных программ.",
            status: "in_progress",
            createdAt: "2025-03-10T11:15:00"
        },
        {
            id: 9,
            fullName: "Павел Орлов",
            login: "p.orlov",
            description: "Клавиатура ноутбука залипает на нескольких клавишах.",
            status: "new",
            createdAt: "2025-03-11T13:40:00"
        },
        {
            id: 10,
            fullName: "Наталья Белова",
            login: "n.belova",
            description: "Монитор не показывает изображение.",
            status: "done",
            createdAt: "2025-03-04T14:25:00"
        }
    ];

    function readSession() {
        try {
            return sessionStorage.getItem(SESSION_KEY) === "active";
        } catch {
            return new URLSearchParams(window.location.search).get("demo") === "1";
        }
    }

    function writeSession() {
        try {
            sessionStorage.setItem(SESSION_KEY, "active");
            return true;
        } catch {
            // Резервный режим для браузеров, запрещающих хранилище
            // при открытии страницы через file://.
            return false;
        }
    }

    function clearSession() {
        try {
            sessionStorage.removeItem(SESSION_KEY);
        } catch {
            // Хранилище может быть недоступно в локальном режиме.
        }
    }

    function loadRequests() {
        try {
            const saved = localStorage.getItem(REQUESTS_KEY);

            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) return parsed;
            }

            localStorage.setItem(
                REQUESTS_KEY,
                JSON.stringify(DEMO_REQUESTS)
            );
        } catch {
            // Если хранилище недоступно, показываем примеры без сохранения.
        }

        return DEMO_REQUESTS.map(request => ({ ...request }));
    }

    function saveRequests(requests) {
        try {
            localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
            return true;
        } catch {
            return false;
        }
    }

    function initLoginPage() {
        const form = document.querySelector("#loginForm");
        if (!form) return false;

        if (readSession()) {
            window.location.replace("admin.html");
            return true;
        }

        form.addEventListener("submit", event => {
            event.preventDefault();

            const login = form.elements.login.value.trim();
            const password = form.elements.password.value;
            const error = document.querySelector("#loginError");

            if (login !== DEMO_LOGIN || password !== DEMO_PASSWORD) {
                error.textContent = "Неверный логин или пароль.";
                error.hidden = false;
                return;
            }

            error.hidden = true;

            if (writeSession()) {
                window.location.href = "admin.html";
            } else {
                // Запасной переход для локального открытия файлов.
                window.location.href = "admin.html?demo=1";
            }
        });

        return true;
    }

    function initAdminPage() {
        const container = document.querySelector("#adminRequests");
        if (!container) return false;

        if (!readSession()) {
            window.location.replace("auth.html");
            return true;
        }

        // Убираем резервный параметр из адреса после проверки входа.
        if (window.location.search.includes("demo=1")) {
            window.history.replaceState({}, "", window.location.pathname);
        }

        const filter = document.querySelector("#statusFilter");
        const adminName = document.querySelector("#adminName");
        const logoutButton = document.querySelector("#logoutButton");
        let requests = loadRequests();

        adminName.textContent = "Администратор";

        function createCard(request) {
            const card = document.createElement("article");
            card.className = "request-card";

            const top = document.createElement("div");
            top.className = "card-top";

            const number = document.createElement("span");
            number.className = "request-number";
            number.textContent = `Заявка #${request.id}`;

            const badge = document.createElement("span");
            badge.className = `status ${request.status}`;
            badge.textContent = STATUS_LABELS[request.status] || request.status;

            top.append(number, badge);

            const title = document.createElement("h2");
            title.append(document.createTextNode(`${request.fullName} `));

            const login = document.createElement("small");
            login.textContent = `(${request.login})`;
            title.append(login);

            const description = document.createElement("p");
            description.className = "description";
            description.textContent = request.description;

            const time = document.createElement("time");
            time.dateTime = request.createdAt;

            const date = new Date(request.createdAt);
            time.textContent = Number.isNaN(date.getTime())
                ? request.createdAt
                : new Intl.DateTimeFormat("ru-RU", {
                    dateStyle: "medium",
                    timeStyle: "short"
                }).format(date);

            const form = document.createElement("form");
            form.className = "status-form";
            form.dataset.requestId = String(request.id);

            const select = document.createElement("select");
            select.name = "status";
            select.setAttribute("aria-label", "Статус заявки");

            for (const [value, label] of Object.entries(STATUS_LABELS)) {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                option.selected = request.status === value;
                select.append(option);
            }

            const button = document.createElement("button");
            button.className = "btn";
            button.type = "submit";
            button.textContent = "Сохранить";

            form.append(select, button);
            card.append(top, title, description, time, form);

            return card;
        }

        function render() {
            const selectedStatus = filter.value;
            const visible = requests
                .filter(request =>
                    selectedStatus === "all" ||
                    request.status === selectedStatus
                )
                .sort((a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
                );

            container.replaceChildren();

            if (visible.length === 0) {
                const empty = document.createElement("div");
                empty.className = "empty-state";
                empty.textContent = "Заявок с таким статусом пока нет.";
                container.append(empty);
                return;
            }

            for (const request of visible) {
                container.append(createCard(request));
            }
        }

        filter.addEventListener("change", render);

        container.addEventListener("submit", event => {
            const form = event.target.closest(".status-form");
            if (!form) return;

            event.preventDefault();

            const request = requests.find(
                item => item.id === Number(form.dataset.requestId)
            );

            const newStatus = form.elements.status.value;
            if (!request || !Object.hasOwn(STATUS_LABELS, newStatus)) return;

            request.status = newStatus;

            if (!saveRequests(requests)) {
                alert("Статус изменён на экране, но браузер не смог его сохранить.");
            }

            render();
        });

        logoutButton.addEventListener("click", () => {
            clearSession();
            window.location.href = "auth.html";
        });

        render();
        return true;
    }

    if (!initLoginPage()) {
        initAdminPage();
    }
})();