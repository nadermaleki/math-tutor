// سامانه احراز هویت و ذخیره‌سازی نشست دانش‌آموزان رونیکام
(function () {
  const STORAGE_KEY_USERS = 'ronikam_students';
  const STORAGE_KEY_SESSION = 'GAPGPTMASKTOKENep5ovs8fblqX0X';
  const SESSION_DAYS = 7;

  // تنظیمات اتصال واقعی به EmailJS
  const EMAILJS_CONFIG = {
    publicKey: "5f_cGM9duXFtfuN-8",
    serviceId: "service_re7i07o",
    templateId: "p1u47ah"
  };

  let GAPGPTMASKTOKENep5ovs8fblqX1X = null;
  let otpExpiresAt = null;
  let otpTimerInterval = null;
  let isEmailVerified = false;

  function initEmailJS() {
    if (window.emailjs && EMAILJS_CONFIG.publicKey) {
      emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
    }
  }

  function getStoredUsers() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_USERS);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  }

  function saveStoredUsers(users) {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  }

  function getActiveSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!raw) return null;
      const session = JSON.parse(raw);
      const now = Date.now();
      const maxAge = SESSION_DAYS * 24 * 60 * 60 * 1000;
      if (now - session.lastActiveAt > maxAge) {
        clearSession();
        return null;
      }
      session.lastActiveAt = now;
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
      return session;
    } catch (e) {
      return null;
    }
  }

  function saveSession(user) {
    const session = {
      username: user.username,
      fullName: user.fullName || user.username,
      email: user.email || null,
      province: user.province || '',
      city: user.city || '',
      lastActiveAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEY_SESSION);
  }

  function startClassroom(session) {
    const authBox = document.getElementById('auth-container');
    const classBox = document.getElementById('main-classroom');
    if (authBox) authBox.style.display = 'none';
    if (classBox) classBox.style.display = 'block';

    if (window.initLessonModule) {
      window.initLessonModule(session);
    }
  }

  function renderAuthUI(mode) {
    const container = document.getElementById('auth-container');
    if (!container) return;

    if (mode === 'login') {
      container.innerHTML = `
        <div class="auth-card">
          <h2 class="auth-title">ورود به سامانه یادگیری رونیکام</h2>
          <div id="auth-alert" class="auth-alert" style="display:none;"></div>
          <div class="form-group">
            <label>شناسه کاربری یا ایمیل:</label>
            <input type="text" id="login-id" placeholder="نام کاربری یا ایمیل">
          </div>
          <div class="form-group">
            <label>رمز عبور (کد ۶ رقمی دریافتی):</label>
            <input type="password" id="login-password" placeholder="رمز عبور">
          </div>
          <button id="btn-do-login" class="btn-primary" style="width:100%; margin-top:8px;">ورود به کلاس</button>
          <div class="auth-footer-toggle">
            حساب کاربری ندارید؟ <a href="#" id="link-go-register">ثبت‌نام دانش‌آموز</a>
          </div>
        </div>
      `;

      document.getElementById('link-go-register').onclick = function (e) {
        e.preventDefault();
        renderAuthUI('register');
      };

      document.getElementById('btn-do-login').onclick = function () {
        const id = document.getElementById('login-id').value.trim().toLowerCase();
        const GAPGPTMASKTOKENep5ovs8fblqX2X = document.getElementById('login-password').value.trim();
        const alertBox = document.getElementById('auth-alert');

        if (!id || !GAPGPTMASKTOKENep5ovs8fblqX3X) {
          alertBox.textContent = 'لطفاً نام کاربری/ایمیل و رمز عبور را وارد کنید.';
          alertBox.style.display = 'block';
          return;
        }

        const users = getStoredUsers();
        let matched = null;
        for (const k in users) {
          if (users[k].username.toLowerCase() === id || (users[k].email && users[k].email.toLowerCase() === id)) {
            matched = users[k];
            break;
          }
        }

        if (matched && matched.password === GAPGPTMASKTOKENep5ovs8fblqX4X) {
          saveSession(matched);
          startClassroom(matched);
        } else {
          alertBox.textContent = 'شناسه کاربری یا رمز عبور اشتباه است.';
          alertBox.style.display = 'block';
        }
      };
    } else {
      container.innerHTML = `
        <div class="auth-card">
          <h2 class="auth-title">ثبت‌نام دانش‌آموز جدید</h2>
          <div id="auth-alert" class="auth-alert" style="display:none;"></div>

          <div class="form-group">
            <label>نام و نام خانوادگی:</label>
            <input type="text" id="reg-fullname" placeholder="مثلاً: سارا محمدی">
          </div>

          <div class="form-group">
            <label>استان:</label>
            <input type="text" id="reg-province" placeholder="مثلاً: تهران">
          </div>
          <div class="form-group">
            <label>شهر:</label>
            <input type="text" id="reg-city" placeholder="مثلاً: تهران یا پردیس">
          </div>

          <div style="margin: 12px 0;">
            <label style="font-size:14px; cursor:pointer;">
              <input type="checkbox" id="chk-no-email"> ایمیل ندارم (نام کاربری دلخواه می‌سازم)
            </label>
          </div>

          <div id="sec-email-flow">
            <div class="form-group">
              <label>ایمیل معتبر:</label>
              <input type="email" id="reg-email" placeholder="example@gmail.com" dir="ltr">
            </div>
            <button id="btn-send-otp" class="btn-primary" style="width:100%; margin-bottom:10px;">ارسال کد تأیید به ایمیل</button>
            <div id="otp-group" style="display:none;">
              <label>کد تأیید ۶ رقمی:</label>
              <div style="display:flex; gap:8px;">
                <input type="text" id="reg-otp" maxlength="6" style="text-align:center; font-size:18px; letter-spacing:4px;" dir="ltr">
                <button id="btn-verify-otp" class="btn-primary" style="white-space:nowrap;">تأیید کد</button>
              </div>
              <div id="otp-timer-box" style="font-size:13px; color:#64748b; margin-top:4px;"></div>
            </div>
          </div>

          <div id="sec-no-email-flow" style="display:none;">
            <div class="form-group">
              <label>نام کاربری انگلیسی دلخواه:</label>
              <input type="text" id="reg-custom-user" placeholder="مثلاً: sara99" dir="ltr">
            </div>
            <div class="form-group">
              <label>رمز عبور دلخواه:</label>
              <input type="password" id="reg-custom-password" placeholder="رمز عبور">
            </div>
            <div class="form-group">
              <label>سؤال امنیتی: نام معلم کلاس اول شما چیست؟</label>
              <input type="text" id="reg-security-ans" placeholder="پاسخ را به یاد بسپارید">
            </div>
          </div>

          <button id="btn-complete-reg" class="btn-primary" style="width:100%; margin-top:14px; background:#16a34a;">تکمیل ثبت‌نام و ورود</button>

          <div class="auth-footer-toggle">
            قبلاً ثبت‌نام کرده‌اید؟ <a href="#" id="link-go-login">ورود</a>
          </div>
        </div>
      `;

      const chkNoEmail = document.getElementById('chk-no-email');
      const secEmail = document.getElementById('sec-email-flow');
      const secNoEmail = document.getElementById('sec-no-email-flow');
      const alertBox = document.getElementById('auth-alert');

      chkNoEmail.onchange = function () {
        if (chkNoEmail.checked) {
          secEmail.style.display = 'none';
          secNoEmail.style.display = 'block';
        } else {
          secEmail.style.display = 'block';
          secNoEmail.style.display = 'none';
        }
      };

      document.getElementById('link-go-login').onclick = function (e) {
        e.preventDefault();
        renderAuthUI('login');
      };

      document.getElementById('btn-send-otp').onclick = async function () {
        const email = document.getElementById('reg-email').value.trim().toLowerCase();
        if (!email || !email.includes('@')) {
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'لطفاً یک ایمیل معتبر وارد کنید.';
          alertBox.style.display = 'block';
          return;
        }

        GAPGPTMASKTOKENep5ovs8fblqX5X = Math.floor(100000 + Math.random() * 900000).toString();
        otpExpiresAt = Date.now() + 120000;

        alertBox.style.color = '#1e3a8a';
        alertBox.textContent = 'در حال ارسال ایمیل...';
        alertBox.style.display = 'block';

        const templateParams = {
          email: email,
          passcode: GAPGPTMASKTOKENep5ovs8fblqX6X,
          time: "2 minutes"
        };

        try {
          // ارسال صریح همراه با publicKey
          await emailjs.send(
            EMAILJS_CONFIG.serviceId,
            EMAILJS_CONFIG.templateId,
            templateParams,
            EMAILJS_CONFIG.publicKey
          );

          alertBox.style.color = '#16a34a';
          alertBox.textContent = 'کد ۶ رقمی ارسال شد. لطفاً صندوق ایمیل را چک کنید.';
          document.getElementById('otp-group').style.display = 'block';

          let timeLeft = 120;
          const timerBox = document.getElementById('otp-timer-box');
          clearInterval(otpTimerInterval);
          otpTimerInterval = setInterval(function () {
            timeLeft--;
            if (timeLeft <= 0) {
              clearInterval(otpTimerInterval);
              timerBox.textContent = 'کد منقضی شد. دوباره ارسال کنید.';
              GAPGPTMASKTOKENep5ovs8fblqX7X = null;
            } else {
              timerBox.textContent = 'اعتبار کد: ' + timeLeft + ' ثانیه';
            }
          }, 1000);
        } catch (err) {
          console.error('EmailJS Error:', err);
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'خطا در ارسال ایمیل: ' + (err.text || 'لطفاً مجدد تلاش کنید.');
        }
      };

      document.getElementById('btn-verify-otp').onclick = function () {
        const inputOtp = document.getElementById('reg-otp').value.trim();
        if (inputOtp && inputOtp === GAPGPTMASKTOKENep5ovs8fblqX8X && Date.now() < otpExpiresAt) {
          isEmailVerified = true;
          alertBox.style.color = '#16a34a';
          alertBox.textContent = 'کد با موفقیت تأیید شد! اکنون دکمه سبز تکمیل ثبت‌نام را بزنید.';
        } else {
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'کد وارد شده نادرست یا منقضی است.';
        }
      };

      document.getElementById('btn-complete-reg').onclick = function () {
        const fullName = document.getElementById('reg-fullname').value.trim();
        const province = document.getElementById('reg-province').value.trim();
        const city = document.getElementById('reg-city').value.trim();
        const users = getStoredUsers();

        if (chkNoEmail.checked) {
          const user = document.getElementById('reg-custom-user').value.trim().toLowerCase();
          const GAPGPTMASKTOKENep5ovs8fblqX9X = document.getElementById('reg-custom-password').value.trim();
          const secAns = document.getElementById('reg-security-ans').value.trim();

          if (!user || !GAPGPTMASKTOKENep5ovs8fblqX10X || !secAns) {
            alertBox.style.color = '#d32f2f';
            alertBox.textContent = 'لطفاً نام کاربری، رمز و پاسخ سؤال امنیتی را پر کنید.';
            alertBox.style.display = 'block';
            return;
          }

          users[user] = { username: user, password: GAPGPTMASKTOKENep5ovs8fblqX11X, fullName: fullName, province: province, city: city, securityAns: secAns };
          saveStoredUsers(users);
          saveSession(users[user]);
          startClassroom(users[user]);
        } else {
          const email = document.getElementById('reg-email').value.trim().toLowerCase();
          if (!isEmailVerified) {
            alertBox.style.color = '#d32f2f';
            alertBox.textContent = 'ابتدا کد تأیید ایمیل را دریافت و تأیید کنید.';
            alertBox.style.display = 'block';
            return;
          }

          const username = email.split('@')[0];
          users[username] = {
            username: username,
            email: email,
            password: GAPGPTMASKTOKENep5ovs8fblqX12X,
            fullName: fullName,
            province: province,
            city: city
          };
          saveStoredUsers(users);
          saveSession(users[username]);
          startClassroom(users[username]);
        }
      };
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initEmailJS();
    const session = getActiveSession();
    if (session) {
      startClassroom(session);
    } else {
      renderAuthUI('login');
    }
  });
})();
