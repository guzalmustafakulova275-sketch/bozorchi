if (!getToken()) window.location.href = 'login.html';

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
};

const user = JSON.parse(localStorage.getItem('user') || '{}');
if (user.firstName) {
  const el = document.getElementById('sidebar-user-name');
  if (el) el.textContent = user.firstName + ' ' + (user.lastName || '');
}

// ─── Load & render debts ─────────────────────────────────────────────────────
async function loadDebts() {
  const tbody = document.getElementById('debtsTableBody');
  const { ok, data } = await fetchAPI('/debts');

  if (ok && data.success) {
    const debts = data.data;

    // Stats
    let total = 0, unpaid = 0, paid = 0;
    debts.forEach(d => {
      const amt = parseFloat(d.amount);
      total += amt;
      if (d.status === 'PAID') paid++;
      else unpaid++;
    });
    document.getElementById('stat-total').textContent = total.toLocaleString();
    document.getElementById('stat-unpaid').textContent = unpaid;
    document.getElementById('stat-paid').textContent = paid;

    if (debts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="py-10 text-center text-gray-500 font-medium">Hech qanday qarz yo\'q</td></tr>';
      return;
    }

    tbody.innerHTML = debts.map(d => {
      const isPaid = d.status === 'PAID';
      const isPartial = d.status === 'PARTIAL';

      const statusBadge = isPaid
        ? `<span class="px-2 py-1 bg-green-500/15 text-green-400 rounded-lg font-bold text-xs">To'langan</span>`
        : isPartial
        ? `<span class="px-2 py-1 bg-yellow-500/15 text-yellow-400 rounded-lg font-bold text-xs">Qisman</span>`
        : `<span class="px-2 py-1 bg-red-500/15 text-red-400 rounded-lg font-bold text-xs">To'lanmagan</span>`;

      const customerName = d.customer ? `${d.customer.firstName} ${d.customer.lastName || ''}` : 'Noma\'lum';
      const phone = d.customer?.phone || '-';
      const date = new Date(d.createdAt).toLocaleDateString('uz-UZ');
      const dueDate = d.dueDate ? new Date(d.dueDate).toLocaleDateString('uz-UZ') : '—';

      return `
      <tr class="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
        <td class="py-4 px-2"><p class="font-bold text-white">${customerName}</p><p class="text-xs text-gray-500 mt-0.5">${date}</p></td>
        <td class="py-4 px-2 text-gray-400 text-sm">${phone}</td>
        <td class="py-4 px-2 font-bold text-white">${parseFloat(d.amount).toLocaleString()} <span class="text-gray-500 font-normal text-xs">uzs</span></td>
        <td class="py-4 px-2 text-gray-400 text-sm">${dueDate}</td>
        <td class="py-4 px-2">${statusBadge}</td>
        <td class="py-4 px-2 text-right">
          ${!isPaid ? `<button onclick="openPayModal(${d.id}, '${customerName}', ${parseFloat(d.amount)})" class="px-3 py-1.5 bg-primary/20 text-primary rounded-lg font-bold text-xs hover:bg-primary/30 transition-colors"><i class="fas fa-check mr-1"></i>To'lash</button>` : ''}
        </td>
      </tr>`;
    }).join('');
  } else {
    document.getElementById('debtsTableBody').innerHTML =
      '<tr><td colspan="6" class="py-4 text-center text-red-400">Ma\'lumot yuklanmadi</td></tr>';
  }
}

// ─── Add Debt Modal ───────────────────────────────────────────────────────────
async function openAddDebtModal() {
  // Load customers into select
  const select = document.getElementById('debtCustomerId');
  select.innerHTML = '<option value="">— Mijozni tanlang —</option>';

  const { ok, data } = await fetchAPI('/customers');
  if (ok && data.success) {
    data.data.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.firstName} ${c.lastName || ''} (${c.phone})`;
      select.appendChild(opt);
    });
  }

  document.getElementById('addDebtModal').classList.remove('hidden');
}

function closeAddDebtModal() {
  document.getElementById('addDebtModal').classList.add('hidden');
  document.getElementById('addDebtForm').reset();
  document.getElementById('debtFormError').classList.add('hidden');
}

document.getElementById('addDebtForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveDebtBtn');
  const errorBox = document.getElementById('debtFormError');

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Saqlanmoqda...';
  errorBox.classList.add('hidden');

  const customerId = Number(document.getElementById('debtCustomerId').value);
  const amount = Number(document.getElementById('debtAmount').value);
  const dueDateVal = document.getElementById('debtDueDate').value;

  if (!customerId) {
    errorBox.textContent = 'Iltimos, mijozni tanlang!';
    errorBox.classList.remove('hidden');
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-save mr-1"></i> Saqlash';
    return;
  }

  const payload = { customerId, amount, dueDate: dueDateVal || undefined };

  const { ok, data } = await fetchAPI('/debts', { method: 'POST', body: JSON.stringify(payload) });

  if (ok && data.success) {
    closeAddDebtModal();
    loadDebts();
  } else {
    errorBox.textContent = data.message || 'Xatolik yuz berdi!';
    errorBox.classList.remove('hidden');
  }

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-save mr-1"></i> Saqlash';
});

// ─── Pay Debt Modal ───────────────────────────────────────────────────────────
function openPayModal(debtId, customerName, totalAmount) {
  document.getElementById('payDebtId').value = debtId;
  document.getElementById('payDebtInfo').innerHTML =
    `<p class="font-semibold text-white mb-1">${customerName}</p>
     <p>Jami qarz: <span class="font-bold text-red-400">${totalAmount.toLocaleString()} uzs</span></p>`;
  document.getElementById('payAmount').value = '';
  document.getElementById('payFormError').classList.add('hidden');
  document.getElementById('payDebtModal').classList.remove('hidden');
}

function closePayDebtModal() {
  document.getElementById('payDebtModal').classList.add('hidden');
}

document.getElementById('payDebtForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('payDebtBtn');
  const errorBox = document.getElementById('payFormError');
  const debtId = document.getElementById('payDebtId').value;
  const amount = Number(document.getElementById('payAmount').value);

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Qayta ishlanmoqda...';
  errorBox.classList.add('hidden');

  const { ok, data } = await fetchAPI(`/debts/${debtId}/pay`, {
    method: 'POST',
    body: JSON.stringify({ amount })
  });

  if (ok && data.success) {
    closePayDebtModal();
    loadDebts();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-check mr-1"></i> To\'lash';
});

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await refreshUserProfile();
  loadDebts();
});
