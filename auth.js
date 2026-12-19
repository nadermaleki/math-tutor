// سامانه احراز هویت و ذخیره‌سازی نشست دانش‌آموزان رونیکام
(function () {
  // تنظیمات اتصال رسمی EmailJS
  const EMAILJS_CONFIG = {
    publicKey: "5f_cGM9duXFtfuN-8",
    serviceId: "service_re7i07o",
    templateId: "template_6v4g1lg"
  };

  // پایگاه داده استاندارد ۳۱ استان و شهرستان‌های شاخص ایران
  const IRAN_PROVINCES = {
    "تهران": ["تهران", "پردیس", "دماوند", "ری", "شهریار", "شمیرانات", "اسلامشهر", "ورامین", "پاکدشت", "قدس", "رباط‌کریم", "ملارد", "فیروزکوه"],
    "البرز": ["کرج", "فردیس", "هشتگرد (ساوجبلاغ)", "نظرآباد", "طالقان", "اشتهارد", "چهارباغ"],
    "اصفهان": ["اصفهان", "کاشان", "خمینی‌شهر", "نجف‌آباد", "شاهین‌شهر", "فولادشهر", "شهرضا", "لنجان", "فلاورجان", "مبارکه", "گلپایگان", "خوانسار", "نائین", "نطنز"],
    "فارس": ["شیراز", "مرودشت", "جهرم", "فسا", "کازرون", "لارستان", "آباده", "داراب", "فیروزآباد", "ممسنی", "نی‌ریز", "اقلید"],
    "خراسان رضوی": ["مشهد", "نیشابور", "سبزوار", "تربت حیدریه", "قوچان", "کاشمر", "گناباد", "چناران", "سرخس", "فریمان", "تربت جام", "تایباد"],
    "آذربایجان شرقی": ["تبریز", "مراغه", "مرند", "میانه", "اهر", "بناب", "سراب", "شبستر", "آذرشهر", "اسکو", "جلفا"],
    "مازندران": ["ساری", "بابل", "آمل", "قائم‌شهر", "چالوس", "تنکابن", "نوشهر", "بابلسر", "محمودآباد", "رامسر", "نور", "نکا", "بهشهر"],
    "گیلان": ["رشت", "بندر انزلی", "لاهیجان", "لنگرود", "فومن", "رودسر", "تالش", "صومعه‌سرا", "آستارا", "آستانه اشرفیه", "رودبار"],
    "خوزستان": ["اهواز", "دزفول", "آبادان", "خرمشهر", "ماهشهر", "بهبهان", "شوشتر", "مسجد سلیمان", "اندیمشک", "ایذه", "رامهرمز", "امیدیه"],
    "قم": ["قم", "جعفریه", "دستجرد", "قنوات", "کهک"],
    "مرکزی": ["اراک", "ساوه", "خمین", "محلات", "دلیجان", "زرندیه", "شازند", "تفرش", "آشتیان"],
    "قزوین": ["قزوین", "تاکستان", "الوند", "بویین‌زهرا", "آبیک", "محمدیه"],
    "همدان": ["همدان", "ملایر", "نهاوند", "تویسرکان", "کبودرآهنگ", "بهار", "رزن", "فامنین"],
    "یزد": ["یزد", "میبد", "اردکان", "مهریز", "بافق", "ابرکوه", "تفت", "اشکذر"],
    "کرمان": ["کرمان", "سیرجان", "رفسنجان", "جیرفت", "بم", "زرند", "کهنوج", "شهربابک", "بافت"],
    "کرمانشاه": ["کرمانشاه", "اسلام‌آباد غرب", "کنگاور", "جوانرود", "سنقر", "صحنه", "هرسین", "پاوه", "سرپل ذهاب"],
    "کردستان": ["سنندج", "سقز", "مریوان", "بانه", "قروه", "کامیاران", "بیجار", "دیواندره"],
    "آذربایجان غربی": ["ارومیه", "خوی", "بوکان", "مهاباد", "میاندوآب", "سلماس", "پیرانشهر", "نقده", "سردشت", "ماکو"],
    "لرستان": ["خرم‌آباد", "بروجرد", "دورود", "کوهدشت", "الیگودرز", "نورآباد", "ازنا", "پلدختر"],
    "گلستان": ["گرگان", "گنبد کاووس", "علی‌آباد کتول", "بندر ترکمن", "کلاله", "آق‌قلا", "کردکوی", "مینودشت"],
    "سمنان": ["سمنان", "شاهرود", "دامغان", "گرمسار", "مهدی‌شهر", "سرخه", "آرادان"],
    "زنجان": ["زنجان", "ابهر", "خرمدره", "قیدار", "طارم", "ماه‌نشان"],
    "اردبیل": ["اردبیل", "پارس‌آباد", "مشگین‌شهر", "خلخال", "گرمی", "بیله‌سوار", "نمین"],
    "بوشهر": ["بوشهر", "برازجان", "گناوه", "کنگان", "عسلویه", "خورموج", "دیلم", "دیر"],
    "هرمزگان": ["بندرعباس", "قشم", "کیش", "میناب", "بندرلنگه", "حاجی‌آباد", "رودان", "جاسک"],
    "سیستان و بلوچستان": ["زاهدان", "زابل", "چابهار", "ایرانشهر", "سراوان", "خاش", "نیک‌شهر"],
    "چهارمحال و بختیاری": ["شهرکرد", "بروجن", "لردگان", "فارسان", "سامان", "فرخ‌شهر"],
    "کهگیلویه و بویراحمد": ["یاسوج", "دوگنبدان (گچساران)", "دهدشت", "سی‌سخت", "چرام"],
    "ایلام": ["ایلام", "دهلران", "ایوان", "آبدانان", "دره‌شهر", "مهران"],
    "خراسان جنوبی": ["بیرجند", "قائنات", "فردوس", "طبس", "نهبندان", "بشرویه"],
    "خراسان شمالی": ["بجنورد", "شیروان", "اسفراین", "آشخانه", "جاجرم", "گرمه"]
  };

  const STORAGE_KEY_USERS = 'ronikam_students_v1';
  const STORAGE_KEY_SESSION = 'ronikam_session_v1';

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
      const data = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!data) return null;
      const session = JSON.parse(data);
      if (Date.now() - session.lastActiveAt > 30 * 24 * 3600 * 1000) {
        clearSession();
        return null;
      }
      session.lastActiveAt = Date.now();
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
      grade: user.grade || '9',
      province: user.province || '',
      city: user.city || '',
      lastActiveAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
    return session;
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEY_SESSION);
    localStorage.removeItem('ronikam_user');
  }

  function startClassroom(session) {
    // ثبت هویت دانش‌آموز برای صفحه چت و تله‌متری
    const userName = (session && (session.fullName || session.username || session.email)) || 'دانش‌آموز';
    localStorage.setItem('ronikam_user', userName);
    if (session && session.grade) {
      localStorage.setItem('ronikam_grade', session.grade);
    }
    // هدایت مستقیم و قطعی به صفحه تست
    window.location.href = 'first-test.html';
  }

  function renderAuthUI(mode) {
    const container = document.getElementById('auth-container');
    if (!container) return;

    if (mode === 'login') {
      container.innerHTML = `
        <h2 class="auth-title">ورود به سامانه یادگیری رونیکام</h2>
        <div id="auth-alert" class="auth-alert" style="display:none;"></div>
        <div class="auth-field">
          <label>شناسه کاربری یا ایمیل:</label>
          <input type="text" id="login-id" placeholder="نام کاربری یا ایمیل">
        </div>
        <div class="auth-field">
          <label>رمز عبور (کد ۶ رقمی دریافتی یا رمز انتخابی):</label>
          <input type="password" id="login-password" placeholder="رمز عبور">
        </div>
        <button id="btn-do-login" class="btn-primary" style="width:100%; margin-top:8px;">ورود به کلاس</button>
        <div class="auth-footer" style="margin-top:12px; font-size:13px; text-align:center;">
          حساب کاربری ندارید؟ <a href="#" id="link-go-register" style="color:#2563eb; font-weight:bold;">ثبت‌نام دانش‌آموز</a>
        </div>
      `;

      document.getElementById('link-go-register').addEventListener('click', (e) => {
        e.preventDefault();
        renderAuthUI('register');
      });

      document.getElementById('btn-do-login').addEventListener('click', () => {
        const id = document.getElementById('login-id').value.trim();
        const pass = document.getElementById('login-password').value.trim();
        const alertBox = document.getElementById('auth-alert');

        if (!id || !pass) {
          alertBox.style.display = 'block';
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'لطفاً نام کاربری/ایمیل و رمز عبور را وارد کنید.';
          return;
        }

        const users = getStoredUsers();
        let matched = null;
        for (let u in users) {
          if ((users[u].username === id || users[u].email === id) && users[u].password === pass) {
            matched = users[u];
            break;
          }
        }

        if (matched) {
          saveSession(matched);
          startClassroom(matched);
        } else {
          alertBox.style.display = 'block';
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'شناسه کاربری یا رمز عبور اشتباه است.';
        }
      });

    } else {
      // فرم ثبت‌نام دانش‌آموز
      container.innerHTML = `
        <h2 class="auth-title">ثبت‌نام دانش‌آموز جدید</h2>
        <div id="auth-alert" class="auth-alert" style="display:none;"></div>
        
        <div class="auth-field">
          <label>نام و نام خانوادگی:</label>
          <input type="text" id="reg-fullname" placeholder="مثلاً: سارا محمدی">
        </div>

        <div class="auth-field">
          <label>پایه تحصیلی:</label>
          <select id="reg-grade" style="width:100%; padding:9px; border-radius:8px; border:1px solid #cbd5e1; font-family:inherit; background:white;">
            <option value="9" selected>پایه نهم (پیش‌فرض)</option>
            <option value="7">پایه هفتم</option>
            <option value="8">پایه هشتم</option>
            <option value="10">پایه دهم</option>
            <option value="11">پایه یازدهم</option>
            <option value="12">پایه دوازدهم</option>
            <option value="6">پایه ششم</option>
            <option value="5">پایه پنجم</option>
            <option value="4">پایه چهارم</option>
            <option value="3">پایه سوم</option>
            <option value="2">پایه دوم</option>
            <option value="1">پایه اول</option>
          </select>
        </div>

        <div style="display:flex; gap:10px;">
          <div class="auth-field" style="flex:1;">
            <label>استان:</label>
            <select id="reg-province" style="width:100%; padding:9px; border-radius:8px; border:1px solid #cbd5e1; font-family:inherit; background:white;">
              <option value="">انتخاب استان...</option>
            </select>
          </div>
          <div class="auth-field" style="flex:1;">
            <label>شهر:</label>
            <select id="reg-city" style="width:100%; padding:9px; border-radius:8px; border:1px solid #cbd5e1; font-family:inherit; background:white;" disabled>
              <option value="">ابتدا استان...</option>
            </select>
          </div>
        </div>

        <div class="auth-field" style="margin-top:4px;">
          <label style="font-size:13px; cursor:pointer; color:#475569;">
            <input type="checkbox" id="chk-no-email"> ایمیل ندارم (ثبت‌نام مستقیم با نام کاربری)
          </label>
        </div>

        <div id="email-mode-fields">
          <div class="auth-field">
            <label>ایمیل دانش‌آموز:</label>
            <input type="email" id="reg-email" placeholder="example@gmail.com" dir="ltr">
            <button id="btn-send-otp" class="btn-primary" style="width:100%; margin-top:6px; margin-bottom:6px;">ارسال کد تأیید به ایمیل</button>
            <div id="otp-timer-box" style="font-size:12px; color:#64748b; text-align:center;"></div>
          </div>
          <div class="auth-field" style="display:flex; gap:8px;">
            <input type="text" id="reg-otp" placeholder="کد ۶ رقمی" maxlength="6" style="text-align:center; font-size:16px; letter-spacing:4px;" dir="ltr">
            <button id="btn-verify-otp" class="btn-primary" style="white-space:nowrap;">تأیید کد</button>
          </div>
        </div>

        <div id="no-email-fields" style="display:none;">
          <div class="auth-field">
            <label>نام کاربری انگلیسی دلخواه:</label>
            <input type="text" id="reg-custom-user" placeholder="مثلاً: sara99" dir="ltr">
          </div>
          <div class="auth-field">
            <label>رمز عبور دلخواه:</label>
            <input type="password" id="reg-custom-password" placeholder="رمز عبور">
          </div>
          <div class="auth-field">
            <label>سؤال امنیتی: نام معلم کلاس اول شما چیست؟</label>
            <input type="text" id="reg-security-ans" placeholder="پاسخ را به یاد بسپارید">
          </div>
        </div>

        <button id="btn-complete-reg" class="btn-primary" style="width:100%; margin-top:12px; background:#16a34a;">تکمیل ثبت‌نام و ورود</button>

        <div class="auth-footer" style="margin-top:12px; font-size:13px; text-align:center;">
          قبلاً ثبت‌نام کرده‌اید؟ <a href="#" id="link-go-login" style="color:#2563eb; font-weight:bold;">ورود</a>
        </div>
      `;

      // راه‌اندازی منوهای استان و شهر
      const provSelect = document.getElementById('reg-province');
      const citySelect = document.getElementById('reg-city');
      for (let p in IRAN_PROVINCES) {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        provSelect.appendChild(opt);
      }

      provSelect.addEventListener('change', () => {
        const sel = provSelect.value;
        citySelect.innerHTML = '<option value="">انتخاب شهر...</option>';
        if (sel && IRAN_PROVINCES[sel]) {
          citySelect.disabled = false;
          IRAN_PROVINCES[sel].forEach(c => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.textContent = c;
            citySelect.appendChild(opt);
          });
        } else {
          citySelect.disabled = true;
        }
      });

      document.getElementById('link-go-login').addEventListener('click', (e) => {
        e.preventDefault();
        renderAuthUI('login');
      });

      const chkNoEmail = document.getElementById('chk-no-email');
      const emailFields = document.getElementById('email-mode-fields');
      const noEmailFields = document.getElementById('no-email-fields');
      chkNoEmail.addEventListener('change', () => {
        if (chkNoEmail.checked) {
          emailFields.style.display = 'none';
          noEmailFields.style.display = 'block';
        } else {
          emailFields.style.display = 'block';
          noEmailFields.style.display = 'none';
        }
      });

      let generatedOtp = null;
      let otpVerified = false;
      let otpTimerInterval = null;

      document.getElementById('btn-send-otp').addEventListener('click', async () => {
        const email = document.getElementById('reg-email').value.trim();
        const alertBox = document.getElementById('auth-alert');
        const timerBox = document.getElementById('otp-timer-box');

        if (!email || !email.includes('@')) {
          alertBox.style.display = 'block';
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'لطفاً یک ایمیل معتبر وارد کنید.';
          return;
        }

        generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
        alertBox.style.display = 'block';
        alertBox.style.color = '#1e3a8a';
        alertBox.textContent = 'در حال ارسال کد به ایمیل...';

        try {
          const templateParams = {
            email: email,
            passcode: generatedOtp,
            time: "2 دقیقه"
          };
          await emailjs.send(
            EMAILJS_CONFIG.serviceId,
            EMAILJS_CONFIG.templateId,
            templateParams,
            EMAILJS_CONFIG.publicKey
          );
          alertBox.style.color = '#16a34a';
          alertBox.textContent = 'کد ۶ رقمی ارسال شد. لطفاً صندوق ایمیل خود را بررسی کنید.';

          let timeLeft = 120;
          if (otpTimerInterval) clearInterval(otpTimerInterval);
          otpTimerInterval = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
              clearInterval(otpTimerInterval);
              generatedOtp = null;
              timerBox.textContent = 'کد منقضی شد. لطفاً دوباره دکمه ارسال را بزنید.';
            } else {
              timerBox.textContent = 'اعتبار کد: ' + timeLeft + ' ثانیه';
            }
          }, 1000);

        } catch (err) {
          console.error('EmailJS Error:', err);
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'خطا در ارسال ایمیل. لطفاً مجدداً تلاش کنید.';
        }
      });

      document.getElementById('btn-verify-otp').addEventListener('click', () => {
        const enteredOtp = document.getElementById('reg-otp').value.trim();
        const alertBox = document.getElementById('auth-alert');
        if (generatedOtp && enteredOtp === generatedOtp) {
          otpVerified = true;
          alertBox.style.display = 'block';
          alertBox.style.color = '#16a34a';
          alertBox.textContent = 'کد تأیید شد! اکنون دکمه سبز تکمیل ثبت‌نام را بزنید.';
        } else {
          alertBox.style.display = 'block';
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'کد وارد شده نادرست یا منقضی است.';
        }
      });

      document.getElementById('btn-complete-reg').addEventListener('click', () => {
        const fullName = document.getElementById('reg-fullname').value.trim();
        const grade = document.getElementById('reg-grade').value;
        const province = document.getElementById('reg-province').value;
        const city = document.getElementById('reg-city').value;
        const alertBox = document.getElementById('auth-alert');
        alertBox.style.display = 'block';

        if (!fullName) {
          alertBox.style.color = '#d32f2f';
          alertBox.textContent = 'لطفاً نام و نام خانوادگی را وارد کنید.';
          return;
        }

        const users = getStoredUsers();

        if (chkNoEmail.checked) {
          const user = document.getElementById('reg-custom-user').value.trim();
          const pass = document.getElementById('reg-custom-password').value.trim();
          const secAns = document.getElementById('reg-security-ans').value.trim();

          if (!user || !pass || !secAns) {
            alertBox.style.color = '#d32f2f';
            alertBox.textContent = 'لطفاً نام کاربری، رمز و پاسخ سؤال امنیتی را وارد کنید.';
            return;
          }

          users[user] = {
            username: user,
            password: pass,
            fullName: fullName,
            grade: grade,
            province: province,
            city: city,
            securityAns: secAns
          };
          saveStoredUsers(users);
          saveSession(users[user]);
          startClassroom(users[user]);

        } else {
          const email = document.getElementById('reg-email').value.trim();
          if (!otpVerified) {
            alertBox.style.color = '#d32f2f';
            alertBox.textContent = 'ابتدا کد تأیید ایمیل را دریافت و تأیید کنید.';
            return;
          }

          const username = email.split('@')[0];
          users[username] = {
            username: username,
            email: email,
            password: generatedOtp,
            fullName: fullName,
            grade: grade,
            province: province,
            city: city
          };
          saveStoredUsers(users);
          saveSession(users[username]);
          startClassroom(users[username]);
        }
      });
    }
  }

  // شروع اجرای برنامه
  initEmailJS();
  const session = getActiveSession();
  if (session) {
    startClassroom(session);
  } else {
    renderAuthUI('login');
  }
})();
