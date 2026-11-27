import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Clock,
  Heart,
  ListChecks,
  Search,
  SearchX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DynamicIcon } from '../components/DynamicIcon';
import { EmptyStateCard } from '../components/ui';
import { normalizeArabic } from '../utils/arabicSearch';
import { formatArabicNumber } from '../utils/format';
import { JOURNEY_DURATION_MAP } from '../data/journeys';

export function CategoryDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { categories, lifeEvents, journeys } = useApp();
  const [filter, setFilter] = useState('');

  const category = categories.find((c) => c.slug === slug || c.id === slug);

  const items = useMemo(() => {
    if (!category) return [];
    const list = lifeEvents.filter((e) => e.categoryId === category.id);
    const norm = normalizeArabic(filter);
    if (!norm) return list;
    return list.filter((e) =>
      normalizeArabic(`${e.title} ${e.subtitle} ${e.searchKeywords.join(' ')}`).includes(norm)
    );
  }, [category, lifeEvents, filter]);

  if (!category) {
    return (
      <EmptyStateCard
        icon={<SearchX className="w-7 h-7" />}
        title="القسم غير موجود"
        description="يمكنك العودة للرئيسية واختيار القسم المطلوب."
        action={
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
          >
            العودة للرئيسية
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6 animate-screen-in">
      {/* Breadcrumb */}
      <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-xs font-semibold text-[#7A6B86]">
        <Link to="/" className="hover:text-[#5B2C6F]">
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link to="/explore" className="hover:text-[#5B2C6F]">
          الأقسام
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-[#5B2C6F]">{category.title}</span>
      </nav>

      {/* Category Hero Banner */}
      <section
        className={`rounded-3xl p-6 sm:p-8 space-y-4 ${
          category.isSensitive
            ? 'bg-white border border-[#5B2C6F]/15 shadow-sm'
            : 'bg-gradient-to-br from-[#5B2C6F] to-[#7D3C98] text-white shadow-[0_14px_32px_rgba(91,44,111,0.2)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                category.isSensitive
                  ? 'bg-[#F3E5F5] text-[#5B2C6F]'
                  : 'bg-white/15 text-white border border-white/20'
              }`}
            >
              <DynamicIcon name={category.iconName} className="w-7 h-7" />
            </div>
            <div>
              <h1
                className={`font-display font-extrabold text-2xl sm:text-3xl ${
                  category.isSensitive ? 'text-[#2D1B36]' : 'text-white'
                }`}
              >
                {category.title}
              </h1>
              <p
                className={`text-sm leading-relaxed mt-1 max-w-2xl ${
                  category.isSensitive ? 'text-[#6E5C7A]' : 'text-[#F3E5F5]'
                }`}
              >
                {category.shortDescription}
              </p>
            </div>
          </div>

          <span
            className={`self-start sm:self-center text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 ${
              category.isSensitive
                ? 'bg-[#F3E5F5] text-[#5B2C6F]'
                : 'bg-white/15 text-white border border-white/20'
            }`}
          >
            {formatArabicNumber(items.length)} رحلات إرشادية
          </span>
        </div>

        {category.isSensitive && category.sensitiveNotice && (
          <div className="rounded-2xl bg-[#FAF8FC] border border-[#E8DAEF] p-4 text-xs sm:text-sm text-[#4A3856] leading-7 flex items-start gap-2.5">
            <Heart className="w-4 h-4 text-[#7D3C98] shrink-0 mt-1.5" />
            <p className="m-0">{category.sensitiveNotice}</p>
          </div>
        )}
      </section>

      {/* Search inside category */}
      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-[#7D3C98] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={`ابحث داخل ${category.title}...`}
          aria-label={`ابحث داخل ${category.title}`}
          className="w-full pr-11 pl-4 py-3 rounded-2xl bg-white border border-[#5B2C6F]/15 text-sm focus:outline-none focus:border-[#7D3C98]"
        />
      </div>

      {/* Life Event Cards Grid */}
      {items.length === 0 ? (
        <EmptyStateCard
          icon={<SearchX className="w-6 h-6" />}
          title="لا توجد نتائج في هذا القسم"
          description="جرّب كلمة بحث مختلفة أو امسح حقل البحث."
          action={
            <button
              type="button"
              onClick={() => setFilter('')}
              className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
            >
              عرض الكل
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((ev) => {
            const j = journeys.find((item) => item.id === ev.journeyId);
            const stepCount = j?.steps.length ?? 2;
            const estDuration = JOURNEY_DURATION_MAP[ev.journeyId] ?? '١ - ٥ أيام عمل';

            return (
              <Link
                key={ev.id}
                to={`/journey/${ev.journeyId}`}
                className="block mauve-card-soft mauve-card-hover rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0 mt-0.5">
                      <DynamicIcon name={ev.iconName} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <h2 className="font-display font-bold text-base text-[#2D1B36] leading-snug">
                        {ev.title}
                      </h2>
                      <p className="text-xs text-[#6E5C7A] line-clamp-2 leading-relaxed">
                        {ev.subtitle}
                      </p>
                      <div className="flex items-center gap-3 pt-1 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B2C6F] bg-[#F3E5F5]/80 px-2.5 py-0.5 rounded-full">
                          <ListChecks className="w-3.5 h-3.5" />
                          {formatArabicNumber(stepCount)} خطوات
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[#7A6B86]">
                          <Clock className="w-3.5 h-3.5 text-[#F39C12]" />
                          {estDuration}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-[#7D3C98] shrink-0 mt-2" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
