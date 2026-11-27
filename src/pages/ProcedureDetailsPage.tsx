import { useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Coins,
  ExternalLink,
  FileCheck2,
  Heart,
  Info,
  Landmark,
  ListOrdered,
  SearchX,
  Share2,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyStateCard, LegalDisclaimerCard, StatusBadge } from '../components/ui';
import { resolveJourneySteps } from '../utils/journeyEngine';
import { formatArabicNumber, formatSaudiDate } from '../utils/format';

export function ProcedureDetailsPage() {
  const { procedureId } = useParams();
  const [searchParams] = useSearchParams();
  const journeyId = searchParams.get('journeyId') ?? undefined;
  const rawStepIndex = searchParams.get('stepIndex');
  const navigate = useNavigate();

  const {
    journeys,
    procedures,
    officialSources,
    getSavedJourney,
    toggleStepCompleted,
    toggleStepStandalone,
    isStepCompleted,
    checkedDocs,
    toggleDocChecked,
    isFavorite,
    toggleFavorite,
    showToast,
  } = useApp();

  const journey = journeyId ? journeys.find((j) => j.id === journeyId) : undefined;
  const savedJourney = journeyId ? getSavedJourney(journeyId) : undefined;

  const journeySteps = useMemo(() => {
    if (!journey) return [];
    return resolveJourneySteps(journey, procedures, savedJourney?.answers ?? {});
  }, [journey, procedures, savedJourney?.answers]);

  // Properly resolve current step index without Number(null) === 0 bug
  const stepIdx = useMemo(() => {
    if (journeySteps.length === 0) return -1;
    const byId = journeySteps.findIndex((s) => s.procedure.id === procedureId);
    if (byId >= 0) return byId;
    if (rawStepIndex !== null) {
      const parsed = Number(rawStepIndex);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < journeySteps.length) {
        return parsed;
      }
    }
    return 0;
  }, [journeySteps, procedureId, rawStepIndex]);

  const procedure =
    stepIdx >= 0 && journeySteps[stepIdx]
      ? journeySteps[stepIdx].procedure
      : procedures.find((p) => p.id === procedureId);

  if (!procedure) {
    return (
      <EmptyStateCard
        icon={<SearchX className="w-7 h-7" />}
        title="الإجراء غير موجود"
        description="يمكنك العودة للبحث واختيار الإجراء المطلوب."
        action={
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
          >
            العودة للبحث
          </button>
        }
      />
    );
  }

  const officialSource = officialSources.find((s) => s.id === procedure.officialSourceId);
  const officialUrl = procedure.officialServiceUrl || officialSource?.officialUrl;
  const completed = isStepCompleted(journeyId, procedure.id);
  const fav = isFavorite('procedure', procedure.id);

  const hasPrev = journeySteps.length > 1 && stepIdx > 0;
  const hasNext = journeySteps.length > 1 && stepIdx < journeySteps.length - 1;

  const goToStep = (nextIndex: number) => {
    const target = journeySteps[nextIndex];
    if (!target || !journey) return;
    navigate(`/procedure/${target.procedure.id}?journeyId=${journey.id}&stepIndex=${nextIndex}`, {
      replace: true,
    });
  };

  const handleToggleDone = () => {
    if (journeyId) toggleStepCompleted(journeyId, procedure.id);
    else toggleStepStandalone(procedure.id);
  };

  const handleShare = async () => {
    const shareText = `دليل «${procedure.title}» من منصة بَيّنة\n${procedure.summary}\nالجهة: ${procedure.responsibleAuthority}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `بَيّنة | ${procedure.title}`,
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
        showToast('تم نسخ تفاصيل الإجراء للمشاركة 💜');
      }
    } catch {
      // Ignored if cancelled
    }
  };

  return (
    <div className="space-y-6 animate-screen-in">
      {/* Top Breadcrumb + Journey Step Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-xs font-semibold text-[#7A6B86] flex-wrap">
          <Link to="/" className="hover:text-[#5B2C6F]">
            الرئيسية
          </Link>
          {journey ? (
            <>
              <ChevronLeft className="w-3.5 h-3.5" />
              <Link to={`/journey/${journey.id}`} className="hover:text-[#5B2C6F]">
                {journey.title}
              </Link>
            </>
          ) : (
            <>
              <ChevronLeft className="w-3.5 h-3.5" />
              <Link to="/explore" className="hover:text-[#5B2C6F]">
                استكشف
              </Link>
            </>
          )}
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="text-[#5B2C6F]">{procedure.title}</span>
        </nav>

        {journeySteps.length > 0 && stepIdx >= 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => goToStep(stepIdx - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#E8DAEF] text-xs font-bold text-[#5B2C6F] hover:bg-[#F3E5F5] disabled:opacity-35 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>السابقة</span>
            </button>

            <span className="px-3.5 py-1.5 rounded-full bg-[#F3E5F5] text-[#5B2C6F] text-xs font-extrabold">
              الخطوة {formatArabicNumber(stepIdx + 1)} من {formatArabicNumber(journeySteps.length)}
            </span>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => goToStep(stepIdx + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#E8DAEF] text-xs font-bold text-[#5B2C6F] hover:bg-[#F3E5F5] disabled:opacity-35 cursor-pointer"
            >
              <span>التالية</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main 2-Column Web Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Detailed Content */}
        <div className="lg:col-span-8 space-y-5">
          {/* Title & Plain Explanation */}
          <section className="mauve-card rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge type={procedure.requirementType} />
              <span className="text-xs font-semibold text-[#7D3C98] bg-[#FAF8FC] px-3 py-0.5 rounded-full border border-[#E8DAEF]">
                {officialSource?.shortName ?? procedure.sourceName}
              </span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2D1B36] leading-snug">
              {procedure.title}
            </h1>
            <p className="text-sm text-[#4A3856] leading-7">{procedure.explanation}</p>
          </section>

          {/* Interactive Documents Preparation Checklist & Requirements */}
          <section className="mauve-card-soft rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#5B2C6F]">
                <FileCheck2 className="w-5 h-5 text-[#7D3C98]" />
                <h2>المستندات المطلوبة</h2>
              </div>
              <span className="text-xs text-[#7A6B86]">اضغط لتحديد ما جهّزته</span>
            </div>

            <ul className="space-y-2.5">
              {procedure.documents.map((doc) => {
                const isPrepared = Boolean(checkedDocs[doc.id]);
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => toggleDocChecked(doc.id)}
                      className={`w-full text-right rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer border ${
                        isPrepared
                          ? 'bg-[#F3E5F5]/60 border-[#7D3C98]/25'
                          : 'bg-[#FAF8FC] border-transparent hover:border-[#E8DAEF]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            isPrepared
                              ? 'bg-[#5B2C6F] border-[#5B2C6F] text-white'
                              : 'border-[#C5B3D1] bg-white'
                          }`}
                        >
                          {isPrepared && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                        <span
                          className={`text-xs sm:text-sm leading-relaxed ${
                            isPrepared ? 'line-through text-[#8E7B9C]' : 'text-[#2D1B36]'
                          }`}
                        >
                          {doc.title}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          doc.isRequired
                            ? 'bg-[#F3E5F5] text-[#5B2C6F]'
                            : 'bg-white text-[#7A6B86] border border-[#E8DAEF]'
                        }`}
                      >
                        {doc.isRequired ? 'أساسي' : 'عند الحاجة'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="h-px bg-[#F3E5F5]" />

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-[#5B2C6F]">المتطلبات والشروط الأساسية</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#4A3856]">
                {procedure.requirements.map((r) => (
                  <li key={r.id} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#7D3C98] mt-2 shrink-0" />
                    <span className="leading-relaxed">{r.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Practical Numbered Execution Steps */}
          <section className="mauve-card-soft rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#5B2C6F]">
              <ListOrdered className="w-5 h-5 text-[#7D3C98]" />
              <h2>خطوات التنفيذ العملية</h2>
            </div>
            <ol className="space-y-3">
              {procedure.executionSteps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {formatArabicNumber(idx + 1)}
                  </span>
                  <p className="text-xs sm:text-sm text-[#2D1B36] leading-7 m-0">{st}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Common Mistakes & Important Alerts */}
          <section className="mauve-card-soft rounded-3xl p-6 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#B9770E]">
                <AlertTriangle className="w-5 h-5 text-[#F39C12]" />
                <h2>أخطاء شائعة تجنبها</h2>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#4A3856]">
                {procedure.commonMistakes.map((m, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#F39C12] mt-2 shrink-0" />
                    <span className="leading-relaxed">{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#F3E5F5]/65 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#5B2C6F]">
                <ShieldAlert className="w-5 h-5 text-[#7D3C98]" />
                <h2>تنبيهات مهمة</h2>
              </div>
              {procedure.importantAlerts.map((al, idx) => (
                <p key={idx} className="text-xs sm:text-sm text-[#4A3856] leading-relaxed m-0">
                  • {al}
                </p>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Sidebar: Key Facts + Official Portal CTA */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          {/* Primary Actions Card */}
          <section className="mauve-card rounded-3xl p-5 space-y-3">
            {officialUrl && (
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-l from-[#5B2C6F] to-[#7D3C98] text-white font-bold text-sm shadow-[0_10px_22px_rgba(91,44,111,0.22)] hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                <span>الانتقال إلى المنصة الرسمية</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              type="button"
              onClick={handleToggleDone}
              className={`w-full py-3 px-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                completed
                  ? 'bg-[#F3E5F5] text-[#5B2C6F] border border-[#7D3C98]/25'
                  : 'bg-[#FAF8FC] text-[#2D1B36] border border-[#5B2C6F]/15 hover:bg-[#F3E5F5]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-[#7D3C98]" />
              <span>{completed ? 'تم الإنجاز ✓' : 'تحديد كمكتمل ✓'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleFavorite('procedure', procedure.id)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  fav
                    ? 'bg-[#F3E5F5] border-[#7D3C98]/25 text-[#5B2C6F]'
                    : 'bg-[#FAF8FC] border-[#5B2C6F]/15 text-[#5B2C6F] hover:bg-[#F3E5F5]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${fav ? 'text-[#FF6B6B]' : ''}`}
                  fill={fav ? 'currentColor' : 'none'}
                />
                <span>{fav ? 'في المفضلة' : 'المفضلة'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="py-2.5 px-3 rounded-xl bg-[#FAF8FC] text-[#5B2C6F] border border-[#5B2C6F]/15 hover:bg-[#F3E5F5] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>مشاركة</span>
              </button>
            </div>
          </section>

          {/* Authority, Fees & Duration */}
          <section className="mauve-card-soft rounded-3xl p-5 space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                <Landmark className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#7D3C98] block">
                  الجهة المسؤولة والمنصة
                </span>
                <p className="text-sm font-bold text-[#2D1B36] mt-0.5">
                  {procedure.responsibleAuthority}
                </p>
              </div>
            </div>

            <div className="h-px bg-[#F3E5F5]" />

            <div className="rounded-2xl bg-[#FAF8FC] p-3.5 flex items-start gap-2.5">
              <Coins className="w-4 h-4 text-[#F39C12] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-[#5B2C6F] block">الرسوم الحكومية</span>
                <p className="text-xs text-[#4A3856] leading-relaxed mt-0.5">
                  {procedure.feesText}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF8FC] p-3.5 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#7D3C98] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-[#5B2C6F] block">المدة المتوقعة</span>
                <p className="text-xs text-[#4A3856] leading-relaxed mt-0.5">
                  {procedure.estimatedDuration}
                </p>
              </div>
            </div>
          </section>

          {/* Importance & Target Audience */}
          <section className="mauve-card-soft rounded-3xl p-5 space-y-3.5">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B2C6F]">
                <Info className="w-4 h-4 text-[#7D3C98]" />
                <h3>أهمية الإجراء</h3>
              </div>
              <p className="text-xs text-[#6E5C7A] leading-6">{procedure.importance}</p>
            </div>
            <div className="h-px bg-[#F3E5F5]" />
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B2C6F]">
                <Users className="w-4 h-4 text-[#7D3C98]" />
                <h3>الفئة المستفيدة</h3>
              </div>
              <p className="text-xs text-[#6E5C7A] leading-6">{procedure.targetAudience}</p>
            </div>
          </section>

          {/* Source & Last Reviewed */}
          <div className="rounded-2xl bg-white border border-[#5B2C6F]/10 px-4 py-3 flex items-center justify-between gap-2 text-xs text-[#7A6B86]">
            <span>المصدر: {procedure.sourceName}</span>
            <span>آخر مراجعة: {formatSaudiDate(procedure.lastReviewedAt)}</span>
          </div>

          <LegalDisclaimerCard />
        </aside>
      </div>
    </div>
  );
}
