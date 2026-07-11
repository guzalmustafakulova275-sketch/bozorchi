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

async function loadProducts() {
  const tbody = document.getElementById('productsTableBody');
  const { ok, data } = await fetchAPI('/products');
  
  if (ok && data.success) {
    const products = data.data;
    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-gray-500 font-medium">Hech qanday mahsulot yo\'q</td></tr>';
      return;
    }
    
    tbody.innerHTML = products.map(p => `
      <tr class="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
        <td class="py-4 px-2">
          <p class="font-bold text-gray-900">${p.name}</p>
        </td>
        <td class="py-4 px-2 font-semibold text-gray-800">${parseFloat(p.price).toLocaleString()} uzs</td>
        <td class="py-4 px-2">
          <span class="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg font-bold text-xs">${p.stock} ta</span>
        </td>
        <td class="py-4 px-2 text-gray-500 font-mono text-xs">${p.barcode || '-'}</td>
        <td class="py-4 px-2 text-right">
          <button class="text-gray-400 hover:text-indigo-600 p-2 transition-colors"><i class="fas fa-edit"></i></button>
          <button class="text-gray-400 hover:text-red-600 p-2 transition-colors ml-1"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.getElementById('addProductForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveProductBtn');
  const errorBox = document.getElementById('formError');
  
  btn.disabled = true;
  btn.innerHTML = 'Kuting...';
  errorBox.classList.add('hidden');
  
  const payload = {
    name: document.getElementById('pName').value,
    price: Number(document.getElementById('pPrice').value),
    costPrice: Number(document.getElementById('pCostPrice').value || 0),
    stock: Number(document.getElementById('pStock').value),
    barcode: document.getElementById('pBarcode').value || undefined
    // categoryId is intentionally omitted — backend auto-assigns default category
  };

  const { ok, data } = await fetchAPI('/products', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    document.getElementById('addProductModal').classList.add('hidden');
    document.getElementById('addProductForm').reset();
    loadProducts();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

document.addEventListener('DOMContentLoaded', async () => {
  await refreshUserProfile(); // Sync shopId from server
  loadProducts();
});
