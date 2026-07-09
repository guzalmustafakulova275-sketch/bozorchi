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

async function loadCustomers() {
  const tbody = document.getElementById('customersTableBody');
  const { ok, data } = await fetchAPI('/customers');
  
  if (ok && data.success) {
    const customers = data.data;
    if (customers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-gray-500 font-medium">Hech qanday mijoz yo\'q</td></tr>';
      return;
    }
    
    tbody.innerHTML = customers.map(c => {
      // Simulate status badge based on debts (assuming default Toza)
      const statusBadge = `<span class="px-2 py-1 bg-green-50 text-green-600 rounded-lg font-bold text-xs">Toza</span>`;
      return `
      <tr class="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
        <td class="py-4 px-2">
          <p class="font-bold text-gray-900">${c.firstName} ${c.lastName || ''}</p>
        </td>
        <td class="py-4 px-2 font-medium text-gray-600">${c.phone}</td>
        <td class="py-4 px-2 text-gray-500 text-sm">${c.address || '-'}</td>
        <td class="py-4 px-2">${statusBadge}</td>
        <td class="py-4 px-2 text-right">
          <button class="text-gray-400 hover:text-indigo-600 p-2 transition-colors"><i class="fas fa-edit"></i></button>
        </td>
      </tr>
      `;
    }).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.getElementById('addCustomerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveCustomerBtn');
  const errorBox = document.getElementById('formError');
  
  btn.disabled = true;
  btn.innerHTML = 'Kuting...';
  errorBox.classList.add('hidden');
  
  const payload = {
    firstName: document.getElementById('cFirstName').value,
    lastName: document.getElementById('cLastName').value || undefined,
    phone: document.getElementById('cPhone').value,
    address: document.getElementById('cAddress').value || undefined
  };

  const { ok, data } = await fetchAPI('/customers', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    document.getElementById('addCustomerModal').classList.add('hidden');
    document.getElementById('addCustomerForm').reset();
    loadCustomers();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

document.addEventListener('DOMContentLoaded', loadCustomers);
