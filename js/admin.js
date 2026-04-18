document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.tab');
    const tableWrap = document.getElementById('tableWrap');
    const btnAdd = document.getElementById('btnAdd');

    let current = 'users';

    async function load(table) {
        current = table;
        const res = await fetch(`/Metromall/php/admin.php?action=get&table=${table}`, { credentials: 'include' });
        const rows = await res.json();
        render(table, rows);
    }

    function render(table, rows) {
        let html = '<table><thead><tr>';
        if (table === 'users') html += '<th>ID</th><th>Имя</th><th>Email</th><th>Действия</th>';
        else html += '<th>ID</th><th>User ID</th><th>Store</th><th>Category</th><th>Действия</th>';
        html += '</tr></thead><tbody>';

        rows.forEach(r => {
            html += '<tr>';
            if (table === 'users') {
                html += `
                    <td>${r.id}</td>
                    <td contenteditable data-field="name" data-id="${r.id}">${escape(r.name)}</td>
                    <td contenteditable data-field="email" data-id="${r.id}">${escape(r.email)}</td>
                    <td>
                        <button class="save" data-id="${r.id}">Сохранить</button>
                        <button class="del" data-id="${r.id}">Удалить</button>
                    </td>`;
            } else {
                html += `
                    <td>${r.id}</td>
                    <td contenteditable data-field="user_id" data-id="${r.id}">${escape(r.user_id)}</td>
                    <td contenteditable data-field="store" data-id="${r.id}">${escape(r.store)}</td>
                    <td contenteditable data-field="category" data-id="${r.id}">${escape(r.category)}</td>
                    <td>
                        <button class="save" data-id="${r.id}">Сохранить</button>
                        <button class="del" data-id="${r.id}">Удалить</button>
                    </td>`;
            }
            html += '</tr>';
        });

        html += '</tbody></table>';
        tableWrap.innerHTML = html;

        document.querySelectorAll('.del').forEach(btn =>
            btn.onclick = async () => {
                if (!confirm('Удалить запись?')) return;
                await fetch(`/Metromall/php/admin.php?action=delete&table=${current}&id=${btn.dataset.id}`);
                load(current);
            }
        );

        document.querySelectorAll('.save').forEach(btn =>
            btn.onclick = async () => {
                const id = btn.dataset.id;
                const row = btn.closest('tr');
                const cells = row.querySelectorAll('[contenteditable]');
                const payload = { id };
                cells.forEach(c => payload[c.dataset.field] = c.textContent.trim());

                await fetch(`/Metromall/php/admin.php?action=update&table=${current}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                load(current);
            }
        );
    }

    function escape(str) {
        return (str || '').replace(/[&<>"']/g, m =>
            ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[m])
        );
    }

    btnAdd.onclick = async () => {
        if (current === 'users') {
            const name = prompt("Имя:");
            const email = prompt("Email:");
            const pass = prompt("Пароль:");
            if (!name || !email || !pass) return;

            await fetch(`/Metromall/php/admin.php?action=create&table=users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password: pass })
            });
        } else {
            const user_id = prompt("User ID:");
            const store = prompt("Store:");
            const category = prompt("Category:");

            await fetch(`/Metromall/php/admin.php?action=create&table=subscriptions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id, store, category })
            });
        }

        load(current);
    };

    tabs.forEach(t => t.onclick = () => {
        tabs.forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        load(t.dataset.table);
    });

    load('users');
});
