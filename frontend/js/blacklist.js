if (!getToken()) window.location.href = 'login.html';

async function loadBlacklist() {
  const tbody = document.querySelector('tbody');
  const { ok, data } = await fetchAPI('/blacklist');
  
  if (ok && data.success) {
    const list = data.data;
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="py-6 text-center text-gray-500 font-medium">Qora ro\'yxat bo\'sh</td></tr>';
      return;
    }
    
    tbody.innerHTML = list.map(item => `
      <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
        <td class="py-4 px-2 font-bold text-white">${item.phone}</td>
        <td class="py-4 px-2 text-red-400">${item.reason || ''}</td>
        <td class="py-4 px-2 text-gray-400">${new Date(item.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="3" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadBlacklist();

  // Create add blacklist modal dynamically
  const modalHTML = `
    <div id="addBlacklistModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 hidden flex items-center justify-center">
      <div class="bg-[#111827] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div class="flex justify-between items-center p-6 border-b border-white/5">
          <h3 class="text-xl font-bold text-white">Ro'yxatga kiritish</h3>
          <button onclick="document.getElementById('addBlacklistModal').classList.add('hidden')" class="text-gray-400 hover:text-white"><i class="fas fa-times"></i></button>
        </div>
        <form id="addBlacklistForm" class="p-6">
          <div id="blacklistFormError" class="hidden mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg"></div>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm text-gray-400 mb-1">Telefon raqam</label>
              <input type="text" id="blPhone" required class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Sabab</label>
              <textarea id="blReason" class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary resize-none"></textarea>
            </div>
          </div>
          
          <button type="submit" id="saveBlacklistBtn" class="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-xl mt-6 transition-colors shadow-lg shadow-red-500/30">
            Kiritish
          </button>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  document.getElementById('addBlacklistForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveBlacklistBtn');
    const errorBox = document.getElementById('blacklistFormError');
    
    btn.disabled = true;
    btn.innerHTML = 'Kuting...';
    errorBox.classList.add('hidden');
    
    const payload = {
      phone: document.getElementById('blPhone').value,
      reason: document.getElementById('blReason').value
    };

    const { ok, data } = await fetchAPI('/blacklist', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (ok && data.success) {
      document.getElementById('addBlacklistModal').classList.add('hidden');
      document.getElementById('addBlacklistForm').reset();
      loadBlacklist();
    } else {
      errorBox.textContent = data.message || 'Xatolik yuz berdi!';
      errorBox.classList.remove('hidden');
    }
    
    btn.disabled = false;
    btn.innerHTML = 'Kiritish';
  });
});
