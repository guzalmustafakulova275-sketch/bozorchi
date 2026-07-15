if (!getToken()) window.location.href = 'index.html';

const user = JSON.parse(localStorage.getItem('user') || '{}');
if(user.firstName) {
  const el = document.getElementById('sidebar-user-name');
  if(el) el.textContent = user.firstName + ' ' + (user.lastName || '');
}

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
};

let _currentShopId = null;

async function loadSettings() {
  const { ok, data } = await fetchAPI('/shops');

  if (ok && data.success && data.data.length > 0) {
    const shop = data.data[0];
    _currentShopId = shop.id;
    document.getElementById('sName').value = shop.name || '';
    document.getElementById('sAddress').value = shop.address || '';
    document.getElementById('sPhone').value = shop.phone || '';
  }
}

document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveSettingsBtn');
  const msgBox = document.getElementById('formMsg');

  btn.disabled = true;
  btn.innerHTML = 'Kuting...';
  msgBox.classList.add('hidden');

  if (!_currentShopId) {
    msgBox.textContent = 'Do\'kon topilmadi!';
    msgBox.className = 'bg-red-500/20 text-red-400 p-3 rounded-xl text-sm font-medium';
    msgBox.classList.remove('hidden');
    btn.disabled = false;
    btn.innerHTML = 'Saqlash';
    return;
  }

  const payload = {
    name: document.getElementById('sName').value,
    address: document.getElementById('sAddress').value || undefined,
    phone: document.getElementById('sPhone').value || undefined
  };

  const { ok, data } = await fetchAPI('/shops/' + _currentShopId, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    msgBox.textContent = 'Sozlamalar muvaffaqiyatli saqlandi!';
    msgBox.className = 'bg-primary/20 text-primary p-3 rounded-xl text-sm font-medium';
  } else {
    msgBox.textContent = (data && data.message) ? data.message : 'Xatolik yuz berdi!';
    msgBox.className = 'bg-red-500/20 text-red-400 p-3 rounded-xl text-sm font-medium';
  }
  msgBox.classList.remove('hidden');
  btn.disabled = false;
  btn.innerHTML = 'Saqlash';
});

document.addEventListener('DOMContentLoaded', loadSettings);
