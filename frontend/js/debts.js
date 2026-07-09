if (!getToken()) window.location.href = 'login.html';

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
};

const user = JSON.parse(localStorage.getItem('user') || '{}');
if(user.firstName) {
  const el = document.getElementById('sidebar-user-name');
  if(el) el.textContent = user.firstName + ' ' + (user.lastName || '');
}

async function loadDebts() {
  const tbody = document.getElementById('debtsTableBody');
  const { ok, data } = await fetchAPI('/debts');
  
  if (ok && data.success) {
    const debts = data.data;
    if (debts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-gray-500 font-medium">Hech qanday qarz yo\'q</td></tr>';
      return;
    }
    
    tbody.innerHTML = debts.map(d => {
      const statusBadge = d.status === 'PAID' 
        ? `<span class="px-2 py-1 bg-green-50 text-green-600 rounded-lg font-bold text-xs">To'langan</span>`
        : `<span class="px-2 py-1 bg-red-50 text-red-600 rounded-lg font-bold text-xs">To'lanmagan</span>`;
      
      const customerName = d.customer ? `${d.customer.firstName} ${d.customer.lastName || ''}` : 'Noma\'lum';
      const date = new Date(d.createdAt).toLocaleDateString();

      return `
      <tr class="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
        <td class="py-4 px-2">
          <p class="font-bold text-gray-900">${customerName}</p>
        </td>
        <td class="py-4 px-2 font-semibold text-gray-800">${d.amount.toLocaleString()} uzs</td>
        <td class="py-4 px-2 text-gray-500 text-sm">${date}</td>
        <td class="py-4 px-2">${statusBadge}</td>
        <td class="py-4 px-2 text-right">
          ${d.status !== 'PAID' ? `<button class="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-bold text-xs hover:bg-indigo-100 transition-colors">To'lash</button>` : ''}
        </td>
      </tr>
      `;
    }).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.addEventListener('DOMContentLoaded', loadDebts);
