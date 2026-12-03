# cc-sop

## 1) تفعيل Firebase (من جهازك، مرة واحدة)
تأكد أن قاعدة Firestore مُنشأة (Build > Firestore Database > Create database > Standard).
ثم في مجلد هذه الملفات:
    npx -y firebase-tools@latest login
    npx -y firebase-tools@latest deploy --only auth,firestore:rules --project sa-co-3b547

يفعّل هذا: Email/Password في Authentication + قواعد الأمان.
(أو يدويًا: Authentication > Sign-in method > Email/Password > Enable، ثم الصق firestore.rules في Firestore > Rules.)

## 2) رفع الموقع
ارفع index.html و.nojekyll على GitHub Pages أو Netlify Drop.

## 3) أول تشغيل
افتح الرابط: ستظهر "أول تشغيل: إنشاء حساب المدير" (مرة واحدة فقط). بعدها من تبويب الموظفون أضف المشرفين (بريد + كلمة مرور).
