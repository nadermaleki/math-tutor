// ==========================================
// ماژول احراز هویت و پرونده دانش‌آموز (auth.js)
// کاملاً مستقل و محفوظ از تغییرات درس‌نامه
// ==========================================

// دریافت لیست تمام کاربران ذخیره‌شده
function getAllUsers() {
  const users = localStorage.getItem('math_tutor_users');
  return users ? JSON.parse(users) : {};
}

// ذخیره لیست کاربران
function saveAllUsers(users) {
  localStorage.setItem('math_tutor_users', JSON.stringify(users));
}

// ثبت کاربر وارد شده فعلی (Session)
function setCurrentUser(user) {
  sessionStorage.setItem('math_tutor_current_user', JSON.stringify(user));
}

// دریافت اطلاعات کاربر لاگین‌شده فعلی
function getCurrentUser() {
  const user = sessionStorage.getItem('math_tutor_current_user');
  return user ? JSON.parse(user) : null;
}

// خروج از حساب
function logoutStudent() {
  sessionStorage.removeItem('math_tutor_current_user');
  window.location.reload();
}

// تغییر نمایش بین فرم ورود و ثبت‌نام
function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-form');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-register');
  const msgBox = document.getElementById('auth-msg');

  if (msgBox) msgBox.style.display = 'none';

  if (tab === 'login') {
    loginForm.style.display = 'block';
    regForm.style.display = 'none';
    forgotForm.style.display = 'none';
    tabLogin.classList.add('active');
    tabReg.classList.remove('active');
  } else if (tab === 'register') {
    loginForm.style.display = 'none';
    regForm.style.display = 'block';
    forgotForm.style.display = 'none';
    tabReg.classList.add('active');
    tabLogin.classList.remove('active');
  }
}

// نمایش فرم فراموشی رمز
function showForgotPassword(e) {
  if (e) e.preventDefault();
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('forgot-form').style.display = 'block';
  document.getElementById('tab-login').classList.remove('active');
  document.getElementById('tab-register').classList.remove('active');
}

// جابجایی بین حالت شماره موبایل/ایمیل و نام کاربری دلخواه
function toggleCustomUsername(checkbox) {
  const label = document.getElementById('reg-id-label');
  const input = document.getElementById('reg-identifier');
  const hint = document.getElementById('reg-id-hint');

  if (checkbox.checked) {
    label.innerText = 'نام کاربری دلخواه:';
    input.placeholder = 'مثال: ali-rezaei (حداقل ۴ کاراکتر)';
    hint.innerText = 'یک شناسه دلخواه برای خودت انتخاب کن که یادت بماند.';
  } else {
    label.innerText = 'شماره موبایل یا ایمیل (نام کاربری شما):';
    input.placeholder = 'مثال: 09123456789 یا info@example.com';
    hint.innerText = 'همین مقدار، نام کاربری اختصاصی و بدون تکرار شما برای ورودهای بعدی خواهد بود.';
  }
}

// مدیریت ثبت‌نام کاربر جدید
function handleRegister(e) {
  e.preventDefault();
  const fullName = document.getElementById('reg-fullname').value.trim();
  const identifier = document.getElementById('reg-identifier').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const province = document.getElementById('reg-province').value.trim();
  const city = document.getElementById('reg-city').value.trim();
  const secAns = document.getElementById('reg-sec-ans').value.trim().toLowerCase();
  const msgBox = document.getElementById('auth-msg');

  const users = getAllUsers();

  if (users[identifier]) {
    msgBox.className = 'auth-msg error';
    msgBox.innerText = 'این نام کاربری (یا شماره/ایمیل) قبلاً ثبت شده است. لطفاً وارد شوید.';
    return;
  }

  // پرونده کامل آموزشی دانش‌آموز
  const newUser = {
    fullName,
    identifier,
    password,
    province,
    city,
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

  msgBox.className = 'auth-msg success';
  msgBox.innerText = `ثبت‌نام با موفقیت انجام شد. خوش آمدی ${fullName}!`;

  setTimeout(() => {
    onStudentAuthenticated(newUser);
  }, 1000);
}

// مدیریت ورود کاربر
function handleLogin(e) {
  e.preventDefault();
  const identifier = document.getElementById('login-identifier').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const msgBox = document.getElementById('auth-msg');

  const users = getAllUsers();
  const user = users[identifier];

  if (!user || user.password !== password) {
    msgBox.className = 'auth-msg error';
    msgBox.innerText = 'شناسه کاربری یا رمز عبور اشتباه است.';
    return;
  }

  setCurrentUser(user);
  msgBox.className = 'auth-msg success';
  msgBox.innerText = `خوش آمدی ${user.fullName}! در حال بارگذاری کلاس...`;

  setTimeout(() => {
    onStudentAuthenticated(user);
  }, 800);
}

// بازیابی رمز عبور با پاسخ سؤال امنیتی
function handleResetPassword(e) {
  e.preventDefault();
  const identifier = document.getElementById('reset-username').value.trim().toLowerCase();
  const secAns = document.getElementById('reset-sec-ans').value.trim().toLowerCase();
  const newPass = document.getElementById('reset-new-password').value;
  const msgBox = document.getElementById('auth-msg');

  const users = getAllUsers();
  const user = users[identifier];

  if (!user) {
    msgBox.className = 'auth-msg error';
    msgBox.innerText = 'کاربری با این مشخصات پیدا نشد.';
    return;
  }

  if (user.securityAnswer !== secAns) {
    msgBox.className = 'auth-msg error';
    msgBox.innerText = 'پاسخ سؤال امنیتی صحیح نیست!';
    return;
  }

  user.password = newPass;
  users[identifier] = user;
  saveAllUsers(users);

  msgBox.className = 'auth-msg success';
  msgBox.innerText = 'رمز عبور با موفقیت تغییر کرد. اکنون وارد شوید.';

  setTimeout(() => {
    switchAuthTab('login');
  }, 1500);
}

// وقتی ورود موفق بود: این تابع بخش ورود را می‌بندد و درس را نشان می‌دهد
function onStudentAuthenticated(user) {
  const authContainer = document.getElementById('auth-container');
  const mainClassroom = document.getElementById('main-classroom');
  const studentBadge = document.getElementById('student-badge-name');

  if (authContainer) authContainer.style.display = 'none';
  if (mainClassroom) mainClassroom.style.display = 'block';
  if (studentBadge) studentBadge.innerText = `${user.fullName} (${user.city})`;
}

// چک کردن وضعیت لاگین به محض باز شدن صفحه
window.addEventListener('DOMContentLoaded', () => {
  const current = getCurrentUser();
  if (current) {
    onStudentAuthenticated(current);
  }
});
