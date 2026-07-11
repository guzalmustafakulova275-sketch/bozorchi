let currentRole = 'SHOP_OWNER'; // Default tab

function switchTab(roleType) {
  const tabSeller = document.getElementById('tabSeller');
  const tabCustomer = document.getElementById('tabCustomer');
  const sellerAlert = document.getElementById('sellerAlert');
  const customerAlert = document.getElementById('customerAlert');
  const shopFields = document.getElementById('shopFields');
  const shopNameInput = document.getElementById('shopName');

  if (roleType === 'seller') {
    currentRole = 'SHOP_OWNER';
    tabSeller.classList.replace('tab-inactive', 'tab-active');
    tabCustomer.classList.replace('tab-active', 'tab-inactive');
    
    sellerAlert.classList.remove('hidden');
    customerAlert.classList.add('hidden');
    
    shopFields.classList.remove('hidden');
    shopNameInput.required = true;
  } else {
    currentRole = 'CUSTOMER';
    tabCustomer.classList.replace('tab-inactive', 'tab-active');
    tabSeller.classList.replace('tab-active', 'tab-inactive');
    
    customerAlert.classList.remove('hidden');
    sellerAlert.classList.add('hidden');
    
    shopFields.classList.add('hidden');
    shopNameInput.required = false;
  }
}

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const btn = document.getElementById('submitBtn');
  const errorBox = document.getElementById('errorBox');
  
  btn.disabled = true;
  btn.innerHTML = 'Kuting...';
  errorBox.classList.add('hidden');
  
  const payload = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value || undefined,
    phone: document.getElementById('phone').value,
    password: document.getElementById('password').value,
    roleName: currentRole
  };

  if (currentRole === 'SHOP_OWNER') {
    payload.shopName = document.getElementById('shopName').value;
    payload.shopAddress = document.getElementById('shopAddress').value || undefined;
  }

  const { ok, data } = await fetchAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (ok && data.success) {
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('user', JSON.stringify(data.data));
    
    // Redirect based on role
    if (currentRole === 'SHOP_OWNER') {
      window.location.href = 'dashboard.html';
    } else {
      // Assuming you have a buyer dashboard, but if not we can route them to buyer-dashboard or similar.
      window.location.href = 'buyer-dashboard.html';
    }
  } else {
    errorBox.textContent = data.message || 'Xatolik yuz berdi';
    errorBox.classList.remove('hidden');
    btn.disabled = false;
    btn.innerHTML = 'Ro\'yxatdan o\'tish';
  }
});
