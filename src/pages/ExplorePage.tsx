import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ExternalLink, Search, SearchX, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { searchBayyinah } from '../utils/arabicSearch';
import { DynamicIcon } from '../components/DynamicIcon';
import { EmptyStateCard, StatusBadge } from '../components/ui';
import { formatArabicNumber } from '../utils/format';

const QUICK_CHIPS = [
  'أبغى أفتح محل',
  'متجر إلكتروني',
  'اشتريت بيت',
  'زواج',
  'مولود',
  'سيارة',
  'استقالة',
  'وفاة',
  'احتيال مالي',
];

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const { categories, lifeEvents, procedures, officialSources } = useApp();

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  const updateQuery = (val: string) => {
    setQuery(val);
    if (val.trim()) setSearchParams({ q: val }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const results = useMemo(
    () => searchBayyinah(query, categories, lifeEvents, procedures),
    [query, categories, lifeEvents, procedures]
  );

  const hasQuery = query.trim().length > 0;
  const total = results.categories.length + results.lifeEvents.length + results.procedures.length;

  return (
    <div className="space-y-8 animate-screen-in">
      {/* Search Header Card */}
      <section className="mauve-card rounded-3xl p-5 sm:p-7 space-y-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2D1B36]">
            استكشف وابحث في الأدلة
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5C7A] mt-1">
            ابحث باللهجة اليومية أو باسم الإجراء أو المنصة السعودية الرسمية
          </p>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 text-[#7D3C98] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="explore-search-input"
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="مثال: أبغى أفتح محل، سيارة، زواج، استقالة، حصر ورثة..."
            aria-label="بحث في بَيّنة"
            className="w-full pr-12 pl-10 py-3.5 rounded-2xl bg-[#FAF8FC] border border-[#5B2C6F]/15 text-sm text-[#2D1B36] focus:outline-none focus:border-[#7D3C98] focus:bg-white"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label="مسح البحث"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#7A6B86] hover:bg-[#F3E5F5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => updateQuery(chip)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                query.trim() === chip
                  ? 'bg-[#5B2C6F] text-white'
                  : 'bg-[#F3E5F5]/75 text-[#5B2C6F] hover:bg-[#E8DAEF]'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      {hasQuery ? (
        total === 0 ? (
          <EmptyStateCard
            icon={<SearchX className="w-7 h-7" />}
            title="ما لقينا نتيجة مطابقة"
            description="جرّب كلمة أبسط مثل: محل، بيت، زواج، سيارة، استقالة، أو تصفح الأقسام السبعة."
            action={
              <button
                type="button"
                onClick={() => updateQuery('')}
                className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold cursor-pointer"
              >
                عرض جميع الأقسام
              </button>
            }
          />
        ) : (
          <div className="space-y-7">
            <p className="text-sm font-bold text-[#7D3C98]">
              لقينا {formatArabicNumber(total)} نتيجة مطابقة لبحثك
            </p>

            {results.categories.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display font-extrabold text-lg text-[#2D1B36]">
                  الأقسام ({formatArabicNumber(results.categories.length)})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {results.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                          <DynamicIcon name={cat.iconName} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-sm text-[#2D1B36] truncate">
                            {cat.title}
                          </h3>
                          <p className="text-xs text-[#7A6B86] truncate mt-0.5">
                            {cat.shortDescription}
                          </p>
                        </div>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-[#7D3C98] shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {results.lifeEvents.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display font-extrabold text-lg text-[#2D1B36]">
                  المراحل والرحلات ({formatArabicNumber(results.lifeEvents.length)})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {results.lifeEvents.slice(0, 12).map((ev) => (
                    <Link
                      key={ev.id}
                      to={`/journey/${ev.journeyId}`}
                      className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                          <DynamicIcon name={ev.iconName} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-sm text-[#2D1B36] truncate">
                            {ev.title}
                          </h3>
                          <p className="text-xs text-[#7A6B86] truncate mt-0.5">{ev.subtitle}</p>
                        </div>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-[#7D3C98] shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {results.procedures.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display font-extrabold text-lg text-[#2D1B36]">
                  الإجراءات التفصيلية ({formatArabicNumber(results.procedures.length)})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {results.procedures.slice(0, 10).map((proc) => (
                    <Link
                      key={proc.id}
                      to={`/procedure/${proc.id}`}
                      className="block mauve-card-soft mauve-card-hover rounded-2xl p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-bold text-sm text-[#2D1B36]">
                          {proc.title}
                        </h3>
                        <StatusBadge type={proc.requirementType} />
                      </div>
                      <p className="text-xs text-[#6E5C7A] line-clamp-2 leading-relaxed">
                        {proc.summary}
                      </p>
                      <p className="text-[11px] font-semibold text-[#7D3C98]">
                        {proc.responsibleAuthority}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )
      ) : (
        <div className="space-y-10">
          {/* All 7 Categories */}
          <section className="space-y-4">
            <h2 className="font-display font-extrabold text-xl text-[#2D1B36]">
              جميع الأقسام السبعة
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[...categories]
                .sort((a, b) => a.order - b.order)
                .map((cat) => {
                  const count = lifeEvents.filter((e) => e.categoryId === cat.id).length;
                  return (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                          <DynamicIcon name={cat.iconName} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-base text-[#2D1B36]">
                            {cat.title}
                          </h3>
                          <p className="text-xs text-[#6E5C7A] line-clamp-1 mt-0.5">
                            {cat.shortDescription}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FAF8FC] text-[#7D3C98] border border-[#E8DAEF]">
                          {formatArabicNumber(count)}
                        </span>
                        <ChevronLeft className="w-4 h-4 text-[#7D3C98]" />
                      </div>
                    </Link>
                  );
                })}
            </div>
          </section>

          {/* All 17 Official Saudi Platforms */}
          <section className="space-y-4">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#2D1B36]">
                دليل المنصات السعودية الرسمية ({formatArabicNumber(officialSources.length)})
              </h2>
              <p className="text-xs sm:text-sm text-[#7A6B86] mt-0.5">
                روابط مباشرة وموثّقة لأهم البوابات الحكومية والعدلية والخدمية في المملكة
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {officialSources.map((src) => (
                <a
                  key={src.id}
                  href={src.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[#5B2C6F]">
                      {src.shortName}
                    </span>
                    <ExternalLink className="w-4 h-4 text-[#7D3C98] shrink-0" />
                  </div>
                  <p className="text-xs text-[#6E5C7A] leading-relaxed line-clamp-2">
                    {src.description}
                  </p>
                  <span className="text-[11px] font-semibold text-[#7D3C98] bg-[#FAF8FC] self-start px-2.5 py-0.5 rounded-full border border-[#E8DAEF]">
                    {src.category}
                  </span>
                </a>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
