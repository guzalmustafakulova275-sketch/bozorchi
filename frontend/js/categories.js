if (!getToken()) window.location.href = 'index.html';

const user = JSON.parse(localStorage.getItem('user') || '{}');
if (user.firstName) {
  const el = document.getElementById('sidebar-user-name');
  if (el) el.textContent = user.firstName + ' ' + (user.lastName || '');
}

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
};

function showToast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = `fixed top-5 right-5 z-[9999] px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-semibold flex items-center gap-2 ${type === 'success' ? 'bg-primary' : 'bg-red-500'}`;
  t.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

async function loadCategories() {
  const tbody = document.getElementById('categoriesTableBody');
  tbody.innerHTML = '<tr><td colspan="3" class="py-6 text-center text-gray-500">Yuklanmoqda...</td></tr>';
  const { ok, data } = await fetchAPI('/categories');

  if (ok && data.success) {
    const categories = data.data;
    if (categories.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="py-6 text-center text-gray-500 font-medium">Kategoriya mavjud emas</td></tr>';
      return;
    }

    tbody.innerHTML = categories.map(c => `
      <tr class="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
        <td class="py-4 px-2">
          <div class="flex items-center gap-3">
            <div class="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20"><i class="fas fa-tag text-sm"></i></div>
            <span class="font-semibold text-white">${c.name}</span>
          </div>
        </td>
        <td class="py-4 px-2 text-gray-500 text-sm">${c._count?.products || 0} ta mahsulot</td>
        <td class="py-4 px-2 text-right flex items-center justify-end gap-1">
          <button onclick="openEditCat(${c.id},'${c.name}')" class="text-gray-400 hover:text-primary p-2 transition-colors rounded-lg hover:bg-primary/10"><i class="fas fa-edit"></i></button>
          <button onclick="deleteCategory(${c.id})" class="text-gray-400 hover:text-red-400 p-2 transition-colors rounded-lg hover:bg-red-400/10"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="3" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

// ─── Add Category ─────────────────────────────────────────────────────────────
document.getElementById('addCategoryForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveCatBtn');
  const errorBox = document.getElementById('formError');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Kuting...';
  errorBox.classList.add('hidden');

  const { ok, data } = await fetchAPI('/categories', {
    method: 'POST',
    body: JSON.stringify({ name: document.getElementById('catName').value })
  });

  if (ok && data.success) {
    document.getElementById('addCategoryModal').classList.add('hidden');
    document.getElementById('addCategoryForm').reset();
    showToast('Yangi kategoriya qo\'shildi!');
    loadCategories();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

// ─── Edit Category ────────────────────────────────────────────────────────────
function openEditCat(id, name) {
  document.getElementById('editCatId').value = id;
  document.getElementById('editCatName').value = name;
  document.getElementById('editCategoryModal').classList.remove('hidden');
}

document.getElementById('editCategoryForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('updateCatBtn');
  const id = document.getElementById('editCatId').value;
  const errorBox = document.getElementById('editCatError');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Kuting...';
  errorBox.classList.add('hidden');

  const { ok, data } = await fetchAPI(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name: document.getElementById('editCatName').value })
  });

  if (ok && data.success) {
    document.getElementById('editCategoryModal').classList.add('hidden');
    showToast('Kategoriya yangilandi!');
    loadCategories();
  } else {
    errorBox.textContent = data.message || 'Xatolik!';
    errorBox.classList.remove('hidden');
  }
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

// ─── Delete Category ──────────────────────────────────────────────────────────
async function deleteCategory(id) {
  if (!confirm("Bu kategoriyani o'chirishni tasdiqlaysizmi?")) return;
  const { ok, data } = await fetchAPI(`/categories/${id}`, { method: 'DELETE' });
  if (ok && data.success) {
    showToast("Kategoriya o'chirildi");
    loadCategories();
  } else {
    showToast(data.message || "O'chirishda xatolik", 'error');
  }
}

document.addEventListener('DOMContentLoaded', loadCategories);
