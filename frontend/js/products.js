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

function showToast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = `fixed top-5 right-5 z-[9999] px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-semibold flex items-center gap-2 transition-all duration-300 ${type === 'success' ? 'bg-primary' : 'bg-red-500'}`;
  t.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// --- Image preview in form ---
const setupImagePreview = (inputId, previewContainerId, previewImgId) => {
  const input = document.getElementById(inputId);
  const container = document.getElementById(previewContainerId);
  const img = document.getElementById(previewImgId);
  if (input) {
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          img.src = ev.target.result;
          container.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      } else {
        container.classList.add('hidden');
      }
    });
  }
};

setupImagePreview('pImage', 'imagePreview', 'imagePreviewImg');
setupImagePreview('editPImage', 'editImagePreview', 'editImagePreviewImg');

let currentProducts = [];

async function loadProducts() {
  const tbody = document.getElementById('productsTableBody');
  tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-gray-500 font-medium">Yuklanmoqda...</td></tr>';
  const { ok, data } = await fetchAPI('/products');

  if (ok && data.success) {
    currentProducts = data.data;
    if (currentProducts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-gray-500 font-medium">Hech qanday mahsulot yo\'q</td></tr>';
      return;
    }

    tbody.innerHTML = currentProducts.map(p => {
      const imageUrl = p.images && p.images.length > 0
        ? `http://localhost:5000${p.images[0].url}`
        : null;

      const imgHtml = imageUrl
        ? `<img src="${imageUrl}" alt="${p.name}" class="h-12 w-12 rounded-xl object-cover border border-white/10 shadow-md">`
        : `<div class="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-600">
             <i class="fas fa-image text-xl"></i>
           </div>`;

      return `
        <tr class="table-row hover:bg-white/2 transition-colors">
          <td class="py-4 px-2">
            <div class="flex items-center gap-3">
              ${imgHtml}
              <div>
                <p class="font-semibold text-white">${p.name}</p>
                <p class="text-xs text-gray-500">${p.category?.name || 'Umumiy'}</p>
              </div>
            </div>
          </td>
          <td class="py-4 px-2 font-semibold text-primary">${parseFloat(p.price).toLocaleString()} uzs</td>
          <td class="py-4 px-2">
            <span class="px-3 py-1 bg-primary/10 text-primary rounded-lg font-bold text-xs border border-primary/20">${p.stock} ta</span>
          </td>
          <td class="py-4 px-2 text-gray-500 font-mono text-xs">${p.barcode || '-'}</td>
          <td class="py-4 px-2 text-right">
            <button onclick="openEditModal(${p.id})" class="text-gray-400 hover:text-primary p-2 transition-colors rounded-lg hover:bg-primary/10"><i class="fas fa-edit"></i></button>
            <button onclick="deleteProduct(${p.id})" class="text-gray-400 hover:text-red-400 p-2 transition-colors rounded-lg hover:bg-red-400/10 ml-1"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="6" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.getElementById('addProductForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveProductBtn');
  const errorBox = document.getElementById('formError');

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Kuting...';
  errorBox.classList.add('hidden');

  const formData = new FormData();
  formData.append('name', document.getElementById('pName').value);
  formData.append('price', document.getElementById('pPrice').value);
  formData.append('costPrice', document.getElementById('pCostPrice').value || 0);
  formData.append('stock', document.getElementById('pStock').value);
  if (document.getElementById('pBarcode').value) {
    formData.append('barcode', document.getElementById('pBarcode').value);
  }
  const imageFile = document.getElementById('pImage').files[0];
  if (imageFile) {
    formData.append('image', imageFile);
  }

  const token = getToken();
  try {
    const res = await fetch('http://localhost:5000/api/v1/products', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();

    if (res.ok && data.success) {
      document.getElementById('addProductModal').classList.add('hidden');
      document.getElementById('addProductForm').reset();
      document.getElementById('imagePreview').classList.add('hidden');
      showToast('Mahsulot muvaffaqiyatli saqlandi!');
      loadProducts();
    } else {
      errorBox.textContent = data.message || 'Xatolik!';
      errorBox.classList.remove('hidden');
    }
  } catch (err) {
    errorBox.textContent = 'Server bilan ulanishda xatolik!';
    errorBox.classList.remove('hidden');
  }

  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

async function deleteProduct(id) {
  if (!confirm("Bu mahsulotni o'chirishni tasdiqlaysizmi?")) return;
  const { ok, data } = await fetchAPI(`/products/${id}`, { method: 'DELETE' });
  if (ok && data.success) {
    showToast('Mahsulot o\'chirildi!');
    loadProducts();
  } else {
    showToast(data.message || "O'chirishda xatolik", 'error');
  }
}

function openEditModal(id) {
  const product = currentProducts.find(p => p.id === id);
  if (!product) return;

  document.getElementById('editPId').value = product.id;
  document.getElementById('editPName').value = product.name;
  document.getElementById('editPPrice').value = product.price;
  document.getElementById('editPCostPrice').value = product.costPrice || '';
  document.getElementById('editPStock').value = product.stock;
  document.getElementById('editPBarcode').value = product.barcode || '';
  
  const previewContainer = document.getElementById('editImagePreview');
  const previewImg = document.getElementById('editImagePreviewImg');
  if (product.images && product.images.length > 0) {
    previewImg.src = `http://localhost:5000${product.images[0].url}`;
    previewContainer.classList.remove('hidden');
  } else {
    previewContainer.classList.add('hidden');
    previewImg.src = '';
  }

  document.getElementById('editProductModal').classList.remove('hidden');
}

document.getElementById('editProductForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('updateProductBtn');
  const errorBox = document.getElementById('editPFormError');
  const id = document.getElementById('editPId').value;

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Kuting...';
  errorBox.classList.add('hidden');

  const formData = new FormData();
  formData.append('name', document.getElementById('editPName').value);
  formData.append('price', document.getElementById('editPPrice').value);
  formData.append('costPrice', document.getElementById('editPCostPrice').value || 0);
  formData.append('stock', document.getElementById('editPStock').value);
  if (document.getElementById('editPBarcode').value) {
    formData.append('barcode', document.getElementById('editPBarcode').value);
  }
  const imageFile = document.getElementById('editPImage').files[0];
  if (imageFile) {
    formData.append('image', imageFile);
  }

  const token = getToken();
  try {
    const res = await fetch(`http://localhost:5000/api/v1/products/${id}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();

    if (res.ok && data.success) {
      document.getElementById('editProductModal').classList.add('hidden');
      document.getElementById('editProductForm').reset();
      showToast('Mahsulot yangilandi!');
      loadProducts();
    } else {
      errorBox.textContent = data.message || 'Xatolik!';
      errorBox.classList.remove('hidden');
    }
  } catch (err) {
    errorBox.textContent = 'Server bilan ulanishda xatolik!';
    errorBox.classList.remove('hidden');
  }

  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

document.addEventListener('DOMContentLoaded', async () => {
  await refreshUserProfile();
  loadProducts();
});
