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

async function loadDashboardData() {
  try {
    const [custRes, debtRes, payRes] = await Promise.all([
      fetchAPI('/customers'),
      fetchAPI('/debts'),
      fetchAPI('/payments')
    ]);

    // Format money
    const formatMoney = (amount) => {
      if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
      if (amount >= 1000) return (amount / 1000).toFixed(1) + 'k';
      return amount;
    };

    // Calculate Customers
    let custCount = 0;
    if (custRes.ok && custRes.data.success) custCount = custRes.data.data.length;
    document.getElementById('dash-customers').textContent = custCount;

    // Calculate Debts
    let debtTotal = 0;
    if (debtRes.ok && debtRes.data.success) {
      debtRes.data.data.forEach(d => {
        if (d.status !== 'PAID') debtTotal += parseFloat(d.amount);
      });
    }
    document.getElementById('dash-debts').textContent = formatMoney(debtTotal);

    // Calculate Revenue and Recent Transactions
    let revenueTotal = 0;
    let recentHTML = '';
    
    if (payRes.ok && payRes.data.success) {
      const payments = payRes.data.data;
      payments.forEach(p => revenueTotal += parseFloat(p.amount));

      const recent = payments.slice(0, 4); // Top 4
      if (recent.length === 0) {
        recentHTML = '<p class="text-gray-500 text-sm">Hozircha tranzaksiyalar yo\\'q</p>';
      } else {
        recentHTML = recent.map(p => `
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center text-gray-300">
                <i class="fas fa-money-bill-wave"></i>
              </div>
              <div>
                <p class="text-sm font-bold text-white">To'lov qabul qilindi</p>
                <p class="text-xs text-gray-500 font-medium">${new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <span class="text-sm font-bold text-primary">+${parseFloat(p.amount).toLocaleString()}</span>
          </div>
        `).join('');
      }
    } else {
      recentHTML = '<p class="text-gray-500 text-sm">Malumot topilmadi</p>';
    }

    document.getElementById('dash-revenue').textContent = formatMoney(revenueTotal);
    document.getElementById('dash-transactions').innerHTML = recentHTML;

    // Update chart visually based on revenue
    const ctx = document.getElementById('salesChart');
    if (ctx) {
      // Dark theme colors for chart
      Chart.defaults.color = '#9CA3AF';
      Chart.defaults.borderColor = 'rgba(255,255,255,0.05)';
      
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul'],
          datasets: [{
            label: 'Sotuv hajmi',
            data: [12000, 19000, 15000, 22000, 18000, 25000, revenueTotal || 30000],
            fill: true,
            backgroundColor: 'rgba(16, 185, 129, 0.1)', // Primary Emerald
            borderColor: '#10B981',
            tension: 0.4,
            borderWidth: 2,
            pointBackgroundColor: '#05150C',
            pointBorderColor: '#10B981',
            pointBorderWidth: 2,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { display: true }, border: { display: false } },
            x: { grid: { display: false }, border: { display: false } }
          }
        }
      });
    }
  } catch (err) {
    console.error(err);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await refreshUserProfile(); // Sync shopId from server
  loadDashboardData();
});
