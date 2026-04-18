document.addEventListener('DOMContentLoaded', () => {

    const API_URL = '../php/api.php';

    const authModal = document.getElementById('authModal');
    const modalClose = document.getElementById('modalClose');

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');

    const btnLogin = document.getElementById('btnLogin');
    const btnRegister = document.getElementById('btnRegister');
    const loginMessage = document.getElementById('loginMessage');
    const regMessage = document.getElementById('regMessage');

    const logoutBtn = document.getElementById('logoutBtn');

    function openModal() {
        authModal.style.display = 'flex';
    }
    function closeModal() {
        authModal.style.display = 'none';
    }

    modalClose.addEventListener('click', closeModal);
    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) closeModal();
    });

    tabLogin.onclick = () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    };
    tabRegister.onclick = () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    };

    function escapeHtml(str) {
        return str?.replace(/[&<>"']/g, m =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m])
        ) || '';
    }

    function isEmailValid(email) {
        return email.includes('@');
    }

    async function api(action, body = null) {
        const res = await fetch(`${API_URL}?action=${action}`, {
            method: body ? 'POST' : 'GET',
            credentials: 'same-origin',
            headers: body ? { 'Content-Type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : null
        });

        const text = await res.text();
        try {
            return JSON.parse(text);
        } catch {
            return { success: false, message: 'Ошибка ответа сервера' };
        }
    }

    function updateUI(userData) {
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        const subsList = document.getElementById('subscriptionsList');

        if (userData) {
            userName.textContent = escapeHtml(userData.user.name);
            userEmail.textContent = escapeHtml(userData.user.email);

            subsList.innerHTML = '';
            if (userData.subscriptions.length) {
                userData.subscriptions.forEach(s => {
                    subsList.innerHTML += `
                        <div class="sub-item">
                            <div class="store-name">${escapeHtml(s.store)}</div>
                            <div class="store-cat">${escapeHtml(s.category || '')}</div>
                        </div>`;
                });
            } else {
                subsList.innerHTML = '<div class="sub-item">У вас пока нет подписок</div>';
            }

            logoutBtn.querySelector('.store-name').textContent = 'Выйти';
            logoutBtn.querySelector('.icon').style.display = 'block';
        } else {
            userName.textContent = 'Гость';
            userEmail.textContent = '';
            subsList.innerHTML = '';

            logoutBtn.querySelector('.store-name').textContent = 'Войти';
            logoutBtn.querySelector('.icon').style.display = 'none';
        }
    }

    async function checkAuth() {
        const data = await api('profile');
        if (data.success) {
            closeModal();
            updateUI(data);
        } else {
            updateUI(null);
        }
    }

    btnLogin.onclick = async (e) => {
        e.preventDefault();
        loginMessage.textContent = '';

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) return loginMessage.textContent = 'Заполните все поля';
        if (!isEmailValid(email)) return loginMessage.textContent = 'Некорректный email';

        const data = await api('login', { email, password });

        if (data.success) {
            closeModal();
            checkAuth();
        } else loginMessage.textContent = data.message || 'Ошибка входа';
    };

    btnRegister.onclick = async (e) => {
        e.preventDefault();
        regMessage.textContent = '';

        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;

        if (!name || !email || !password) return regMessage.textContent = 'Заполните все поля';
        if (!isEmailValid(email)) return regMessage.textContent = 'Некорректный email';

        const data = await api('register', { name, email, password });

        if (data.success) {
            closeModal();
            checkAuth();
        } else regMessage.textContent = data.message || 'Ошибка регистрации';
    };

    logoutBtn.onclick = async () => {
        const text = logoutBtn.querySelector('.store-name').textContent;
        if (text === 'Войти') {
            openModal();
            return;
        }

        const data = await api('logout', {});
        if (data.success) {
            updateUI(null);
            openModal();
        }
    };

    checkAuth();
});
