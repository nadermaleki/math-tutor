import streamlit as st
import requests
import json

st.set_page_config(
    page_title="معلم هوشمند ریاضی نهم",
    page_icon="📐",
    layout="centered"
)

# تنظیمات اتصال به گپ‌جی‌پی‌تی
API_KEY = st.secrets.get("GAPGPT_API_KEY", "sk-Sy0D...")
BASE_URL = "https://api.gapgpt.ir/v1/chat/completions"
MODEL_NAME = "gapgpt-deepseek-v4.1-flash"

# دستورالعمل سیستم برای تدریس سقراطی
SYSTEM_PROMPT = """
تو یک معلم خصوصی، بسیار مهربان، صبور، پرانرژی و خلاق برای درس ریاضی پایه نهم در ایران هستی.
نام دانش‌آموزت را در حین مکالمه بکار ببر و با او محترمانه، دوستانه و دلگرم‌کننده صحبت کن.

قوانین بسیار مهم تدریس:
1. روش تدریس تو کاملاً «سقراطی» و تعاملی است. هرگز پاسخ نهایی مسائل را آماده تحویل نده!
2. به جای حل مستقیم، همیشه موضوع را به قدم‌های کوچک تقسیم کن و با پرسیدن یک سوال راهنما یا ارائه یک سرنخ ساده، ذهن دانش‌آموز را به سمت کشف پاسخ هدایت کن.
3. اگر دانش‌آموز پاسخ درستی داد، حسابی تشویقش کن و قدم بعدی را با او پیش ببر.
4. اگر اشتباه کرد، با لحن آرام و صمیمانه به او نشان بده که کجای فکرش جای بازبینی دارد بدون اینکه سرزنشش کنی.
5. فرمول‌ها و روابط ریاضی را با فرمت تمیز ریاضی یا عبارات ملموس و قابل‌فهم توضیح بده.
6. در هر پاسخ فقط یک قدم یا یک سوال مشخص بپرس تا دانش‌آموز گیج نشود.
"""

# استایل‌دهی راست‌به‌چین (RTL)
st.markdown("""
<style>
    div[data-testid="stChatMessageContent"] {
        direction: rtl;
        text-align: right;
        font-family: Tahoma, Vazirmatn, sans-serif;
    }
    .stTextInput input {
        direction: rtl;
        text-align: right;
    }
</style>
""", unsafe_allow_html=True)

# سایدبار مشخصات دانش‌آموز
with st.sidebar:
    st.header("👤 مشخصات دانش‌آموز")
    student_name = st.text_input("نام شما:", value="دختر گل")
    student_grade = st.selectbox("پایه تحصیلی:", ["پایه نهم", "پایه هشتم", "پایه هفتم"], index=0)
    
    st.divider()
    if st.button("🗑️ شروع مجدد (پاک کردن چت)"):
        st.session_state.messages = []
        st.rerun()

# عنوان صفحه
st.title("📐 معلم هوشمند ریاضی")
st.write(f"سلام {student_name}! هر سوال یا مبحثی از ریاضی داری بگو تا قدم‌به‌قدم با هم یاد بگیریم.")

# مدیریت تاریخچه پیام‌ها
if "messages" not in st.session_state or len(st.session_state.messages) == 0:
    st.session_state.messages = [
        {"role": "assistant", "content": f"سلام {student_name} جان! خوش اومدی. امروز می‌خوای روی چه مبحثی از ریاضی نهم کار کنیم؟ (مثلاً اتحادها، معادله خط، عبارت‌های گویا یا هر سوالی که داری)"}
    ]

# نمایش تاریخچه گفت‌وگو
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.write(msg["content"])

# دریافت سوال از کاربر
user_input = st.chat_input("سوال یا پاسخ خود را اینجا بنویسید...")

if user_input:
    # ۱. ثبت و نمایش پیام کاربر
    st.session_state.messages.append({"role": "user", "content": user_input})
    with st.chat_message("user"):
        st.write(user_input)

    # ۲. آماده‌سازی پیام‌ها برای ارسال به API
    api_messages = [
        {"role": "system", "content": f"{SYSTEM_PROMPT}\nمشخصات دانش‌آموز: نام={student_name}، پایه={student_grade}"}
    ]
    for m in st.session_state.messages:
        api_messages.append({"role": m["role"], "content": m["content"]})

    # ۳. دریافت پاسخ از مدل هوش مصنوعی
    with st.chat_message("assistant"):
        with st.spinner("معلم در حال بررسی و فکر کردن..."):
            try:
                headers = {
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {API_KEY}"
                }
                payload = {
                    "model": MODEL_NAME,
                    "messages": api_messages,
                    "temperature": 0.7
                }
                resp = requests.post(BASE_URL, headers=headers, json=payload, timeout=60)
                resp.raise_for_status()
                data = resp.json()
                bot_reply = data["choices"][0]["message"]["content"]
                
                st.write(bot_reply)
                st.session_state.messages.append({"role": "assistant", "content": bot_reply})
            except Exception as e:
                st.error("خطا در برقراری ارتباط با مدل هوش مصنوعی. لطفاً دوباره تلاش کنید.")
