import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Route, Trash2, Trophy, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DynamicIcon } from '../components/DynamicIcon';
import { EmptyStateCard } from '../components/ui';
import { calculateJourneyProgress, resolveJourneySteps } from '../utils/journeyEngine';
import { formatArabicNumber, formatRelativeSaudiTime } from '../utils/format';

export function MyJourneysPage() {
  const { savedJourneys, journeys, procedures, deleteSavedJourney } = useApp();
  const [filter, setFilter] = useState<'active' | 'completed'>('active');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const enriched = savedJourneys
    .map((uj) => {
      const journey = journeys.find((j) => j.id === uj.journeyId);
      if (!journey) return null;
      const steps = resolveJourneySteps(journey, procedures, uj.answers);
      const progress = calculateJourneyProgress(
        steps.map((s) => s.procedure.id),
        uj.completedProcedureIds
      );
      return { uj, journey, progress };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const activeList = enriched.filter((x) => x.progress.percentage < 100);
  const completedList = enriched.filter((x) => x.progress.percentage === 100);
  const shown = filter === 'active' ? activeList : completedList;

  return (
    <div className="space-y-6 animate-screen-in">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2D1B36]">رحلاتي</h1>
          <p className="text-xs sm:text-sm text-[#6E5C7A] mt-1">
            تابع إنجازك واستكمل خطواتك المحفوظة في أي وقت
          </p>
        </div>

        <div className="inline-grid grid-cols-2 p-1 rounded-2xl bg-[#F3E5F5]/80 self-start">
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              filter === 'active' ? 'bg-[#5B2C6F] text-white shadow-sm' : 'text-[#5B2C6F]/80'
            }`}
          >
            قيد الإنجاز ({formatArabicNumber(activeList.length)})
          </button>
          <button
            type="button"
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              filter === 'completed' ? 'bg-[#5B2C6F] text-white shadow-sm' : 'text-[#5B2C6F]/80'
            }`}
          >
            مكتملة ({formatArabicNumber(completedList.length)})
          </button>
        </div>
      </header>

      {shown.length === 0 ? (
        <EmptyStateCard
          icon={filter === 'completed' ? <Trophy className="w-7 h-7" /> : <Route className="w-7 h-7" />}
          title={filter === 'active' ? 'لا توجد رحلات قيد الإنجاز' : 'لا توجد رحلات مكتملة بعد'}
          description={
            filter === 'active'
              ? 'ابدأ بأي خطوة من الرئيسية أو استكشف وسنحفظ تقدمك هنا تلقائيًا.'
              : 'عندما تنجز ١٠٠٪ من خطوات أي رحلة ستظهر هنا بكل فخر!'
          }
          action={
            filter === 'active' ? (
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold"
              >
                استكشف المراحل
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shown.map(({ uj, journey, progress }) => (
            <div key={uj.id} className="mauve-card rounded-3xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                    <DynamicIcon name={journey.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-base text-[#2D1B36] truncate">
                      {journey.title}
                    </h2>
                    <p className="text-xs text-[#7A6B86] inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>آخر نشاط: {formatRelativeSaudiTime(uj.lastActivityAt)}</span>
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F3E5F5] text-[#5B2C6F] text-xs font-extrabold shrink-0">
                  {progress.percentage}%
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-2.5 rounded-full bg-[#F3E5F5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#5B2C6F] to-[#7D3C98] transition-all duration-500"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#7A6B86]">
                  <span>مكتمل: {formatArabicNumber(progress.completed)}</span>
                  <span>متبقي: {formatArabicNumber(progress.remaining)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Link
                  to={`/journey/${journey.id}`}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-l from-[#5B2C6F] to-[#7D3C98] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 hover:opacity-95"
                >
                  <span>{progress.percentage === 100 ? 'مراجعة الرحلة' : 'استكمال الرحلة'}</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(journey.id)}
                  aria-label="حذف الرحلة"
                  className="p-2.5 rounded-xl bg-[#FDEDEC] text-[#C0392B] hover:bg-[#FADBD8] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-[#2D1B36]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 animate-screen-in">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#2D1B36]">حذف الرحلة؟</h3>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="p-1.5 rounded-full text-[#7A6B86] hover:bg-[#F3E5F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#6E5C7A] leading-relaxed">
              سيتم حذف سجل التقدم وإجابات التخصيص لهذه الرحلة من جهازك.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  deleteSavedJourney(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="py-2.5 rounded-xl bg-[#C0392B] text-white text-sm font-bold cursor-pointer"
              >
                نعم، احذفها
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="py-2.5 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] text-sm font-bold cursor-pointer"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
