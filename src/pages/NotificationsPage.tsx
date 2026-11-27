import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, FileText, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateJourneyProgress, resolveJourneySteps } from '../utils/journeyEngine';
import { formatArabicNumber, formatRelativeSaudiTime } from '../utils/format';

export function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    savedJourneys,
    journeys,
    procedures,
  } = useApp();

  const reminders = savedJourneys
    .map((u) => {
      const j = journeys.find((item) => item.id === u.journeyId);
      if (!j) return null;
      const steps = resolveJourneySteps(j, procedures, u.answers);
      const prog = calculateJourneyProgress(
        steps.map((s) => s.procedure.id),
        u.completedProcedureIds
      );
      if (prog.remaining === 0) return null;
      return { journeyId: j.id, title: j.title, remaining: prog.remaining, pct: prog.percentage };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-screen-in">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2D1B36]">
            الإشعارات والتنبيهات
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5C7A] mt-1">
            تذكيرات رحلاتك النشطة وأحدث التحديثات الإرشادية
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] text-xs font-bold hover:bg-[#E8DAEF] cursor-pointer shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            <span>تحديد الكل كمقروء</span>
          </button>
        )}
      </header>

      {reminders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[#7D3C98]">تذكيرات رحلاتك النشطة</h2>
          <div className="space-y-2.5">
            {reminders.map((rem) => (
              <Link
                key={rem.journeyId}
                to={`/journey/${rem.journeyId}`}
                className="block rounded-2xl bg-[#F3E5F5] border border-[#7D3C98]/20 p-4 hover:bg-[#E8DAEF]/80 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#5B2C6F] text-white flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[#2D1B36]">
                      استكمل رحلة «{rem.title}»
                    </h3>
                    <p className="text-xs text-[#5B2C6F] mt-1 leading-relaxed">
                      متبقي لك {formatArabicNumber(rem.remaining)} خطوات فقط لإتمامها ({rem.pct}% مكتمل).
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-[#7A6B86]">التحديثات والتنبيهات</h2>
        <div className="space-y-3">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                if (n.relatedRoute) navigate(n.relatedRoute);
              }}
              className={`w-full text-right mauve-card-soft mauve-card-hover rounded-2xl p-4 cursor-pointer ${
                !n.isRead ? 'border-[#7D3C98]/35 bg-white' : 'bg-white/85'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    !n.isRead ? 'bg-[#F3E5F5] text-[#5B2C6F]' : 'bg-[#FAF8FC] text-[#7A6B86]'
                  }`}
                >
                  {n.type === 'procedure_update' ? (
                    <FileText className="w-4 h-4" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#F39C12]" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-[#2D1B36] flex items-center gap-2">
                      <span>{n.title}</span>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#FF6B6B]" />}
                    </h3>
                    <span className="text-xs text-[#8E7B9C] shrink-0">
                      {formatRelativeSaudiTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E5C7A] leading-relaxed">{n.body}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
