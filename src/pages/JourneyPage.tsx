import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  Heart,
  Landmark,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyStateCard, LegalDisclaimerCard, StatusBadge } from '../components/ui';
import { calculateJourneyProgress, resolveJourneySteps } from '../utils/journeyEngine';
import { formatArabicNumber } from '../utils/format';

export function JourneyPage() {
  const { journeyId } = useParams();
  return <JourneyPageContent key={journeyId ?? 'unknown'} journeyId={journeyId} />;
}

function JourneyPageContent({ journeyId }: { journeyId: string | undefined }) {
  const navigate = useNavigate();
  const {
    categories,
    journeys,
    procedures,
    officialSources,
    getSavedJourney,
    saveJourneyCustomization,
    saveJourneyToList,
    toggleStepCompleted,
    isFavorite,
    toggleFavorite,
    showToast,
  } = useApp();

  const journey = journeys.find((j) => j.id === journeyId);
  const category = journey ? categories.find((c) => c.id === journey.categoryId) : undefined;
  const savedRecord = journey ? getSavedJourney(journey.id) : undefined;
  const hasQuestions = Boolean(journey && journey.questions.length > 0);

  const [customizing, setCustomizing] = useState<boolean>(() =>
    Boolean(hasQuestions && !savedRecord?.hasCompletedQuestionnaire)
  );
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>(
    () => savedRecord?.answers ?? {}
  );
  const [justCheckedId, setJustCheckedId] = useState<string | null>(null);

  const activeAnswers = savedRecord?.answers ?? draftAnswers;
  const completedIds = savedRecord?.completedProcedureIds ?? [];

  const resolvedSteps = useMemo(() => {
    if (!journey) return [];
    return resolveJourneySteps(journey, procedures, activeAnswers);
  }, [journey, procedures, activeAnswers]);

  const draftPreviewCount = useMemo(() => {
    if (!journey) return 0;
    return resolveJourneySteps(journey, procedures, draftAnswers).length;
  }, [journey, procedures, draftAnswers]);

  const progress = useMemo(
    () =>
      calculateJourneyProgress(
        resolvedSteps.map((s) => s.procedure.id),
        completedIds
      ),
    [resolvedSteps, completedIds]
  );

  const customizedTags = useMemo(() => {
    if (!journey) return [];
    const tags: string[] = [];
    for (const q of journey.questions) {
      const val = activeAnswers[q.id];
      if (!val) continue;
      const opt = q.options.find((o) => o.value === val);
      if (opt) {
        const shortLabel = opt.label.split('(')[0].trim();
        tags.push(shortLabel);
      }
    }
    return tags.slice(0, 4);
  }, [journey, activeAnswers]);

  if (!journey) {
    return (
      <EmptyStateCard
        icon={<SearchX className="w-7 h-7" />}
        title="الرحلة غير موجودة"
        description="تصفح الأقسام السبعة واختر المسار الذي تحتاجه."
        action={
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
          >
            استكشف الأدلة
          </button>
        }
      />
    );
  }

  const fav = isFavorite('journey', journey.id);
  const isSaved = Boolean(savedRecord && !savedRecord.isArchived);
  const sortedQuestions = [...journey.questions].sort((a, b) => a.order - b.order);

  const handleFinishCustomization = () => {
    saveJourneyCustomization(journey.id, draftAnswers);
    setCustomizing(false);
    showToast('جهّزنا لك قائمة خطواتك المخصصة بنجاح! ✨', 'celebrate');
  };

  const handleToggleCheckbox = (procId: string) => {
    const completedNow = toggleStepCompleted(journey.id, procId);
    if (completedNow) {
      setJustCheckedId(procId);
      window.setTimeout(() => {
        setJustCheckedId((prev) => (prev === procId ? null : prev));
      }, 650);
    }
  };

  // Smart Journey Customizer Questionnaire
  if (customizing && sortedQuestions.length > 0) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-screen-in">
        <div className="flex items-center justify-between gap-3">
          <nav className="flex items-center gap-2 text-xs font-semibold text-[#7A6B86]">
            <Link to="/" className="hover:text-[#5B2C6F]">
              الرئيسية
            </Link>
            {category && (
              <>
                <ChevronLeft className="w-3.5 h-3.5" />
                <Link to={`/category/${category.slug}`} className="hover:text-[#5B2C6F]">
                  {category.title}
                </Link>
              </>
            )}
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="text-[#5B2C6F]">تخصيص الرحلة</span>
          </nav>

          <button
            type="button"
            onClick={() => {
              saveJourneyCustomization(journey.id, draftAnswers);
              setCustomizing(false);
            }}
            className="text-xs font-bold text-[#7D3C98] px-3.5 py-1.5 rounded-full hover:bg-[#F3E5F5] cursor-pointer"
          >
            تخطي الأسئلة
          </button>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#5B2C6F] to-[#7D3C98] text-white p-6 sm:p-7 space-y-2 shadow-[0_14px_30px_rgba(91,44,111,0.22)]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-[#F3E5F5]">
            <Sparkles className="w-3.5 h-3.5 text-[#F39C12]" />
            تخصيص ذكي لمسارك
          </span>
          <h1 className="font-display font-extrabold text-2xl">{journey.title}</h1>
          <p className="text-sm text-[#F3E5F5]/90 leading-relaxed">
            جاوب بضغطة زر لنحذف الخطوات التي لا تحتاجها ونرتّب لك الإجراءات المناسبة لوضعك.
          </p>
        </div>

        <div className="space-y-4">
          {sortedQuestions.map((q, idx) => (
            <div key={q.id} className="mauve-card-soft rounded-3xl p-5 sm:p-6 space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {formatArabicNumber(idx + 1)}
                </span>
                <div>
                  <h2 className="font-display font-bold text-base text-[#2D1B36] leading-snug">
                    {q.question}
                  </h2>
                  {q.helperText && (
                    <p className="text-xs text-[#7A6B86] mt-1 leading-relaxed">{q.helperText}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const selected = draftAnswers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setDraftAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                      }
                      className={`w-full text-right px-4 py-3 rounded-2xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                        selected
                          ? 'bg-[#F3E5F5] border-[#7D3C98] text-[#5B2C6F]'
                          : 'bg-[#FAF8FC] border-transparent hover:border-[#E8DAEF] text-[#2D1B36]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[#5B2C6F] border-[#5B2C6F] text-white'
                            : 'border-[#C5B3D1] bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mauve-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-[#5B2C6F] font-semibold">
            يظهر لك حاليًا{' '}
            <span className="font-display font-extrabold text-base text-[#7D3C98]">
              {formatArabicNumber(draftPreviewCount)}
            </span>{' '}
            خطوات مناسبة لحالتك
          </div>
          <button
            type="button"
            onClick={handleFinishCustomization}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-l from-[#5B2C6F] to-[#7D3C98] text-white font-bold text-sm shadow-[0_8px_20px_rgba(91,44,111,0.24)] hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>عرض قائمة خطواتي المخصصة</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Interactive Journey Checklist
  return (
    <div className="space-y-6 animate-screen-in">
      {/* Breadcrumb */}
      <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-xs font-semibold text-[#7A6B86] flex-wrap">
        <Link to="/" className="hover:text-[#5B2C6F]">
          الرئيسية
        </Link>
        {category && (
          <>
            <ChevronLeft className="w-3.5 h-3.5" />
            <Link to={`/category/${category.slug}`} className="hover:text-[#5B2C6F]">
              {category.title}
            </Link>
          </>
        )}
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-[#5B2C6F]">{journey.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sticky Summary Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <section className="rounded-[28px] bg-gradient-to-br from-[#5B2C6F] via-[#6C3483] to-[#7D3C98] text-white p-6 shadow-[0_14px_32px_rgba(91,44,111,0.24)] space-y-4 relative overflow-hidden">
            <div className="pointer-events-none absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-[#F39C12]/20 blur-2xl" />

            <div className="relative space-y-2">
              <h1 className="font-display font-extrabold text-2xl leading-snug">
                {journey.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#F3E5F5]/90 leading-relaxed">
                {journey.description || journey.subtitle}
              </p>

              {customizedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {customizedTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-medium text-[#FAF8FC]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="relative bg-white/12 rounded-2xl p-4 space-y-2.5 border border-white/12">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-[#F3E5F5]">
                  تم إنجاز {formatArabicNumber(progress.completed)} من{' '}
                  {formatArabicNumber(progress.total)} خطوات
                </span>
                <span className="font-display font-extrabold text-lg text-[#F39C12]">
                  {progress.percentage}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#F39C12] to-[#FF9F43] transition-all duration-500 ease-out"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
            </div>

            {progress.percentage === 100 && progress.total > 0 && (
              <div className="relative flex items-center gap-2 rounded-2xl bg-[#F39C12]/25 border border-[#F39C12]/40 px-4 py-3 text-xs font-bold text-white animate-celebrate">
                <Trophy className="w-4 h-4 text-[#F39C12] shrink-0" />
                <span>مبارك! أنجزت جميع خطوات هذه الرحلة بنجاح 🎉</span>
              </div>
            )}
          </section>

          {/* Action Controls */}
          <div className="mauve-card-soft rounded-3xl p-4 space-y-2.5">
            <button
              type="button"
              onClick={() => saveJourneyToList(journey.id)}
              className={`w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isSaved
                  ? 'bg-[#F3E5F5] text-[#5B2C6F] border border-[#7D3C98]/20'
                  : 'bg-[#5B2C6F] text-white hover:bg-[#4A225B]'
              }`}
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#7D3C98]" />
                  <span>الرحلة محفوظة في «رحلاتي»</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>حفظ الرحلة في رحلاتي</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              {hasQuestions && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftAnswers(activeAnswers);
                    setCustomizing(true);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#FAF8FC] border border-[#5B2C6F]/15 text-[#5B2C6F] hover:bg-[#F3E5F5] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>تعديل التخصيص</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleFavorite('journey', journey.id)}
                className={`${hasQuestions ? '' : 'col-span-2'} py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  fav
                    ? 'bg-[#F3E5F5] border-[#7D3C98]/25 text-[#5B2C6F]'
                    : 'bg-[#FAF8FC] border-[#5B2C6F]/15 text-[#6E5C7A] hover:bg-[#F3E5F5]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${fav ? 'text-[#FF6B6B]' : ''}`}
                  fill={fav ? 'currentColor' : 'none'}
                />
                <span>{fav ? 'في المفضلة' : 'حفظ بالمفضلة'}</span>
              </button>
            </div>
          </div>

          <LegalDisclaimerCard />
        </aside>

        {/* Ordered Interactive Step Cards */}
        <section className="lg:col-span-8 space-y-3.5" aria-label="خطوات الرحلة">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2D1B36]">
              قائمة الخطوات المرتّبة ({formatArabicNumber(resolvedSteps.length)})
            </h2>
            <span className="text-xs text-[#7A6B86]">اضغط الدائرة للإنجاز أو البطاقة للتفاصيل</span>
          </div>

          {resolvedSteps.map((step, idx) => {
            const done = completedIds.includes(step.procedure.id);
            const celebrating = justCheckedId === step.procedure.id;
            const source = officialSources.find((s) => s.id === step.procedure.officialSourceId);
            const platformBadge = source?.shortName ?? step.procedure.sourceName;

            return (
              <div
                key={step.procedure.id}
                className={`mauve-card-soft rounded-3xl p-4 sm:p-5 transition-all ${
                  done ? 'bg-[#FAF8FC] opacity-90' : 'bg-white hover:border-[#7D3C98]/35'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`تحديد ${step.procedure.title}`}
                    onClick={() => handleToggleCheckbox(step.procedure.id)}
                    className={`relative mt-1 w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                      done
                        ? 'bg-gradient-to-br from-[#5B2C6F] to-[#7D3C98] border-[#5B2C6F] text-white'
                        : 'border-[#7D3C98]/45 bg-white hover:border-[#5B2C6F]'
                    } ${celebrating ? 'animate-celebrate' : ''}`}
                  >
                    {done && <Check className="w-4 h-4" strokeWidth={3} />}
                    {celebrating && (
                      <span className="pointer-events-none absolute -inset-1 rounded-full border-2 border-[#F39C12] animate-sparkle-ring" />
                    )}
                  </button>

                  <Link
                    to={`/procedure/${step.procedure.id}?journeyId=${journey.id}&stepIndex=${idx}`}
                    className="flex-1 min-w-0 space-y-2"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-[#7D3C98]">
                        الخطوة {formatArabicNumber(idx + 1)}
                      </span>
                      <StatusBadge type={step.requirementType} />
                      {step.customizedReason && (
                        <span className="text-[11px] text-[#7A6B86] bg-[#FAF8FC] px-2 py-0.5 rounded-full">
                          {step.customizedReason}
                        </span>
                      )}
                    </div>

                    <h3
                      className={`font-display font-bold text-base leading-snug ${
                        done ? 'line-through text-[#8E7B9C]' : 'text-[#2D1B36]'
                      }`}
                    >
                      {step.procedure.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#6E5C7A] leading-relaxed">
                      {step.procedure.summary}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8FC] border border-[#E8DAEF] text-xs font-semibold text-[#5B2C6F]">
                        <Landmark className="w-3.5 h-3.5 text-[#7D3C98] shrink-0" />
                        <span>{platformBadge}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7D3C98] shrink-0">
                        <span>عرض تفاصيل الإجراء</span>
                        <ChevronLeft className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
