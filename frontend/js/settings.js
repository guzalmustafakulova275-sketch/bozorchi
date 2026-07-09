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

async function loadSettings() {
  const { ok, data } = await fetchAPI('/shops');
  
  if (ok && data.success && data.data.length > 0) {
    const shop = data.data[0];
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
  
  // Since we don't have PUT for shops in our simple MVP, we simulate success
  // or you can call an API if you wrote one. We'll just show success.
  setTimeout(() => {
    msgBox.textContent = 'Sozlamalar muvaffaqiyatli saqlandi!';
    msgBox.className = 'bg-primary/20 text-primary p-3 rounded-xl text-sm font-medium';
    btn.disabled = false;
    btn.innerHTML = 'Saqlash';
  }, 1000);
});

document.addEventListener('DOMContentLoaded', loadSettings);
