document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const phone = document.getElementById('phone').value;
  const password = document.getElementById('password').value;
  const errorBox = document.getElementById('errorBox');
  const submitBtn = document.getElementById('submitBtn');
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Kuting...';
  errorBox.classList.add('hidden');

  const { ok, data } = await fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password })
  });

  if (ok && data.success) {
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('user', JSON.stringify(data.data));
    
    if (data.data.role === 'BUYER') {
      window.location.href = 'buyer-dashboard.html';
    } else {
      window.location.href = 'dashboard.html';
    }
  } else {
    errorBox.textContent = data.message || 'Login yoki parol xato!';
    errorBox.classList.remove('hidden');
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Tizimga kirish';
  }
});
