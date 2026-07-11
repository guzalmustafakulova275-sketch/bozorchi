if (!getToken()) window.location.href = 'login.html';

const user = JSON.parse(localStorage.getItem('user') || '{}');
if(user.firstName) {
  const el = document.getElementById('sidebar-user-name');
  if(el) el.textContent = user.firstName + ' ' + (user.lastName || '');
}

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
};

async function loadPayments() {
  const tbody = document.getElementById('paymentsTableBody');
  const { ok, data } = await fetchAPI('/payments');
  
  if (ok && data.success) {
    const payments = data.data;
    if (payments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="py-6 text-center text-gray-500 font-medium">To\'lov mavjud emas</td></tr>';
      return;
    }
    
    tbody.innerHTML = payments.map(p => {
      const isIncome = p.paymentType === 'CASH' || p.paymentType === 'CARD';
      const color = isIncome ? 'text-primary' : 'text-primary'; // simplifying for MVP
      const date = new Date(p.createdAt).toLocaleString();
      return `
      <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
        <td class="py-4 px-2 text-gray-400 text-sm">${date}</td>
        <td class="py-4 px-2 text-white font-medium">To'lov qabul qilindi</td>
        <td class="py-4 px-2 font-bold ${color}">${parseFloat(p.amount).toLocaleString()} uzs</td>
        <td class="py-4 px-2 text-gray-400 text-sm">${p.paymentType}</td>
      </tr>
    `}).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="4" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.addEventListener('DOMContentLoaded', loadPayments);
