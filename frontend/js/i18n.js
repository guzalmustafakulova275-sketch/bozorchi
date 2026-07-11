const translations = {
  uz: {
    // Shared
    "app_name": "BOZORCHI",
    "main_menu": "Asosiy",
    "shop_menu": "Do'kon",
    "reports_menu": "Hisobotlar",
    "settings_menu": "Sozlamalar",
    "dashboard": "Tahlil paneli",
    "products": "Mahsulotlar",
    "categories": "Kategoriyalar",
    "debts": "Qarzlar",
    "customers": "Mijozlar",
    "staff": "Xodimlar",
    "blacklist": "Qora ro'yxat",
    "payments": "To'lovlar",
    "system_settings": "Tizim",
    "logout": "Tizimdan chiqish",
    "user_role": "Boshqaruv",
    
    // Login
    "login_title": "Xush kelibsiz",
    "login_subtitle": "Bozorchi tizimiga kirish",
    "phone_label": "Telefon raqam",
    "password_label": "Parol",
    "login_btn": "Kirish",
    "no_account": "Akkauntingiz yo'qmi? Ro'yxatdan o'tish",
    "test_logins": "Test Loginlar",
    "seller": "Sotuvchi",
    "buyer": "Xaridor",
    
    // Register
    "reg_title": "Ro'yxatdan O'tish",
    "reg_subtitle": "Bozorchi tizimiga qo'shiling",
    "seller_alert_title": "Do'kon egalari uchun",
    "seller_alert_text": "Diqqat! Platformadan foydalanish uchun oylik to'lov 150,000 UZS ni tashkil etadi. Dastlabki o'rnatishdan keyin xizmatdan to'liq foydalanishingiz mumkin.",
    "buyer_alert_title": "Xaridorlar uchun",
    "buyer_alert_text": "O'z qarzlaringizni nazorat qiling va do'konlar bilan oson hisob-kitob qiling. Barchasi mutlaqo bepul!",
    "fname": "Ism",
    "lname": "Familiya",
    "password_hint": "Parol (Kamida 6 belgi)",
    "shop_name": "Do'kon nomi",
    "shop_address": "Do'kon manzili",
    "reg_btn": "Ro'yxatdan o'tish",
    "have_account": "Akkauntingiz bormi? Kirish",

    // Dashboard
    "dash_title": "Tahlil paneli",
    "dash_subtitle": "Umumiy ko'rsatkichlar",
    "total_sales": "Umumiy Savdo",
    "total_debts": "Umumiy Qarzlar",
    "active_customers": "Faol Mijozlar",
    "low_stock": "Kam qolgan mahsulotlar",
    "recent_sales": "So'nggi savdolar",
    "all_sales": "Barchasini ko'rish",
    
    // Products
    "prod_title": "Mahsulotlar",
    "prod_subtitle": "Barcha mahsulotlar ro'yxati",
    "add_new": "Yangi qo'shish",
    "col_name": "Nomi",
    "col_price": "Narx",
    "col_stock": "Zaxira",
    "col_barcode": "Shtrix Kod",
    "col_actions": "Amallar",
    "add_prod_title": "Yangi mahsulot",
    "sell_price": "Sotuv Narxi",
    "cost_price": "Xarid Narxi",
    "save": "Saqlash",
    "loading": "Yuklanmoqda..."
  },
  ru: {
    // Shared
    "app_name": "БОЗОРЧИ",
    "main_menu": "Главная",
    "shop_menu": "Магазин",
    "reports_menu": "Отчеты",
    "settings_menu": "Настройки",
    "dashboard": "Панель управления",
    "products": "Товары",
    "categories": "Категории",
    "debts": "Долги",
    "customers": "Клиенты",
    "staff": "Сотрудники",
    "blacklist": "Черный список",
    "payments": "Платежи",
    "system_settings": "Система",
    "logout": "Выйти из системы",
    "user_role": "Управление",
    
    // Login
    "login_title": "Добро пожаловать",
    "login_subtitle": "Войти в систему Bozorchi",
    "phone_label": "Номер телефона",
    "password_label": "Пароль",
    "login_btn": "Войти",
    "no_account": "Нет аккаунта? Зарегистрироваться",
    "test_logins": "Тестовые логины",
    "seller": "Продавец",
    "buyer": "Покупатель",
    
    // Register
    "reg_title": "Регистрация",
    "reg_subtitle": "Присоединяйтесь к системе Bozorchi",
    "seller_alert_title": "Для владельцев магазинов",
    "seller_alert_text": "Внимание! Ежемесячная плата за использование платформы составляет 150 000 UZS. После первоначальной настройки вы можете полностью использовать сервис.",
    "buyer_alert_title": "Для покупателей",
    "buyer_alert_text": "Контролируйте свои долги и легко рассчитывайтесь с магазинами. Все абсолютно бесплатно!",
    "fname": "Имя",
    "lname": "Фамилия",
    "password_hint": "Пароль (минимум 6 символов)",
    "shop_name": "Название магазина",
    "shop_address": "Адрес магазина",
    "reg_btn": "Зарегистрироваться",
    "have_account": "Есть аккаунт? Войти",

    // Dashboard
    "dash_title": "Панель управления",
    "dash_subtitle": "Общие показатели",
    "total_sales": "Общие продажи",
    "total_debts": "Общие долги",
    "active_customers": "Активные клиенты",
    "low_stock": "Мало на складе",
    "recent_sales": "Последние продажи",
    "all_sales": "Смотреть все",
    
    // Products
    "prod_title": "Товары",
    "prod_subtitle": "Список всех товаров",
    "add_new": "Добавить новый",
    "col_name": "Название",
    "col_price": "Цена",
    "col_stock": "Запас",
    "col_barcode": "Штрих-код",
    "col_actions": "Действия",
    "add_prod_title": "Новый товар",
    "sell_price": "Цена продажи",
    "cost_price": "Закупочная цена",
    "save": "Сохранить",
    "loading": "Загрузка..."
  }
};

let currentLang = localStorage.getItem('app_lang') || 'uz';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('app_lang', lang);
  applyTranslations();
  updateLangSwitcherUI();
}

function applyTranslations() {
  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[currentLang] && translations[currentLang][key]) {
      if (el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea') {
        el.placeholder = translations[currentLang][key];
      } else {
        // Keep child icons if they exist, replace text nodes
        if(el.childNodes.length > 0) {
            let replaced = false;
            el.childNodes.forEach(child => {
                if(child.nodeType === Node.TEXT_NODE && child.textContent.trim().length > 0) {
                    child.textContent = ' ' + translations[currentLang][key] + ' ';
                    replaced = true;
                }
            });
            if(!replaced) {
                // If no text node found but element has inner content (like just an icon initially)
                el.insertAdjacentText('beforeend', ' ' + translations[currentLang][key]);
            }
        } else {
            el.textContent = translations[currentLang][key];
        }
      }
    }
  });
}

function updateLangSwitcherUI() {
  const uzBtn = document.getElementById('langUz');
  const ruBtn = document.getElementById('langRu');
  if (uzBtn && ruBtn) {
    if (currentLang === 'uz') {
      uzBtn.classList.add('text-primary', 'font-bold');
      uzBtn.classList.remove('text-gray-400');
      ruBtn.classList.remove('text-primary', 'font-bold');
      ruBtn.classList.add('text-gray-400');
    } else {
      ruBtn.classList.add('text-primary', 'font-bold');
      ruBtn.classList.remove('text-gray-400');
      uzBtn.classList.remove('text-primary', 'font-bold');
      uzBtn.classList.add('text-gray-400');
    }
  }
}

// Helper for dynamic JS text
window.t = function(key) {
  return (translations[currentLang] && translations[currentLang][key]) ? translations[currentLang][key] : key;
};

document.addEventListener('DOMContentLoaded', () => {
  // Inject Lang Switcher
  const header = document.querySelector('header') || document.querySelector('.glass-login');
  if (header && !document.getElementById('langUz')) {
    let switcher = document.createElement('div');
    switcher.className = 'flex gap-3 text-sm z-50 bg-black/40 px-3 py-1.5 rounded-full border border-white/10 shrink-0';
    
    // For login/register pages which use absolute positioning
    if(document.querySelector('.glass-login')) {
      switcher.className = 'absolute top-4 right-4 flex gap-3 text-sm z-50 bg-black/40 px-3 py-1.5 rounded-full border border-white/10';
    }

    switcher.innerHTML = `
      <button id="langUz" onclick="setLang('uz')" class="hover:text-primary transition-colors cursor-pointer">UZ</button>
      <span class="text-gray-600">|</span>
      <button id="langRu" onclick="setLang('ru')" class="hover:text-primary transition-colors cursor-pointer">RU</button>
    `;

    if(document.querySelector('.glass-login')) {
       document.body.appendChild(switcher);
    } else {
       // Look for the flex container on the right side of the header
       const headerRightSide = header.querySelector('.flex.items-center.gap-4');
       if (headerRightSide) {
         headerRightSide.appendChild(switcher);
       } else {
         switcher.classList.add('absolute', 'top-4', 'right-8');
         header.appendChild(switcher);
       }
    }
  }

  applyTranslations();
  updateLangSwitcherUI();
});
