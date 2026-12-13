// سامانه احراز هویت و ذخیره‌سازی نشست دانش‌آموزان رونیکام
(function () {
  const STORAGE_KEY_USERS = 'ronikam_students';
  const STORAGE_KEY_SESSION = 'ronikam_active_session';
  const SESSION_DAYS = 7;

  // وضعیت کد تأیید در حافظه موقت
  let currentOtp = null;
  let otpExpiresAt = null;
  let otpTimerInterval = null;
  let isEmailVerified = false;

  // توابع کمکی
  function toEnglishDigits(str) {
    if (!str) return '';
    return str
      .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
      .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
  }

  function cleanEmailInput(str) {
    return toEnglishDigits(str).trim().toLowerCase();
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_USERS)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  }

  function getSession() {
    try {
      const sess = JSON.parse(localStorage.getItem(STORAGE_KEY_SESSION));
      if (!sess) return null;
      const now = Date.now();
      const maxAge = SESSION_DAYS * 24 * 60 * 60 * 1000;
      if (now - (sess.lastActiveAt || 0) > maxAge) {
        localStorage.removeItem(STORAGE_KEY_SESSION);
        return null;
      }
      sess.lastActiveAt = now;
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(sess));
      return sess;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    const sess = {
      username: user.username,
      fullName: user.fullName,
      email: user.email || null,
      province: user.province || '',
      city: user.city || '',
      lastActiveAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(sess));
    applySessionUI(sess);
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY_SESSION);
    location.reload();
  }

  // ایجاد قالب HTML به شکل پویا
  function renderAuthUI() {
    const container = document.getElementById('auth-container');
    if (!container) return;

    container.innerHTML = `
      <div class="auth-wrapper" id="auth-box">
        <div class="auth-header">
          <h3>سامانه آموزش ریاضی رونیکام</h3>
          <p>برای شروع تمرین‌ها وارد شوید یا ثبت‌نام کنید</p>
        </div>

        <div class="auth-tabs">
          <button type="button" class="auth-tab-btn active" id="tab-login-btn">ورود</button>
          <button type="button" class="auth-tab-btn" id="tab-register-btn">ثبت‌نام جدید</button>
        </div>

        <div id="auth-alert" class="auth-msg"></div>

        <!-- فرم ورود -->
        <form id="form-login">
          <div class="auth-form-group">
            <label>شناسه کاربری (ایمیل یا نام کاربری)</label>
            <input type="text" id="login-identifier" class="auth-input ltr-input" required placeholder="مثال: nader@gmail.com یا nader9">
          </div>
          <div class="auth-form-group">
            <label>رمز عبور</label>
            <input type="password" id="login-password" class="auth-input" required placeholder="••••••••">
          </div>
          <button type="submit" class="btn-primary-auth">ورود به کلاس ریاضی</button>
        </form>

        <!-- فرم ثبت‌نام -->
        <form id="form-register" style="display: none;">
          <div class="auth-row-2">
            <div class="auth-form-group">
              <label>نام و نام‌خانوادگی</label>
              <input type="text" id="reg-name" class="auth-input" required placeholder="مثلاً: نادر ملکی">
            </div>
          </div>

          <label class="auth-checkbox-group">
            <input type="checkbox" id="reg-no-email-toggle">
            <span>ایمیل ندارم (می‌خواهم نام کاربری دلخواه بسازم)</span>
          </label>

          <!-- فیلد ایمیل و کد تایید -->
          <div id="reg-email-section">
            <div class="auth-form-group">
              <label>ایمیل (فقط حروف انگلیسی)</label>
              <div class="auth-otp-row">
                <input type="email" id="reg-email" class="auth-input ltr-input" placeholder="student@example.com">
                <button type="button" id="btn-send-otp" class="btn-secondary">ارسال کد</button>
              </div>
            </div>

            <div class="auth-form-group" id="otp-input-group" style="display: none;">
              <label>کد تأیید ۶ رقمی</label>
              <div class="auth-otp-row">
                <input type="text" id="reg-otp-code" class="auth-input ltr-input" maxlength="6" placeholder="123456">
                <button type="button" id="btn-verify-otp" class="btn-secondary">تأیید کد</button>
              </div>
              <div id="otp-timer-box" class="otp-timer-text"></div>
            </div>
          </div>

          <!-- فیلد نام کاربری دلخواه -->
          <div class="auth-form-group" id="reg-custom-user-section" style="display: none;">
            <label>نام کاربری دلخواه (حروف یا اعداد انگلیسی)</label>
            <input type="text" id="reg-username" class="auth-input ltr-input" placeholder="user2026">
          </div>

          <!-- سوال امنیتی (فقط برای بدون ایمیل) -->
          <div class="auth-form-group" id="reg-sec-question-section" style="display: none;">
            <label>نام معلم کلاس اول شما چیست؟ (برای بازیابی رمز)</label>
            <input type="text" id="reg-sec-answer" class="auth-input" placeholder="پاسخ را دقیق بنویسید">
          </div>

          <div class="auth-form-group">
            <label>رمز عبور انتخابی</label>
            <input type="password" id="reg-password" class="auth-input" required minlength="4" placeholder="حداقل ۴ کاراکتر">
          </div>

          <div class="auth-row-2">
            <div class="auth-form-group">
              <label>استان</label>
              <input type="text" id="reg-province" class="auth-input" placeholder="مثلاً: تهران">
            </div>
            <div class="auth-form-group">
              <label>شهر</label>
              <input type="text" id="reg-city" class="auth-input" placeholder="مثلاً: فشم">
            </div>
          </div>

          <button type="submit" class="btn-primary-auth">ثبت‌نام و ورود به سامانه</button>
        </form>
      </div>
    `;

    bindAuthEvents();
  }

  function showAlert(msg, isError = true) {
    const el = document.getElementById('auth-alert');
    if (!el) return;
    el.className = 'auth-msg ' + (isError ? 'error' : 'success');
    el.textContent = msg;
    el.style.display = 'block';
  }

  function clearAlert() {
    const el = document.getElementById('auth-alert');
    if (el) el.style.display = 'none';
  }

  // مدیریت رویدادها
  function bindAuthEvents() {
    const tabLogin = document.getElementById('tab-login-btn');
    const tabReg = document.getElementById('tab-register-btn');
    const formLogin = document.getElementById('form-login');
    const formReg = document.getElementById('form-register');
    const noEmailCheck = document.getElementById('reg-no-email-toggle');
    const emailSection = document.getElementById('reg-email-section');
    const customUserSection = document.getElementById('reg-custom-user-section');
    const secQuestionSection = document.getElementById('reg-sec-question-section');
    const emailInput = document.getElementById('reg-email');
    const btnSendOtp = document.getElementById('btn-send-otp');
    const btnVerifyOtp = document.getElementById('btn-verify-otp');
    const otpGroup = document.getElementById('otp-input-group');
    const otpCodeInput = document.getElementById('reg-otp-code');

    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabReg.classList.remove('active');
      formLogin.style.display = 'block';
      formReg.style.display = 'none';
      clearAlert();
    });

    tabReg.addEventListener('click', () => {
      tabReg.classList.add('active');
      tabLogin.classList.remove('active');
      formReg.style.display = 'block';
      formLogin.style.display = 'none';
      clearAlert();
    });

    // سوییچ بین ایمیل و نام کاربری دلخواه
    noEmailCheck.addEventListener('change', () => {
      if (noEmailCheck.checked) {
        emailSection.style.display = 'none';
        customUserSection.style.display = 'block';
        secQuestionSection.style.display = 'block';
        isEmailVerified = false;
      } else {
        emailSection.style.display = 'block';
        customUserSection.style.display = 'none';
        secQuestionSection.style.display = 'none';
      }
      clearAlert();
    });

    // فیلتر کردن ورودی ایمیل به صورت خودکار
    emailInput.addEventListener('input', (e) => {
      e.target.value = cleanEmailInput(e.target.value);
    });

    // ارسال کد OTP
    btnSendOtp.addEventListener('click', () => {
      const email = cleanEmailInput(emailInput.value);
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailPattern.test(email)) {
        showAlert('لطفاً یک آدرس ایمیل معتبر با حروف انگلیسی وارد کنید.');
        return;
      }

      // تولید کد ۶ رقمی
      currentOtp = Math.floor(100000 + Math.random() * 900000).toString();
      otpExpiresAt = Date.now() + 120 * 1000; // ۲ دقیقه
      isEmailVerified = false;

      otpGroup.style.display = 'block';
      btnSendOtp.disabled = true;

      // نمایش کد در قالب پیام آزمایشی (برای فاز تست محلی)
      showAlert(`کد تایید به ${email} ارسال شد. (کد تستی شما: ${currentOtp})`, false);

      startOtpTimer();
    });

    function startOtpTimer() {
      clearInterval(otpTimerInterval);
      const timerBox = document.getElementById('otp-timer-box');
      
      otpTimerInterval = setInterval(() => {
        const remaining = Math.max(0, Math.floor((otpExpiresAt - Date.now()) / 1000));
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        timerBox.textContent = `زمان باقی‌مانده: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        if (remaining <= 0) {
          clearInterval(otpTimerInterval);
          timerBox.textContent = 'کد منقضی شد. می‌توانید مجدداً درخواست کد دهید.';
          btnSendOtp.disabled = false;
          btnSendOtp.textContent = 'ارسال مجدد';
          currentOtp = null;
        }
      }, 1000);
    }

    // تایید کد
    btnVerifyOtp.addEventListener('click', () => {
      const enteredCode = toEnglishDigits(otpCodeInput.value).trim();
      if (!currentOtp || Date.now() > otpExpiresAt) {
        showAlert('کد منقضی شده یا هنوز درخواستی ثبت نشده است.');
        return;
      }
      if (enteredCode === currentOtp) {
        isEmailVerified = true;
        clearInterval(otpTimerInterval);
        document.getElementById('otp-timer-box').textContent = '✅ ایمیل با موفقیت تأیید شد.';
        btnVerifyOtp.disabled = true;
        emailInput.readOnly = true;
        otpCodeInput.readOnly = true;
        showAlert('ایمیل با موفقیت تأیید گردید.', false);
      } else {
        showAlert('کد تأیید واردشده اشتباه است.');
      }
    });

    // ثبت‌نام نهایی
    formReg.addEventListener('submit', (e) => {
      e.preventDefault();
      const users = getUsers();
      const fullName = document.getElementById('reg-name').value.trim();
      const password = document.getElementById('reg-password').value;
      const province = document.getElementById('reg-province').value.trim();
      const city = document.getElementById('reg-city').value.trim();
      const isNoEmail = noEmailCheck.checked;

      let username = '';
      let email = null;
      let secAnswer = null;

      if (isNoEmail) {
        username = toEnglishDigits(document.getElementById('reg-username').value).trim().toLowerCase();
        secAnswer = document.getElementById('reg-sec-answer').value.trim();
        if (!username) {
          showAlert('لطفاً نام کاربری دلخواه را وارد کنید.');
          return;
        }
        if (!secAnswer) {
          showAlert('لطفاً پاسخ سوال امنیتی را وارد کنید.');
          return;
        }
      } else {
        email = cleanEmailInput(emailInput.value);
        username = email;
        if (!isEmailVerified) {
          showAlert('ابتدا باید کد تأیید ارسال‌شده به ایمیل را تأیید کنید.');
          return;
        }
      }

      // بررسی یکتا بودن
      const exists = users.some(u => u.username === username || (email && u.email === email));
      if (exists) {
        showAlert('این ایمیل یا نام کاربری قبلاً در سامانه ثبت شده است.');
        return;
      }

      const newUser = {
        username,
        email,
        fullName,
        password,
        secAnswer,
        province,
        city,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);
      setSession(newUser);
    });

    // لاگین
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = cleanEmailInput(document.getElementById('login-identifier').value);
      const pass = document.getElementById('login-password').value;
      const users = getUsers();

      const user = users.find(u => (u.username === id || u.email === id) && u.password === pass);
      if (user) {
        setSession(user);
      } else {
        showAlert('شناسه کاربری یا رمز عبور اشتباه است.');
      }
    });
  }

  function applySessionUI(session) {
    const authBox = document.getElementById('auth-container');
    const mainClassroom = document.getElementById('main-classroom');

    if (session) {
      if (authBox) authBox.style.display = 'none';
      if (mainClassroom) mainClassroom.style.display = 'block';

      // دکمه خروج در هدر
      let userBadge = document.getElementById('user-header-badge');
      if (!userBadge) {
        userBadge = document.createElement('div');
        userBadge.id = 'user-header-badge';
        userBadge.style.cssText = 'background:#f8fafc; border:1px solid #cbd5e1; padding:6px 12px; border-radius:8px; display:inline-flex; gap:12px; align-items:center; font-size:0.9rem; margin-bottom:15px;';
        
        const header = document.querySelector('header') || document.body;
        header.insertBefore(userBadge, header.firstChild);
      }
      userBadge.innerHTML = `
        <span>👤 دانش‌آموز: <strong>${session.fullName || session.username}</strong></span>
        ${session.city ? `<span style="color:#64748b;">(${session.city})</span>` : ''}
        <button id="btn-logout" style="background:#fee2e2; border:none; color:#b91c1c; padding:3px 8px; border-radius:5px; cursor:pointer; font-family:inherit;">خروج</button>
      `;
      document.getElementById('btn-logout').onclick = logout;
    } else {
      if (authBox) authBox.style.display = 'block';
      if (mainClassroom) mainClassroom.style.display = 'none';
    }
  }

  // اجرای اولیه هنگام لود صفحه
  document.addEventListener('DOMContentLoaded', () => {
    renderAuthUI();
    const session = getSession();
    applySessionUI(session);
  });
})();
