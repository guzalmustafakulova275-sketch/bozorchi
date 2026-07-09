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

async function loadCategories() {
  const tbody = document.getElementById('categoriesTableBody');
  const { ok, data } = await fetchAPI('/categories');
  
  if (ok && data.success) {
    const categories = data.data;
    if (categories.length === 0) {
      tbody.innerHTML = '<tr><td colspan="2" class="py-6 text-center text-gray-500 font-medium">Kategoriya mavjud emas</td></tr>';
      return;
    }
    
    tbody.innerHTML = categories.map(c => `
      <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
        <td class="py-4 px-2 font-bold text-white">${c.name}</td>
        <td class="py-4 px-2 text-right">
          <button class="text-gray-400 hover:text-red-400 p-2 transition-colors ml-1"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="2" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.getElementById('addCategoryForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveCatBtn');
  const errorBox = document.getElementById('formError');
  
  btn.disabled = true;
  btn.innerHTML = 'Kuting...';
  errorBox.classList.add('hidden');
  
  const payload = { name: document.getElementById('catName').value };

  const { ok, data } = await fetchAPI('/categories', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    document.getElementById('addCategoryModal').classList.add('hidden');
    document.getElementById('addCategoryForm').reset();
    loadCategories();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

document.addEventListener('DOMContentLoaded', loadCategories);
