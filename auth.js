// ==========================================================
// math-tutor: ماژول مستقل احراز هویت و مدیریت نشست دانش‌آموز
// فایل: auth.js
// ==========================================================

// تنظیمات اعتبار نشست: ورود خودکار تا ۷ روز بدون نیاز به پرسیدن مجدد رمز
const SESSION_EXPIRY_DAYS = 7;

// کلیدهای ذخیره‌سازی در مرورگر
const STORAGE_KEYS = {
  USERS: 'math_tutor_users',
  ACTIVE_SESSION: 'math_tutor_active_session'
};

// ----------------------------------------------------------
// توابع ذخیره‌سازی و خواندن از حافظه محلی (localStorage)
// ----------------------------------------------------------

// خواندن فهرست کل کاربران
function getAllUsers() {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : {};
}

// ذخیره کل کاربران
function saveAllUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

// ثبت نشست ورود فعال به همراه زمان آخرین فعالیت
function setCurrentUser(user) {
  const sessionData = {
    user: user,
    lastActiveAt: Date.now()
  };
  localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, JSON.stringify(sessionData));
}

// خواندن نشست فعال و بررسی انقضا (۷ روز)
function getActiveSessionUser() {
  const sessionRaw = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
  if (!sessionRaw) return null;

  try {
    const session = JSON.parse(sessionRaw);
    const now = Date.now();
    const daysPassed = (now - session.lastActiveAt) / (1000 * 60 * 60 * 24);

    // اگر کمتر از ۷ روز گذشته باشد، زمان فعالیت به‌روز شده و کاربر وارد می‌ماند
    if (daysPassed < SESSION_EXPIRY_DAYS) {
      session.lastActiveAt = now;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, JSON.stringify(session));
      return session.user;
    } else {
      // اگر بیشتر از ۷ روز گذشته باشد، نشست باطل می‌شود تا رمز دوباره پرسیده شود
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
      return null;
    }
  } catch (e) {
    console.error("خطا در بررسی نشست کاربر:", e);
    return null;
  }
}

// خروج از حساب دانش‌آموز
function logoutStudent() {
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
  window.location.reload();
}

// ----------------------------------------------------------
// توابع مدیریت رابط کاربری (تغییر تب‌ها و فرم‌ها)
// ----------------------------------------------------------

// تغییر وضعیت بین فرم ورود و فرم ثبت‌نام
function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-form');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-register');
  const msgBox = document.getElementById('auth-msg');

  if (msgBox) {
    msgBox.style.display = 'none';
    msgBox.innerText = '';
  }

  if (tab === 'login') {
    if (loginForm) loginForm.style.display = 'block';
    if (regForm) regForm.style.display = 'none';
    if (forgotForm) forgotForm.style.display = 'none';
    if (tabLogin) tabLogin.classList.add('active');
    if (tabReg) tabReg.classList.remove('active');
  } else if (tab === 'register') {
    if (loginForm) loginForm.style.display = 'none';
    if (regForm) regForm.style.display = 'block';
    if (forgotForm) forgotForm.style.display = 'none';
    if (tabReg) tabReg.classList.add('active');
    if (tabLogin) tabLogin.classList.remove('active');
  }
}

// نمایش فرم بازیابی رمز عبور (فراموشی رمز)
function showForgotPassword(e) {
  if (e) e.preventDefault();
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-form');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-register');
  const msgBox = document.getElementById('auth-msg');

  if (msgBox) {
    msgBox.style.display = 'none';
    msgBox.innerText = '';
  }

  if (loginForm) loginForm.style.display = 'none';
  if (regForm) regForm.style.display = 'none';
  if (forgotForm) forgotForm.style.display = 'block';
  if (tabLogin) tabLogin.classList.remove('active');
  if (tabReg) tabReg.classList.remove('active');
}

// تغییر فیلد شناسه بین شماره موبایل/ایمیل و نام کاربری دلخواه
function toggleCustomUsername(checkbox) {
  const label = document.getElementById('reg-id-label');
  const input = document.getElementById('reg-identifier');
  const hint = document.getElementById('reg-id-hint');

  if (!input) return;

  if (checkbox && checkbox.checked) {
    if (label) label.innerText = 'نام کاربری دلخواه:';
    input.placeholder = 'مثال: ali-rezaei (حداقل ۴ کاراکتر)';
    if (hint) hint.innerText = 'یک شناسه دلخواه برای خودت انتخاب کن که همیشه یادت بماند.';
  } else {
    if (label) label.innerText = 'شماره موبایل یا ایمیل (نام کاربری شما):';
    input.placeholder = 'مثال: 09123456789 یا info@example.com';
    if (hint) hint.innerText = 'همین مقدار، نام کاربری اختصاصی و بدون تکرار شما برای ورودهای بعدی خواهد بود.';
  }
}

// نمایش پیام خطا یا موفقیت
function showAuthMessage(text, isError = false) {
  const msgBox = document.getElementById('auth-msg');
  if (!msgBox) return;

  msgBox.innerText = text;
  msgBox.className = isError ? 'auth-msg error' : 'auth-msg success';
  msgBox.style.display = 'block';
}

// ----------------------------------------------------------
// رفتارهای اصلی: ثبت‌نام، ورود، و بازیابی رمز عبور
// ----------------------------------------------------------

// ۱. مدیریت ثبت‌نام دانش‌آموز جدید
function handleRegister(e) {
  e.preventDefault();

  const fullName = document.getElementById('reg-fullname').value.trim();
  const identifier = document.getElementById('reg-identifier').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const province = document.getElementById('reg-province').value.trim();
  const city = document.getElementById('reg-city').value.trim();
  const secAns = document.getElementById('reg-sec-ans').value.trim().toLowerCase();

  if (!identifier || !password || !fullName) {
    showAuthMessage('لطفاً همه فیلدهای ستاره‌دار و الزامی را پر کنید.', true);
    return;
  }

  const users = getAllUsers();

  // بررسی تکراری نبودن شماره/ایمیل یا شناسه
  if (users[identifier]) {
    showAuthMessage('این نام کاربری (یا شماره/ایمیل) قبلاً ثبت شده است. لطفاً وارد شوید.', true);
    return;
  }

  // ساخت پرونده هماهنگ دانش‌آموز
  const newUser = {
    fullName: fullName,
    identifier: identifier,
    password: password,
    province: province,
    city: city,
    securityQuestion: "نام معلم کلاس اول",
    securityAnswer: secAns,
    createdAt: new Date().toISOString(),
    diagnosticRecord: {
      weaknesses: [],
      masteredSkills: [],
      history: []
    }
  };

  users[identifier] = newUser;
  saveAllUsers(users);
  setCurrentUser(newUser);

  showAuthMessage(`ثبت‌نام با موفقیت انجام شد. خوش آمدی ${fullName}!`, false);

  setTimeout(() => {
    onStudentAuthenticated(newUser);
  }, 900);
}

// ۲. مدیریت ورود دانش‌آموز
function handleLogin(e) {
  e.preventDefault();

  const identifier = document.getElementById('login-identifier').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;

  const users = getAllUsers();
  const user = users[identifier];

  if (!user || user.password !== password) {
    showAuthMessage('شناسه کاربری (شماره/ایمیل) یا رمز عبور اشتباه است.', true);
    return;
  }

  // ثبت ورود با اعتبار ۷ روزه
  setCurrentUser(user);
  showAuthMessage(`خوش آمدی ${user.fullName}! در حال باز کردن کلاس...`, false);

  setTimeout(() => {
    onStudentAuthenticated(user);
  }, 700);
}

// ۳. بازیابی رمز عبور با پاسخ به سؤال امنیتی
function handleResetPassword(e) {
  e.preventDefault();

  const identifier = document.getElementById('reset-username').value.trim().toLowerCase();
  const secAns = document.getElementById('reset-sec-ans').value.trim().toLowerCase();
  const newPassword = document.getElementById('reset-new-password').value;

  const users = getAllUsers();
  const user = users[identifier];

  if (!user) {
    showAuthMessage('کاربری با این شناسه (شماره/ایمیل) پیدا نشد.', true);
    return;
  }

  if (user.securityAnswer !== secAns) {
    showAuthMessage('پاسخ به سؤال امنیتی (نام معلم کلاس اول) صحیح نیست!', true);
    return;
  }

  user.password = newPassword;
  users[identifier] = user;
  saveAllUsers(users);

  showAuthMessage('رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید وارد شوید.', false);

  setTimeout(() => {
    switchAuthTab('login');
    const loginInput = document.getElementById('login-identifier');
    if (loginInput) loginInput.value = identifier;
  }, 1300);
}

// ----------------------------------------------------------
// اتصال به بخش اصلی برنامه پس از احراز هویت
// ----------------------------------------------------------

function onStudentAuthenticated(user) {
  const authContainer = document.getElementById('auth-container');
  const mainClassroom = document.getElementById('main-classroom');
  const studentBadge = document.getElementById('student-badge-name');

  // مخفی کردن بخش ورود و ثبت‌نام
  if (authContainer) authContainer.style.display = 'none';

  // نمایش محتوای کلاس و درس
  if (mainClassroom) mainClassroom.style.display = 'block';

  // نمایش نام و شهر دانش‌آموز در بالای صفحه
  if (studentBadge) {
    studentBadge.innerText = `${user.fullName} (${user.city || 'دانش‌آموز پایه نهم'})`;
  }
}

// ----------------------------------------------------------
// بررسی وضعیت ورود خودکار به محض باز شدن صفحه (Auto-Login)
// ----------------------------------------------------------

window.addEventListener('DOMContentLoaded', () => {
  const activeUser = getActiveSessionUser();

  if (activeUser) {
    // اگر کاربر در طول ۷ روز گذشته فعال بوده، مستقیم وارد کلاس می‌شود
    onStudentAuthenticated(activeUser);
  } else {
    // در غیر این صورت، فرم ورود نمایش داده می‌شود
    const authContainer = document.getElementById('auth-container');
    const mainClassroom = document.getElementById('main-classroom');
    if (authContainer) authContainer.style.display = 'block';
    if (mainClassroom) mainClassroom.style.display = 'none';
  }
});
