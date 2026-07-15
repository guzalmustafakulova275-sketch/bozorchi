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

// ─── Load & render debts ──────────────────────────────────────────────────────
async function loadDebts() {
  const tbody = document.getElementById('debtsTableBody');
  const { ok, data } = await fetchAPI('/debts');

  if (ok && data.success) {
    const debts = data.data;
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
      const isPaid    = d.status === 'PAID';
      const isPartial = d.status === 'PARTIAL';
      const statusBadge = isPaid
        ? '<span class="px-2 py-1 bg-green-500/15 text-green-400 rounded-lg font-bold text-xs">To\'langan</span>'
        : isPartial
        ? '<span class="px-2 py-1 bg-yellow-500/15 text-yellow-400 rounded-lg font-bold text-xs">Qisman</span>'
        : '<span class="px-2 py-1 bg-red-500/15 text-red-400 rounded-lg font-bold text-xs">To\'lanmagan</span>';
      const cn  = d.customer ? (d.customer.firstName + ' ' + (d.customer.lastName || '')).trim() : 'Noma\'lum';
      const ph  = (d.customer && d.customer.phone) ? d.customer.phone : '-';
      const dt  = new Date(d.createdAt).toLocaleDateString('uz-UZ');
      const due = d.dueDate ? new Date(d.dueDate).toLocaleDateString('uz-UZ') : '\u2014';
      const payBtn = !isPaid
        ? '<button onclick="openPayModal(' + d.id + ',\'' + cn.replace(/'/g, '') + '\',' + parseFloat(d.amount) + ')" class="px-3 py-1.5 bg-primary/20 text-primary rounded-lg font-bold text-xs hover:bg-primary/30 transition-colors"><i class="fas fa-check mr-1"></i>To\'lash</button>'
        : '';
      return '<tr class="border-b border-white/5 hover:bg-white/[0.02] transition-colors">' +
        '<td class="py-4 px-2"><p class="font-bold text-white">' + cn + '</p><p class="text-xs text-gray-500 mt-0.5">' + dt + '</p></td>' +
        '<td class="py-4 px-2 text-gray-400 text-sm">' + ph + '</td>' +
        '<td class="py-4 px-2 font-bold text-white">' + parseFloat(d.amount).toLocaleString() + ' <span class="text-gray-500 font-normal text-xs">uzs</span></td>' +
        '<td class="py-4 px-2 text-gray-400 text-sm">' + due + '</td>' +
        '<td class="py-4 px-2">' + statusBadge + '</td>' +
        '<td class="py-4 px-2 text-right">' + payBtn + '</td>' +
        '</tr>';
    }).join('');
  } else {
    document.getElementById('debtsTableBody').innerHTML =
      '<tr><td colspan="6" class="py-4 text-center text-red-400">Ma\'lumot yuklanmadi</td></tr>';
  }
}

// ─── Add Debt Modal ───────────────────────────────────────────────────────────
async function openAddDebtModal() {
  const select = document.getElementById('debtCustomerId');
  select.innerHTML = '<option value="">\u2014 Mijozni tanlang \u2014</option>';
  const { ok, data } = await fetchAPI('/customers');
  if (ok && data.success) {
    data.data.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.firstName + ' ' + (c.lastName || '') + ' (' + c.phone + ')';
      select.appendChild(opt);
    });
  }
  document.getElementById('addDebtModal').classList.remove('hidden');
}

function closeAddDebtModal() {
  document.getElementById('addDebtModal').classList.add('hidden');
  document.getElementById('addDebtForm').reset();
  document.getElementById('debtFormError').classList.add('hidden');
  if (_noAppMode) toggleNoAppMode();
}

let _noAppMode = false;
window.toggleNoAppMode = function() {
  _noAppMode = !_noAppMode;
  const section = document.getElementById('noAppSection');
  const btn = document.getElementById('saveDebtBtn');
  const select = document.getElementById('debtCustomerId');
  
  if (_noAppMode) {
    section.classList.remove('hidden');
    select.required = false;
    select.disabled = true;
    select.value = '';
    btn.innerHTML = '<i class="fas fa-save"></i> To\'g\'ridan-to\'g\'ri saqlash';
    btn.className = 'w-full bg-orange-500 text-white font-bold rounded-xl py-3.5 hover:bg-orange-600 transition-all shadow-md mt-2 flex items-center justify-center gap-2';
  } else {
    section.classList.add('hidden');
    select.required = true;
    select.disabled = false;
    btn.innerHTML = '<i class="fas fa-qrcode"></i> QR Kod ko\'rsatish';
    btn.className = 'w-full bg-primary text-white font-bold rounded-xl py-3.5 hover:bg-secondary transition-all shadow-md mt-2 flex items-center justify-center gap-2';
  }
}

// ─── Pending payload — QR tasdiqlangandan keyin saqlanadi ────────────────────
let _pendingDebtPayload = null;

document.getElementById('addDebtForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorBox = document.getElementById('debtFormError');
  errorBox.classList.add('hidden');

  const amount     = Number(document.getElementById('debtAmount').value);
  const dueDateVal = document.getElementById('debtDueDate').value;

  if (_noAppMode) {
    const phone = document.getElementById('noAppPhone').value.trim();
    if (!phone) {
      errorBox.textContent = 'Iltimos, telefon raqamini kiriting!';
      errorBox.classList.remove('hidden');
      return;
    }

    const btn = document.getElementById('saveDebtBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Saqlanmoqda...';

    let customerIdToUse = null;
    const { ok: okFind, data: dataFind } = await fetchAPI('/customers/by-phone/' + encodeURIComponent(phone));
    if (okFind && dataFind.success) {
      customerIdToUse = dataFind.data.id;
    } else {
      const { ok: okCreate, data: dataCreate } = await fetchAPI('/customers', {
        method: 'POST',
        body: JSON.stringify({ firstName: 'Mijoz', phone: phone })
      });
      if (okCreate && dataCreate.success) {
        customerIdToUse = dataCreate.data.id;
      } else {
        errorBox.textContent = 'Mijozni yaratishda xatolik!';
        errorBox.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> To\'g\'ridan-to\'g\'ri saqlash';
        return;
      }
    }

    const { ok: okDebt, data: dataDebt } = await fetchAPI('/debts', {
      method: 'POST',
      body: JSON.stringify({ customerId: customerIdToUse, amount, dueDate: dueDateVal || undefined })
    });

    if (okDebt && dataDebt.success) {
      closeAddDebtModal();
      loadDebts();
    } else {
      errorBox.textContent = (dataDebt && dataDebt.message) ? dataDebt.message : 'Qarzni saqlashda xatolik!';
      errorBox.classList.remove('hidden');
    }
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-save"></i> To\'g\'ridan-to\'g\'ri saqlash';
    return;
  }

  const customerId = Number(document.getElementById('debtCustomerId').value);
  if (!customerId) {
    errorBox.textContent = 'Iltimos, mijozni tanlang!';
    errorBox.classList.remove('hidden');
    return;
  }

  const sel           = document.getElementById('debtCustomerId');
  const customerLabel = sel.options[sel.selectedIndex].textContent;
  const customerName  = customerLabel.split('(')[0].trim();

  _pendingDebtPayload = { customerId, amount, dueDate: dueDateVal || undefined };

  document.getElementById('addDebtModal').classList.add('hidden');
  openQrModal(customerName, amount, dueDateVal);
});

// ─── QR Code Modal ────────────────────────────────────────────────────────────
function openQrModal(customerName, amount, dueDate) {
  const cuCheck = JSON.parse(localStorage.getItem('user') || '{}');
  if (!cuCheck.shopId) {
    document.getElementById('addDebtModal').classList.remove('hidden');
    const eb = document.getElementById('debtFormError');
    eb.textContent = 'Do\'kon ma\'lumoti topilmadi. Sahifani qayta yuklab ko\'ring.';
    eb.classList.remove('hidden');
    return;
  }
  document.getElementById('qrCustomerName').textContent = customerName;
  document.getElementById('qrAmount').textContent       = Number(amount).toLocaleString() + ' UZS';
  document.getElementById('qrDate').textContent         = new Date().toLocaleDateString('uz-UZ');

  const dueDateRow = document.getElementById('qrDueDateRow');
  if (dueDate) {
    document.getElementById('qrDueDate').textContent = new Date(dueDate).toLocaleDateString('uz-UZ');
    dueDateRow.classList.remove('hidden');
  } else {
    dueDateRow.classList.add('hidden');
  }

  const cu       = JSON.parse(localStorage.getItem('user') || '{}');
  const shopName = cu.shopName || ((cu.firstName || 'Bozorchi') + ' do\'koni');

  const qrPayload = JSON.stringify({
    action: 'confirm_debt',
    shopId: cu.shopId,
    customerId: _pendingDebtPayload.customerId,
    shopName: shopName,
    amount: amount,
    dueDate: dueDate || null
  });

  const canvas = document.getElementById('qrCodeCanvas');
  canvas.innerHTML = '';
  new QRCode(canvas, {
    text: qrPayload,
    width: 200,
    height: 200,
    colorDark: '#052910',
    colorLight: '#FFFFFF',
    correctLevel: QRCode.CorrectLevel.M
  });

  const btn    = document.getElementById('confirmSaveDebtBtn');
  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-check-circle"></i> Qarz yozildi \u2014 Saqlash';

  document.getElementById('qrConfirmModal').classList.remove('hidden');
}

function closeQrModal() {
  document.getElementById('qrConfirmModal').classList.add('hidden');
  document.getElementById('addDebtModal').classList.remove('hidden');
}

// 2-qadam: Do'konchi "Qarz yozildi" tugmasini bosadi → bazaga yoziladi
async function confirmSaveDebt() {
  if (!_pendingDebtPayload) return;
  const btn     = document.getElementById('confirmSaveDebtBtn');
  btn.disabled  = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Saqlanmoqda...';

  const { ok, data } = await fetchAPI('/debts', {
    method: 'POST',
    body: JSON.stringify(_pendingDebtPayload)
  });

  if (ok && data.success) {
    _pendingDebtPayload = null;
    document.getElementById('qrConfirmModal').classList.add('hidden');
    document.getElementById('addDebtForm').reset();
    loadDebts();
  } else {
    btn.disabled  = false;
    btn.innerHTML = '<i class="fas fa-check-circle"></i> Qarz yozildi \u2014 Saqlash';
    document.getElementById('qrConfirmModal').classList.add('hidden');
    document.getElementById('addDebtModal').classList.remove('hidden');
    const eb = document.getElementById('debtFormError');
    eb.textContent = (data && data.message) ? data.message : 'Xatolik yuz berdi!';
    eb.classList.remove('hidden');
  }
}

// ─── Pay Debt Modal ───────────────────────────────────────────────────────────
function openPayModal(debtId, customerName, totalAmount) {
  document.getElementById('payDebtId').value = debtId;
  document.getElementById('payDebtInfo').innerHTML =
    '<p class="font-semibold text-white mb-1">' + customerName + '</p>' +
    '<p>Jami qarz: <span class="font-bold text-red-400">' + Number(totalAmount).toLocaleString() + ' uzs</span></p>';
  document.getElementById('payAmount').value = '';
  document.getElementById('payFormError').classList.add('hidden');
  document.getElementById('payDebtModal').classList.remove('hidden');
}

function closePayDebtModal() {
  document.getElementById('payDebtModal').classList.add('hidden');
}

document.getElementById('payDebtForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn      = document.getElementById('payDebtBtn');
  const errorBox = document.getElementById('payFormError');
  const debtId   = document.getElementById('payDebtId').value;
  const amount   = Number(document.getElementById('payAmount').value);

  btn.disabled  = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Qayta ishlanmoqda...';
  errorBox.classList.add('hidden');

  const { ok, data } = await fetchAPI('/debts/' + debtId + '/pay', {
    method: 'POST',
    body: JSON.stringify({ amount })
  });

  if (ok && data.success) {
    closePayDebtModal();
    loadDebts();
  } else {
    errorBox.textContent = (data && data.message) ? data.message : 'Xatolik!';
    errorBox.classList.remove('hidden');
  }

  btn.disabled  = false;
  btn.innerHTML = '<i class="fas fa-check mr-1"></i> To\'lash';
});

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await refreshUserProfile();
  loadDebts();
});
