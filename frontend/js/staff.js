if (!getToken()) window.location.href = 'login.html';

async function loadStaff() {
  const tbody = document.querySelector('tbody');
  const { ok, data } = await fetchAPI('/staff');
  
  if (ok && data.success) {
    const staff = data.data;
    if (staff.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-gray-500 font-medium">Xodimlar mavjud emas</td></tr>';
      return;
    }
    
    tbody.innerHTML = staff.map(s => `
      <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
        <td class="py-4 px-2 font-bold text-white flex items-center gap-3"><div class="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">${s.user.firstName[0]}</div> ${s.user.firstName} ${s.user.lastName || ''}</td>
        <td class="py-4 px-2 text-gray-400">${s.user.role.name}</td>
        <td class="py-4 px-2 font-bold text-primary">${Number(s.salary).toLocaleString()} uzs</td>
        <td class="py-4 px-2"><span class="px-2 py-1 rounded-full ${s.user.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'} text-xs font-bold">${s.user.isActive ? 'Faol' : 'Nofaol'}</span></td>
        <td class="py-4 px-2 text-right"><button class="text-gray-400 hover:text-white p-2 transition-colors"><i class="fas fa-edit"></i></button></td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-red-500">Xatolik yuz berdi</td></tr>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadStaff();

  // Create add staff modal dynamically
  const modalHTML = `
    <div id="addStaffModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 hidden flex items-center justify-center">
      <div class="bg-[#111827] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div class="flex justify-between items-center p-6 border-b border-white/5">
          <h3 class="text-xl font-bold text-white">Yangi xodim</h3>
          <button onclick="document.getElementById('addStaffModal').classList.add('hidden')" class="text-gray-400 hover:text-white"><i class="fas fa-times"></i></button>
        </div>
        <form id="addStaffForm" class="p-6">
          <div id="staffFormError" class="hidden mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg"></div>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm text-gray-400 mb-1">Ism</label>
              <input type="text" id="staffFirstName" required class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Familiya</label>
              <input type="text" id="staffLastName" class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Telefon</label>
              <input type="text" id="staffPhone" required class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Parol</label>
              <input type="password" id="staffPassword" required class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-1">Oylik maoshi</label>
              <input type="number" id="staffSalary" class="w-full bg-[#05150C] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary">
            </div>
          </div>
          
          <button type="submit" id="saveStaffBtn" class="w-full bg-primary hover:bg-secondary text-white font-bold py-3 px-4 rounded-xl mt-6 transition-colors">
            Saqlash
          </button>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  document.getElementById('addStaffForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveStaffBtn');
    const errorBox = document.getElementById('staffFormError');
    
    btn.disabled = true;
    btn.innerHTML = 'Kuting...';
    errorBox.classList.add('hidden');
    
    const payload = {
      firstName: document.getElementById('staffFirstName').value,
      lastName: document.getElementById('staffLastName').value,
      phone: document.getElementById('staffPhone').value,
      password: document.getElementById('staffPassword').value,
      salary: document.getElementById('staffSalary').value,
      roleName: 'SELLER'
    };

    const { ok, data } = await fetchAPI('/staff', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (ok && data.success) {
      document.getElementById('addStaffModal').classList.add('hidden');
      document.getElementById('addStaffForm').reset();
      loadStaff();
    } else {
      errorBox.textContent = data.message || 'Xatolik yuz berdi!';
      errorBox.classList.remove('hidden');
    }
    
    btn.disabled = false;
    btn.innerHTML = 'Saqlash';
  });
});
