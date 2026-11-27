import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Edit3,
  Flag,
  HelpCircle,
  Lock,
  MapPin,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LegalDisclaimerCard } from '../components/ui';
import { FAQ_ITEMS } from '../data/appContent';
import { formatArabicNumber } from '../utils/format';

export function ProfilePage() {
  const {
    userProfile,
    updateProfile,
    savedJourneys,
    favorites,
    reports,
    notificationSettings,
    updateNotificationSettings,
    submitReport,
    clearAllData,
  } = useApp();

  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0].id);
  const [modal, setModal] = useState<'edit' | 'report' | 'privacy' | 'clear' | null>(null);
  const [nameInput, setNameInput] = useState(userProfile.name);
  const [cityInput, setCityInput] = useState(userProfile.city ?? '');
  const [reportText, setReportText] = useState('');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: nameInput, city: cityInput });
    setModal(null);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim()) return;
    submitReport({ reason: 'ملاحظة أو بلاغ من حسابي', details: reportText.trim() });
    setReportText('');
    setModal(null);
  };

  return (
    <div className="space-y-6 animate-screen-in">
      <header>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2D1B36]">
          حسابي والإعدادات
        </h1>
        <p className="text-xs sm:text-sm text-[#6E5C7A] mt-1">
          جميع بياناتك وتقدمك محفوظة محليًا على جهازك بخصوصية تامة دون الحاجة لكلمات مرور
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Right Profile & Controls Column */}
        <div className="lg:col-span-5 space-y-5">
          {/* User Profile Card */}
          <section className="rounded-3xl bg-gradient-to-br from-[#5B2C6F] to-[#7D3C98] text-white p-6 shadow-[0_14px_30px_rgba(91,44,111,0.22)] space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center font-display font-extrabold text-2xl shrink-0">
                  {userProfile.name ? userProfile.name.slice(0, 1) : <User className="w-6 h-6" />}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-extrabold text-lg truncate">
                    {userProfile.name || 'زائر بَيّنة'}
                  </h2>
                  <p className="text-xs text-[#F3E5F5] flex items-center gap-1 mt-0.5 truncate">
                    {userProfile.city ? (
                      <>
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{userProfile.city}</span>
                      </>
                    ) : (
                      <span>حفظ محلي على المتصفح — بدون حساب سحابي</span>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNameInput(userProfile.name);
                  setCityInput(userProfile.city ?? '');
                  setModal('edit');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>تعديل</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white/12 px-3 py-2.5 text-center">
                <span className="font-display font-extrabold text-xl block">
                  {formatArabicNumber(savedJourneys.length)}
                </span>
                <span className="text-[11px] text-[#F3E5F5]">رحلات محفوظة</span>
              </div>
              <div className="rounded-2xl bg-white/12 px-3 py-2.5 text-center">
                <span className="font-display font-extrabold text-xl block">
                  {formatArabicNumber(favorites.length)}
                </span>
                <span className="text-[11px] text-[#F3E5F5]">في المفضلة</span>
              </div>
              <div className="rounded-2xl bg-white/12 px-3 py-2.5 text-center">
                <span className="font-display font-extrabold text-xl block">
                  {formatArabicNumber(reports.length)}
                </span>
                <span className="text-[11px] text-[#F3E5F5]">ملاحظاتك</span>
              </div>
            </div>
          </section>

          {/* Notification Toggles */}
          <section className="mauve-card-soft rounded-3xl p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#5B2C6F]">
              <Bell className="w-4 h-4 text-[#7D3C98]" />
              <h2>تفضيلات التذكيرات</h2>
            </div>

            {[
              { key: 'taskReminders' as const, label: 'تذكيرات المهام والرحلات' },
              { key: 'deadlineAlerts' as const, label: 'تنبيهات المواعيد النهائية' },
              { key: 'savedProcedureUpdates' as const, label: 'تحديثات الإجراءات المحفوظة' },
            ].map((item) => {
              const on = notificationSettings[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-2 py-1">
                  <span className="text-xs sm:text-sm font-medium text-[#2D1B36]">
                    {item.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => updateNotificationSettings({ [item.key]: !on })}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                      on ? 'bg-[#5B2C6F] justify-end' : 'bg-[#E8DAEF] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </button>
                </div>
              );
            })}
          </section>

          {/* Report, Privacy Policy & Data Reset */}
          <section className="mauve-card-soft rounded-3xl divide-y divide-[#F3E5F5] overflow-hidden">
            <button
              type="button"
              onClick={() => setModal('report')}
              className="w-full p-4 flex items-center gap-3 text-right hover:bg-[#FAF8FC] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                <Flag className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-[#2D1B36] block">
                  الإبلاغ عن معلومة أو اقتراح تحسين
                </span>
                <span className="text-xs text-[#7A6B86]">
                  ساعدنا في إبقاء الأدلة دقيقة ومحدثة
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setModal('privacy')}
              className="w-full p-4 flex items-center gap-3 text-right hover:bg-[#FAF8FC] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-[#2D1B36] block">سياسة الخصوصية</span>
                <span className="text-xs text-[#7A6B86]">
                  لا نجمع أرقام الهوية أو بيانات حساسة
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setModal('clear')}
              className="w-full p-4 flex items-center gap-3 text-right hover:bg-[#FDEDEC]/50 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FDEDEC] text-[#C0392B] flex items-center justify-center shrink-0">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-[#C0392B] block">
                  مسح البيانات المحلية المحفوظة
                </span>
                <span className="text-xs text-[#7A6B86]">إعادة ضبط التقدم والمفضلة</span>
              </div>
            </button>
          </section>
        </div>

        {/* FAQ & Disclaimer Column */}
        <div className="lg:col-span-7 space-y-5">
          <section className="mauve-card-soft rounded-3xl p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2 text-base font-bold text-[#5B2C6F]">
              <HelpCircle className="w-5 h-5 text-[#7D3C98]" />
              <h2>الأسئلة الشائعة</h2>
            </div>

            <div className="space-y-2.5">
              {FAQ_ITEMS.map((item) => {
                const open = openFaq === item.id;
                return (
                  <div key={item.id} className="rounded-2xl bg-[#FAF8FC] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : item.id)}
                      className="w-full p-4 flex items-center justify-between gap-2 text-right cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[#2D1B36]">{item.q}</span>
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-[#7D3C98] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#7D3C98] shrink-0" />
                      )}
                    </button>
                    {open && (
                      <p className="px-4 pb-4 text-xs sm:text-sm text-[#6E5C7A] leading-7 m-0">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <LegalDisclaimerCard />
        </div>
      </div>

      {/* Fixed Modals */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-[#2D1B36]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 animate-screen-in">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#2D1B36]">
                {modal === 'edit' && 'تعديل بيانات الملف المحلي'}
                {modal === 'report' && 'الإبلاغ عن معلومة'}
                {modal === 'privacy' && 'سياسة الخصوصية'}
                {modal === 'clear' && 'مسح البيانات المحلية؟'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-full text-[#7A6B86] hover:bg-[#F3E5F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modal === 'edit' && (
              <form onSubmit={handleProfileSave} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#2D1B36] block">الاسم (اختياري)</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="مثال: سارة"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8FC] border border-[#5B2C6F]/15 text-sm focus:outline-none focus:border-[#7D3C98]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#2D1B36] block">المدينة (اختياري)</label>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="مثال: الرياض"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8FC] border border-[#5B2C6F]/15 text-sm focus:outline-none focus:border-[#7D3C98]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
                >
                  حفظ التغييرات
                </button>
              </form>
            )}

            {modal === 'report' && (
              <form onSubmit={handleReportSubmit} className="space-y-3.5">
                <textarea
                  rows={4}
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="اكتب ملاحظتك أو الإجراء المطلوب تحديثه..."
                  className="w-full p-3.5 rounded-2xl bg-[#FAF8FC] border border-[#5B2C6F]/15 text-sm focus:outline-none focus:border-[#7D3C98]"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
                >
                  حفظ الملاحظة
                </button>
              </form>
            )}

            {modal === 'privacy' && (
              <p className="text-sm text-[#6E5C7A] leading-7 m-0">
                تلتزم بَيّنة بمبدأ الخصوصية أولاً وفق مبادئ نظام حماية البيانات الشخصية في المملكة:
                لا نطلب أرقام الهوية الوطنية أو كلمات مرور المنصات الحكومية، وتُحفظ رحلاتك ومفضلتك
                محليًا على جهازك فقط.
              </p>
            )}

            {modal === 'clear' && (
              <div className="space-y-4">
                <p className="text-sm text-[#6E5C7A] leading-7 m-0">
                  سيتم مسح جميع الرحلات المحفوظة ونسب الإنجاز والمفضلة والمستندات المحددة من جهازك.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      clearAllData();
                      setModal(null);
                    }}
                    className="py-2.5 rounded-xl bg-[#C0392B] text-white text-sm font-bold cursor-pointer"
                  >
                    نعم، امسح الكل
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="py-2.5 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] text-sm font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
