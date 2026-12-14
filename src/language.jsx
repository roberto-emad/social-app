import React, { createContext, useContext, useEffect, useState } from 'react';

const messages = {
  member: ["عضو", "Member"],
  mismatch: ["كلمتا السر غير متطابقتين.", "Passwords do not match."],
  sessionError: ["تعذّر بدء الجلسة. جرّب تسجيل الدخول.", "Could not start your session. Try signing in."],
  createAccount: ["أنشئ حسابك", "Create your account"],
  welcome: ["أهلًا بيك في Social App", "Welcome to Social App"],
  signupIntro: ["سجّل عشان تبدأ تشارك منشوراتك.", "Sign up to start sharing posts."],
  loginIntro: ["سجّل دخولك وتابع أحدث المنشورات.", "Sign in to see the latest posts."],
  name: ["الاسم", "Name"],
  username: ["اسم المستخدم", "Username"],
  email: ["البريد الإلكتروني", "Email"],
  birthday: ["تاريخ الميلاد", "Date of birth"],
  gender: ["النوع", "Gender"],
  select: ["اختار", "Select"],
  female: ["أنثى", "Female"],
  male: ["ذكر", "Male"],
  loginId: ["البريد أو اسم المستخدم", "Email or username"],
  password: ["كلمة السر", "Password"],
  confirmPassword: ["تأكيد كلمة السر", "Confirm password"],
  loading: ["جاري التحميل…", "Loading…"],
  signup: ["إنشاء حساب", "Sign up"],
  login: ["تسجيل الدخول", "Log in"],
  existingAccount: ["عندك حساب؟", "Already have an account?"],
  newAccount: ["معندكش حساب؟", "New to Social App?"],
  signInLink: ["سجّل دخولك", "Log in"],
  signUpLink: ["أنشئ حساب", "Sign up"],
  emptyEditor: ["اكتب نص أو أضف صورة.", "Enter some text or add an image."],
  postPlaceholder: ["حابب تشارك إيه النهارده؟", "What would you like to share?"],
  commentPlaceholder: ["اكتب تعليقك…", "Write a comment…"],
  image: ["صورة", "Image"],
  removeImage: ["حذف الصورة", "Remove image"],
  cancel: ["إلغاء", "Cancel"],
  saving: ["جاري الحفظ…", "Saving…"],
  save: ["حفظ", "Save"],
  publish: ["نشر", "Post"],
  send: ["إرسال", "Send"],
  like: ["إعجاب", "Like"],
  edit: ["تعديل", "Edit"],
  delete: ["حذف", "Delete"],
  confirmDelete: ["تأكيد الحذف", "Confirm deletion"],
  deletePost: ["تأكيد حذف المنشور؟", "Delete this post?"],
  deleteComment: ["تأكيد حذف التعليق؟", "Delete this comment?"],
  postImage: ["صورة المنشور", "Post image"],
  commentImage: ["صورة التعليق", "Comment image"],
  viewComments: ["عرض التعليقات", "View comments"],
  retry: ["جرّب تاني", "Try again"],
  pagination: ["التصفح", "Pagination"],
  previous: ["السابق", "Previous"],
  page: ["صفحة", "Page"],
  next: ["التالي", "Next"],
  noPosts: ["مفيش منشورات لسه.", "No posts yet."],
  latestPosts: ["أحدث المنشورات", "Latest posts"],
  newPost: ["منشور جديد", "New post"],
  allPosts: ["كل المنشورات", "All posts"],
  home: ["الرئيسية", "Home"],
  postDetails: ["تفاصيل المنشور", "Post details"],
  comments: ["التعليقات", "Comments"],
  noComments: ["مفيش تعليقات لسه.", "No comments yet."],
  profile: ["الملف الشخصي", "Profile"],
  changePassword: ["تغيير كلمة السر", "Change password"],
  myPosts: ["منشوراتي", "My posts"],
  differentPassword: ["اختار كلمة سر مختلفة عن الحالية.", "Choose a password different from your current one."],
  currentPassword: ["كلمة السر الحالية", "Current password"],
  newPassword: ["كلمة السر الجديدة", "New password"],
  confirmNewPassword: ["تأكيد كلمة السر الجديدة", "Confirm new password"],
  passwordSaved: ["كلمة السر اتغيّرت بنجاح.", "Your password has been changed."],
  savePassword: ["حفظ كلمة السر", "Save password"],
  sessionExpired: ["الجلسة انتهت. سجّل دخولك تاني.", "Your session expired. Log in again."],
  navigation: ["القائمة الرئيسية", "Main navigation"],
  logout: ["خروج", "Log out"],
  networkError: ["تعذّر الاتصال بالخادم. جرّب مرة تانية.", "Could not connect. Try again."],
  requestError: ["تعذّر تنفيذ الطلب.", "The request could not be completed."],
  language: ["اللغة", "Language"],
  chooseImage: ["اختار صورة", "Choose image"],
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('social-app-language') === 'en' ? 'en' : 'ar');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('social-app-language', language);
  }, [language]);

  const locale = language === 'ar' ? 'ar-EG' : 'en-GB';
  const t = key => messages[key]?.[language === 'ar' ? 0 : 1] ?? key;
  return <LanguageContext.Provider value={{ language, locale, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  return <select className="language-picker" value={language} aria-label={t('language')}
    onChange={event => setLanguage(event.target.value)}>
    <option value="ar" lang="ar">العربية</option>
    <option value="en" lang="en">English</option>
  </select>;
}
