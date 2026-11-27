import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Heart, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DynamicIcon } from '../components/DynamicIcon';
import { EmptyStateCard, StatusBadge } from '../components/ui';
import { formatArabicNumber } from '../utils/format';

export function FavoritesPage() {
  const { favorites, procedures, journeys, lifeEvents, toggleFavorite } = useApp();
  const [tab, setTab] = useState<'all' | 'procedure' | 'journey'>('all');

  const filtered = favorites.filter((f) => {
    if (tab === 'all') return true;
    if (tab === 'journey') return f.type === 'journey' || f.type === 'life_event';
    return f.type === tab;
  });

  return (
    <div className="space-y-6 animate-screen-in">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2D1B36]">المفضلة</h1>
          <p className="text-xs sm:text-sm text-[#6E5C7A] mt-1">
            الإجراءات والرحلات المحفوظة للوصول السريع
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: `الكل (${formatArabicNumber(favorites.length)})` },
            {
              key: 'procedure',
              label: `إجراءات (${formatArabicNumber(
                favorites.filter((f) => f.type === 'procedure').length
              )})`,
            },
            {
              key: 'journey',
              label: `رحلات (${formatArabicNumber(
                favorites.filter((f) => f.type !== 'procedure').length
              )})`,
            },
          ].map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={() => setTab(pill.key as typeof tab)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                tab === pill.key
                  ? 'bg-[#5B2C6F] text-white'
                  : 'bg-[#F3E5F5]/80 text-[#5B2C6F] hover:bg-[#E8DAEF]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={<Heart className="w-7 h-7" />}
          title="المفضلة فارغة حاليًا"
          description="اضغط على أيقونة القلب داخل أي رحلة أو إجراء لحفظه والرجوع له بسهولة."
          action={
            <Link
              to="/explore"
              className="px-5 py-2.5 rounded-xl bg-[#5B2C6F] text-white text-sm font-bold"
            >
              استكشف الآن
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((fav) => {
            if (fav.type === 'procedure') {
              const p = procedures.find((item) => item.id === fav.targetId);
              if (!p) return null;
              return (
                <div
                  key={fav.id}
                  className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <Link to={`/procedure/${p.id}`} className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#7D3C98]">إجراء</span>
                      <StatusBadge type={p.requirementType} />
                    </div>
                    <h2 className="font-display font-bold text-base text-[#2D1B36] truncate">
                      {p.title}
                    </h2>
                    <p className="text-xs text-[#7A6B86] truncate">{p.responsibleAuthority}</p>
                  </Link>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite('procedure', p.id)}
                      aria-label="حذف من المفضلة"
                      className="p-2 rounded-xl text-[#C0392B] hover:bg-[#FDEDEC] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <Link to={`/procedure/${p.id}`} className="p-2 text-[#7D3C98]">
                      <ChevronLeft className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            }

            const journey =
              fav.type === 'journey'
                ? journeys.find((j) => j.id === fav.targetId)
                : journeys.find(
                    (j) =>
                      j.id === lifeEvents.find((e) => e.id === fav.targetId)?.journeyId
                  );
            if (!journey) return null;

            return (
              <div
                key={fav.id}
                className="mauve-card-soft mauve-card-hover rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <Link
                  to={`/journey/${journey.id}`}
                  className="flex items-center gap-3.5 flex-1 min-w-0"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#F3E5F5] text-[#5B2C6F] flex items-center justify-center shrink-0">
                    <DynamicIcon name={journey.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#7D3C98]">رحلة محفوظة</span>
                    <h2 className="font-display font-bold text-base text-[#2D1B36] truncate">
                      {journey.title}
                    </h2>
                    <p className="text-xs text-[#7A6B86] truncate">{journey.subtitle}</p>
                  </div>
                </Link>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(fav.type, fav.targetId)}
                    aria-label="حذف من المفضلة"
                    className="p-2 rounded-xl text-[#C0392B] hover:bg-[#FDEDEC] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link to={`/journey/${journey.id}`} className="p-2 text-[#7D3C98]">
                    <ChevronLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
