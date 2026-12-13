// ماژول رندر محتوای درس و تمرین‌های ریاضی
(function () {
  function renderLesson() {
    const container = document.getElementById('main-classroom');
    if (!container) return;

    container.innerHTML = `
      <header class="lesson-header">
        <h1>سامانه آموزشی رونیکام | پایه نهم</h1>
        <p style="margin:0; color:#64748b;">فصل پنجم: عبارت‌های جبری و اتحادها — درس اول: اتحاد مربع دوجمله‌ای</p>
      </header>

      <!-- گام اول: درس‌نامه -->
      <section class="card">
        <div class="step-badge">گام ۱: درس‌نامهٔ مفهومی</div>
        <h2>اتحاد مربع دوجمله‌ای</h2>
        <p>توان دوم یک عبارت دو‌جمله‌ای، به معنای ضرب آن پرانتز در خودش است:</p>
        
        <div class="diagram-box">
          <svg viewBox="0 0 700 230" style="max-width: 100%; height: auto;">
            <text x="350" y="35" text-anchor="middle" font-family="Times New Roman, serif" font-size="24">(x ± y)² = (x ± y)(x ± y)</text>
            <text x="260" y="105" text-anchor="middle" font-family="Times New Roman, serif" font-size="28">(x ± y)</text>
            <text x="440" y="105" text-anchor="middle" font-family="Times New Roman, serif" font-size="28">(x ± y)</text>
            
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#d32f2f" />
              </marker>
            </defs>
            
            <path d="M 235 80 Q 320 30 415 80" fill="none" stroke="#d32f2f" stroke-width="2.2" marker-end="url(#arrow)" />
            <path d="M 235 75 Q 350 15 470 80" fill="none" stroke="#d32f2f" stroke-width="2.2" marker-end="url(#arrow)" />
            
            <path d="M 285 125 Q 340 170 415 120" fill="none" stroke="#d32f2f" stroke-width="2.2" marker-end="url(#arrow)" />
            <path d="M 285 130 Q 370 185 470 120" fill="none" stroke="#d32f2f" stroke-width="2.2" marker-end="url(#arrow)" />
            
            <text x="350" y="165" text-anchor="middle" font-family="Times New Roman, serif" font-size="22">= x² ± xy ± yx + y²</text>
            <text x="350" y="210" text-anchor="middle" font-family="Times New Roman, serif" font-size="24" font-weight="bold" fill="#1e3a8a">= x² ± 2xy + y²</text>
          </svg>
        </div>

        <div class="note-box">
          <strong>📌 نکتهٔ کلیدی (خاصیت جابه‌جایی در ضرب):</strong>
          چون در ضرب ترتیب عوامل تأثیری ندارد، همواره <span class="math-inline">yx = xy</span> است. بنابراین دو جملهٔ وسط متشابه بوده و با هم جمع می‌شوند:
          <span class="math-inline">xy + xy = 2xy</span>.
        </div>

        <h3>مثال‌های حل‌شده تشریحی:</h3>
        <div class="example-box">
          <strong>مثال ۱:</strong> حاصل <span class="math-inline">(x + 3)²</span> را بیابید.<br>
          • جمله اول: <span class="math-inline">x</span> ، جمله دوم: <span class="math-inline">3</span><br>
          • جای‌گذاری در اتحاد: <span class="math-inline">(x)² + 2(x)(3) + (3)²</span><br>
          • پاسخ نهایی: <span class="math-inline">x² + 6x + 9</span>
        </div>

        <div class="example-box">
          <strong>مثال ۲:</strong> حاصل <span class="math-inline">(2x - 5)²</span> را بیابید.<br>
          • جای‌گذاری: <span class="math-inline">(2x)² - 2(2x)(5) + (5)²</span><br>
          • <span style="color:#d32f2f;">اشتباه رایج:</span> در <span class="math-inline">(2x)²</span> هم ۲ و هم <span class="math-inline">x</span> توان ۲ می‌گیرند: <span class="math-inline">(2x)² = 4x²</span><br>
          • پاسخ نهایی: <span class="math-inline">4x² - 20x + 25</span>
        </div>
      </section>

      <!-- گام دوم: تست‌های سنجش یادگیری -->
      <section class="card">
        <div class="step-badge">گام ۲: خودآزمایی تستی</div>
        <h2>سؤالات چهارگزینه‌ای</h2>
        <p>گزینه درست را انتخاب کنید تا ارزیابی هوشمند فعال شود:</p>

        <!-- تست ۱ -->
        <div style="margin-bottom: 24px;" class="question-block">
          <p><strong>۱. حاصل عبارت <span class="math-inline">(x + 4)²</span> کدام است؟</strong></p>
          <button class="option-btn" data-correct="false" data-msg="دام آموزشی: جمله وسط (دو برابر حاصل‌ضرب) را فراموش کرده‌اید!">الف) <span class="math-inline">x² + 16</span></button>
          <button class="option-btn" data-correct="false" data-msg="دام آموزشی: ضرب دو جمله را ۲ برابر نکردید (فقط ۴x نوشته شده)">ب) <span class="math-inline">x² + 4x + 16</span></button>
          <button class="option-btn" data-correct="true" data-msg="کاملاً درست است! فرمول دقیق رعایت شد.">ج) <span class="math-inline">x² + 8x + 16</span></button>
          <button class="option-btn" data-correct="false" data-msg="نادرست: ۴ به توان ۲ نرسیده است.">د) <span class="math-inline">x² + 8x + 8</span></button>
          <div class="feedback"></div>
        </div>

        <!-- تست ۲ -->
        <div style="margin-bottom: 24px;" class="question-block">
          <p><strong>۲. حاصل عبارت <span class="math-inline">(3x - 2)²</span> کدام است؟</strong></p>
          <button class="option-btn" data-correct="true" data-msg="آفرین! هم ضریب به توان ۲ رسید و هم علامت منفی وسط رعایت شد.">الف) <span class="math-inline">9x² - 12x + 4</span></button>
          <button class="option-btn" data-correct="false" data-msg="دام آموزشی: عدد ۳ به توان ۲ نرسیده است (باید ۹x² شود)">ب) <span class="math-inline">3x² - 12x + 4</span></button>
          <button class="option-btn" data-correct="false" data-msg="دام آموزشی: علامت پرانتز منفی است، پس جمله وسط باید منفی باشد.">ج) <span class="math-inline">9x² + 12x + 4</span></button>
          <button class="option-btn" data-correct="false" data-msg="دام آموزشی: توان دوم هر عددی همواره مثبت است.">د) <span class="math-inline">9x² - 6x - 4</span></button>
          <div class="feedback"></div>
        </div>
      </section>

      <!-- گام سوم: ارسال برگه دست‌نویس -->
      <section class="card">
        <div class="step-badge">گام ۳: تمرین روی کاغذ (دست‌نویس)</div>
        <h2>حل تشریحی پایانی</h2>
        <p>سوال زیر را با خودکار یا مداد روی یک تکه کاغذ حل کنید و عکس آن را ارسال کنید:</p>
        
        <div style="background:#eff6ff; border:1px solid #bfdbfe; padding: 16px; border-radius: 8px; text-align: center; font-size: 20px;">
          عبارت <span class="math-inline"><strong>(3x - 4y)²</strong></span> را با تمام مراحل به ساده‌ترین صورت بنویسید.
        </div>

        <div class="upload-area" id="dropArea">
          <input type="file" id="fileInput" accept="image/*" style="display:none;">
          <div id="uploadText">
            📷 برای ارسال عکس برگه، اینجا کلیک کنید یا عکس را بکشید و رها کنید
          </div>
          <img id="previewImg" style="max-width: 250px; display: none; margin: 10px auto; border-radius: 6px;" />
        </div>
      </section>

      <!-- بخش نمای مدرس -->
      <section class="card teacher-panel">
        <h3>نمای مدرس (تصحیح و بارم‌بندی)</h3>
        <p style="font-size:14px; color:#475569;">کلید تصحیح سوال تشریحی بر اساس بارم‌بندی مصوب (نمره کل: ۲):</p>
        <table class="rubric-table">
          <tr><th>مرحله راه‌حل</th><th>بارم</th><th>وضعیت مشاهده در برگه</th></tr>
          <tr><td>۱. قالب‌گذاری در پرانتز: <span class="math-inline">(3x)² - 2(3x)(4y) + (4y)²</span></td><td>۰.۵</td><td><input type="checkbox" checked> کامل</td></tr>
          <tr><td>۲. محاسبه توان اول: <span class="math-inline">9x²</span></td><td>۰.۵</td><td><input type="checkbox" checked> کامل</td></tr>
          <tr><td>۳. محاسبه ضرب وسط و علامت: <span class="math-inline">-24xy</span></td><td>۰.۵</td><td><input type="checkbox" checked> کامل</td></tr>
          <tr><td>۴. محاسبه توان دوم: <span class="math-inline">+16y²</span></td><td>۰.۵</td><td><input type="checkbox" checked> کامل</td></tr>
        </table>
      </section>
    `;

    bindLessonEvents();
  }

  function bindLessonEvents() {
    // رویداد گزینه‌های تستی
    document.querySelectorAll('.question-block').forEach(block => {
      const feedback = block.querySelector('.feedback');
      const buttons = block.querySelectorAll('.option-btn');

      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          buttons.forEach(b => {
            b.classList.remove('correct', 'wrong');
            b.disabled = true;
          });

          const isCorrect = btn.getAttribute('data-correct') === 'true';
          const msg = btn.getAttribute('data-msg');

          if (isCorrect) {
            btn.classList.add('correct');
            feedback.style.display = 'block';
            feedback.style.background = '#dcfce7';
            feedback.style.color = '#166534';
            feedback.innerHTML = '✔ ' + msg;
          } else {
            btn.classList.add('wrong');
            feedback.style.display = 'block';
            feedback.style.background = '#fee2e2';
            feedback.style.color = '#991b1b';
            feedback.innerHTML = '✖ ' + msg;
          }
        });
      });
    });

    // رویداد آپلود تصویر
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('fileInput');
    const previewImg = document.getElementById('previewImg');
    const uploadText = document.getElementById('uploadText');

    if (dropArea && fileInput) {
      dropArea.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            previewImg.src = evt.target.result;
            previewImg.style.display = 'block';
            uploadText.innerText = 'عکس برگه با موفقیت بارگذاری شد: ' + file.name;
          };
          reader.readAsDataURL(file);
        }
      });
    }
  }

  // اجرای رندر هنگام بارگذاری صفحه
  document.addEventListener('DOMContentLoaded', renderLesson);
})();
