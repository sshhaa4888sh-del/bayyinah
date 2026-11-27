import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ExternalLink,
  Flame,
  Search,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CircularProgressRing, LegalDisclaimerCard } from '../components/ui';
import { DynamicIcon } from '../components/DynamicIcon';
import { calculateJourneyProgress, resolveJourneySteps } from '../utils/journeyEngine';
import { formatArabicNumber } from '../utils/format';
import { SUGGESTED_SAUDI_QUERIES } from '../utils/arabicSearch';
import { SYSTEM_UPDATES } from '../data/appContent';

export function HomePage() {
  const navigate = useNavigate();
  const {
    userProfile,
    categories,
    lifeEvents,
    journeys,
    procedures,
    officialSources,
    savedJourneys,
  } = useApp();

  const [query, setQuery] = useState('');

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const popularEvents = useMemo(
    () => lifeEvents.filter((e) => e.isPopular).slice(0, 8),
    [lifeEvents]
  );

  const activeJourneyRecord = savedJourneys.find((j) => !j.isArchived);
  const activeJourney = activeJourneyRecord
    ? journeys.find((j) => j.id === activeJourneyRecord.journeyId)
    : undefined;

  const activeProgress = useMemo(() => {
    if (!activeJourney || !activeJourneyRecord) return null;
    const steps = resolveJourneySteps(activeJourney, procedures, activeJourneyRecord.answers);
    return calculateJourneyProgress(
      steps.map((s) => s.procedure.id),
      activeJourneyRecord.completedProcedureIds
    );
  }, [activeJourney, activeJourneyRecord, procedures]);

  const greeting = userProfile.name
    ? `أهلاً بك، ${userProfile.name}`
    : 'أهلاً بك في بَيّنة';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="space-y-8 sm:space-y-10 animate-screen-in">
      {/* Hero Section */}
      <section className="rounded-[28px] sm:rounded-[32px] bg-gradient-to-br from-[#5B2C6F] via-[#6C3483] to-[#7D3C98] text-white p-6 sm:p-10 shadow-[0_16px_40px_rgba(91,44,111,0.22)] relative overflow-hidden">
        <div className="pointer-events-none absolute -left-16 -top-16 w-64 h-64 rounded-full bg-[#F39C12]/18 blur-3xl" />
        <div className="pointer-events-none absolute -right-12 -bottom-16 w-64 h-64 rounded-full bg-[#E8DAEF]/15 blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-[#F3E5F5]">{greeting}</p>
              <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-snug">
                ما هي خطوتك القادمة؟
              </h1>
              <p className="text-sm sm:text-base text-[#F3E5F5]/90 leading-relaxed max-w-2xl">
                دليلك السعودي المبسط لكل إجراء حكومي أو قانوني في حياتك — اعرف الخطوات المرتبة،
                المستندات، الرسوم، والمنصة الرسمية في مكان واحد.
              </p>
            </div>

            <form onSubmit={handleSearch} className="relative flex items-center max-w-2xl">
              <Search className="w-5 h-5 text-[#7D3C98] absolute right-4 pointer-events-none" />
              <input
                id="home-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث باللهجة اليومية... مثل: أبغى أفتح محل، اشتريت بيت، زواج، استقالة"
                aria-label="ابحث عن إجراء"
                className="w-full pr-12 pl-24 py-3.5 sm:py-4 rounded-2xl bg-white text-[#2D1B36] placeholder:text-[#8E7B9C] text-sm focus:outline-none focus:ring-2 focus:ring-[#F39C12]/70 shadow-md"
              />
              <button
                id="home-search-submit"
                type="submit"
                className="absolute left-2 px-5 py-2 sm:py-2.5 rounded-xl bg-[#5B2C6F] text-white text-xs sm:text-sm font-bold hover:bg-[#482059] transition-colors cursor-pointer"
              >
                بحث
              </button>
            </form>

            {/* Suggested Colloquial Saudi Queries */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs text-[#F3E5F5]/80 font-medium">جرّب البحث عن:</span>
              {SUGGESTED_SAUDI_QUERIES.map((chip) => (
                <Link
                  key={chip}
                  to={`/explore?q=${encodeURIComponent(chip)}`}
                  className="px-3 py-1 rounded-full bg-white/14 hover:bg-white/24 border border-white/18 text-xs font-medium text-white transition-colors"
                >
                  {chip}
                </Link>
              ))}
            </div>
          </div>

          {/* Balanced 2x2 Stats Grid */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            {[
              { value: categories.length, label: 'أقسام رئيسية' },
              { value: lifeEvents.length, label: 'مرحلة حياتية' },
              { value: procedures.length, label: 'دليل إجرائي' },
              { value: officialSources.length, label: 'منصة رسمية' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/11 border border-white/15 px-4 py-4 backdrop-blur-sm"
              >
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#F39C12] leading-none">
                  {formatArabicNumber(stat.value)}
                </div>
                <div className="text-xs text-[#F3E5F5]/95 mt-1.5 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Active Journey Quick Resume Card */}
      {activeJourney && activeProgress && (
        <section>
          <Link
            to={`/journey/${activeJourney.id}`}
            className="block mauve-card mauve-card-hover rounded-3xl p-5 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <CircularProgressRing percentage={activeProgress.percentage} size={60} strokeWidth={5.5} />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B9770E] mb-0.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#F39C12]" />
                    رحلتك النشطة حاليًا
                  </span>
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-[#2D1B36] truncate">
                    {activeJourney.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E5C7A] mt-0.5">
                    تم إنجاز {formatArabicNumber(activeProgress.completed)} من{' '}
                    {formatArabicNumber(activeProgress.total)} خطوات — متبقي{' '}
                    {formatArabicNumber(activeProgress.remaining)}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] text-sm font-bold shrink-0">
                <span>استكمال الرحلة</span>
                <ArrowLeft className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* 7 Main Categories Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2D1B36]">
              الأقسام الرئيسية
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6B86] mt-0.5">
              اختر المجال الذي يهمك لاستعراض جميع المراحل والرحلات الإرشادية
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs sm:text-sm font-bold text-[#7D3C98] hover:text-[#5B2C6F] inline-flex items-center gap-1 shrink-0"
          >
            <span>استكشف الكل</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sortedCategories.map((cat, idx) => {
            const count = lifeEvents.filter((e) => e.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="mauve-card mauve-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 min-h-[164px]"
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      cat.isSensitive
                        ? 'bg-[#F2EEF6] text-[#5B2C6F]'
                        : idx % 2 === 0
                          ? 'bg-[#F3E5F5] text-[#5B2C6F]'
                          : 'bg-[#E8DAEF] text-[#7D3C98]'
                    }`}
                  >
                    <DynamicIcon name={cat.iconName} className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FAF8FC] text-[#7D3C98] border border-[#E8DAEF]">
                    {formatArabicNumber(count)} {count >= 11 ? 'خدمة' : 'خدمات'}
                  </span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-base text-[#2D1B36] leading-snug">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-[#6E5C7A] line-clamp-2 mt-1.5 leading-relaxed">
                    {cat.shortDescription}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Most Searched in Saudi Arabia */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-[#FF6B6B]" />
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2D1B36]">
            الأكثر بحثًا في السعودية
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularEvents.map((ev) => (
            <Link
              key={ev.id}
              to={`/journey/${ev.journeyId}`}
              className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center">
                  <DynamicIcon name={ev.iconName} className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF5E7] text-[#B9770E]">
                  شائع
                </span>
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-[#2D1B36] leading-snug">
                  {ev.title}
                </h3>
                <p className="text-xs text-[#7A6B86] line-clamp-2 mt-1 leading-relaxed">
                  {ev.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* System & Service Updates */}
      <section className="space-y-4">
        <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2D1B36]">
          تحديثات الأنظمة والخدمات الرسمية
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SYSTEM_UPDATES.map((upd) => (
            <a
              key={upd.id}
              href={upd.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mauve-card-soft mauve-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F3E5F5] text-[#5B2C6F]">
                    {upd.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7D3C98]">
                    <span>{upd.sourceLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
                <h3 className="font-display font-bold text-sm text-[#2D1B36] leading-snug">
                  {upd.title}
                </h3>
                <p className="text-xs text-[#6E5C7A] leading-relaxed">{upd.summary}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <div className="md:hidden">
        <LegalDisclaimerCard />
      </div>
    </div>
  );
}
