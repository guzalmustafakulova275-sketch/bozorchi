if (!getToken()) window.location.href = 'index.html';

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
};

const user = JSON.parse(localStorage.getItem('user') || '{}');
if (user.firstName) {
  const el = document.getElementById('sidebar-user-name');
  if (el) el.textContent = user.firstName + ' ' + (user.lastName || '');
}

// ─── Toast notification ───────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = `fixed top-5 right-5 z-[9999] px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-semibold flex items-center gap-2 transition-all duration-300 ${type === 'success' ? 'bg-primary' : 'bg-red-500'}`;
  t.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// ─── Load customers ───────────────────────────────────────────────────────────
async function loadCustomers() {
  const tbody = document.getElementById('customersTableBody');
  tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-gray-500">Yuklanmoqda...</td></tr>';
  const { ok, data } = await fetchAPI('/customers');

  if (ok && data.success) {
    const customers = data.data;
    if (customers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-gray-500 font-medium">Hech qanday mijoz yo\'q</td></tr>';
      return;
    }

    tbody.innerHTML = customers.map(c => `
      <tr class="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
        <td class="py-4 px-2">
          <div class="flex items-center gap-3">
            <div class="h-9 w-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-sm border border-primary/20">${(c.firstName||'?')[0].toUpperCase()}</div>
            <div>
              <p class="font-semibold text-white">${c.firstName} ${c.lastName || ''}</p>
              <p class="text-xs text-gray-500">${c.loyaltyPoints || 0} ball</p>
            </div>
          </div>
        </td>
        <td class="py-4 px-2 text-gray-300">${c.phone}</td>
        <td class="py-4 px-2 text-gray-400 text-sm">${c.address || '-'}</td>
        <td class="py-4 px-2"><span class="px-2 py-1 bg-green-500/10 text-green-400 rounded-lg font-bold text-xs border border-green-500/20">Faol</span></td>
        <td class="py-4 px-2 text-right flex items-center justify-end gap-1">
          <button onclick="openEditCustomer(${c.id},'${c.firstName}','${(c.lastName||'')}','${c.phone}')" class="text-gray-400 hover:text-primary p-2 transition-colors rounded-lg hover:bg-primary/10"><i class="fas fa-edit"></i></button>
          <button onclick="deleteCustomer(${c.id})" class="text-gray-400 hover:text-red-400 p-2 transition-colors rounded-lg hover:bg-red-400/10"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

// ─── Edit customer ────────────────────────────────────────────────────────────
function openEditCustomer(id, firstName, lastName, phone) {
  document.getElementById('editCustId').value = id;
  document.getElementById('editCFirstName').value = firstName;
  document.getElementById('editCLastName').value = lastName;
  document.getElementById('editCPhone').value = phone;
  document.getElementById('editCustomerModal').classList.remove('hidden');
}

document.getElementById('editCustomerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('updateCustomerBtn');
  const id = document.getElementById('editCustId').value;
  const errorBox = document.getElementById('editFormError');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Kuting...';
  errorBox.classList.add('hidden');

  const payload = {
    firstName: document.getElementById('editCFirstName').value,
    lastName: document.getElementById('editCLastName').value || undefined,
    phone: document.getElementById('editCPhone').value
  };

  const { ok, data } = await fetchAPI(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    document.getElementById('editCustomerModal').classList.add('hidden');
    showToast("Mijoz ma'lumotlari yangilandi!");
    loadCustomers();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

// ─── Delete customer ──────────────────────────────────────────────────────────
async function deleteCustomer(id) {
  if (!confirm("Bu mijozni o'chirishni tasdiqlaysizmi?")) return;
  const { ok, data } = await fetchAPI(`/customers/${id}`, { method: 'DELETE' });
  if (ok && data.success) {
    showToast("Mijoz o'chirildi");
    loadCustomers();
  } else {
    showToast(data.message || "O'chirishda xatolik", 'error');
  }
}

// ─── Add customer form ────────────────────────────────────────────────────────
document.getElementById('addCustomerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveCustomerBtn');
  const errorBox = document.getElementById('formError');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Kuting...';
  errorBox.classList.add('hidden');

  const payload = {
    firstName: document.getElementById('cFirstName').value,
    lastName: document.getElementById('cLastName').value || undefined,
    phone: document.getElementById('cPhone').value
  };

  const { ok, data } = await fetchAPI('/customers', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    document.getElementById('addCustomerModal').classList.add('hidden');
    document.getElementById('addCustomerForm').reset();
    showToast('Yangi mijoz qo\'shildi!');
    loadCustomers();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

document.addEventListener('DOMContentLoaded', loadCustomers);
