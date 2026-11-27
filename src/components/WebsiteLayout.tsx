import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bell, Compass, Heart, Home, Route, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BayyinahBrandMark, SiteToast } from './ui';
import { formatArabicNumber } from '../utils/format';
import { LEGAL_DISCLAIMER_AR } from '../utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية', icon: Home, exact: true },
  { to: '/explore', label: 'استكشف الأدلة', shortLabel: 'استكشف', icon: Compass, exact: false },
  { to: '/journeys', label: 'رحلاتي', icon: Route, exact: false },
  { to: '/favorites', label: 'المفضلة', icon: Heart, exact: false },
  { to: '/profile', label: 'حسابي', icon: User, exact: false },
];

export function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { userProfile, unreadCount, savedJourneys, favorites, categories } = useApp();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Sticky Top Website Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#5B2C6F]/10 shadow-[0_2px_16px_rgba(91,44,111,0.04)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 focus:outline-none">
            <BayyinahBrandMark size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const badgeCount =
                item.to === '/journeys'
                  ? savedJourneys.length
                  : item.to === '/favorites'
                    ? favorites.length
                    : 0;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                      isActive
                        ? 'bg-[#F3E5F5] text-[#5B2C6F]'
                        : 'text-[#6E5C7A] hover:text-[#5B2C6F] hover:bg-[#FAF8FC]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {badgeCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#5B2C6F]/10 text-[#5B2C6F] text-[11px] font-extrabold leading-none">
                      {formatArabicNumber(badgeCount)}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Actions: Notifications + Profile pill */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/notifications"
              aria-label="الإشعارات"
              className="relative w-10 h-10 rounded-full bg-[#FAF8FC] border border-[#5B2C6F]/12 text-[#5B2C6F] flex items-center justify-center hover:bg-[#F3E5F5] transition-colors"
            >
              <Bell className="w-4 h-4" strokeWidth={2} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B6B] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {formatArabicNumber(unreadCount)}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full bg-[#FAF8FC] border border-[#5B2C6F]/12 hover:bg-[#F3E5F5] transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-[#5B2C6F] text-white flex items-center justify-center font-display font-bold text-xs">
                {userProfile.name ? userProfile.name.slice(0, 1) : <User className="w-3.5 h-3.5" />}
              </span>
              <span className="text-xs font-bold text-[#2D1B36] max-w-[110px] truncate">
                {userProfile.name || 'زائر بَيّنة'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Website Footer */}
      <footer className="hidden md:block bg-white border-t border-[#5B2C6F]/10 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <BayyinahBrandMark size="md" />
              <p className="text-xs text-[#6E5C7A] leading-6 max-w-md">{LEGAL_DISCLAIMER_AR}</p>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h3 className="font-display font-extrabold text-sm text-[#2D1B36]">الأقسام الرئيسية</h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#6E5C7A]">
                {sortedCategories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="hover:text-[#5B2C6F] transition-colors"
                    >
                      {cat.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h3 className="font-display font-extrabold text-sm text-[#2D1B36]">روابط سريعة</h3>
              <ul className="space-y-2 text-xs text-[#6E5C7A]">
                <li>
                  <Link to="/explore" className="hover:text-[#5B2C6F] transition-colors">
                    البحث ودليل المنصات الرسمية
                  </Link>
                </li>
                <li>
                  <Link to="/journeys" className="hover:text-[#5B2C6F] transition-colors">
                    رحلاتي المحفوظة
                  </Link>
                </li>
                <li>
                  <Link to="/favorites" className="hover:text-[#5B2C6F] transition-colors">
                    المفضلة
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-[#5B2C6F] transition-colors">
                    الأسئلة الشائعة والخصوصية
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-5 border-t border-[#F3E5F5] flex items-center justify-between text-xs text-[#8E7B9C]">
            <span>بَيّنة — دليلك الإرشادي للإجراءات في المملكة العربية السعودية</span>
            <span>تُحفظ تفضيلاتك وتقدمك محليًا على جهازك بخصوصية تامة</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (< md) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#5B2C6F]/10 px-2 pt-2 pb-3 shadow-[0_-6px_22px_rgba(91,44,111,0.08)] z-40"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.exact}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all ${
                    isActive
                      ? 'text-[#5B2C6F] bg-[#F3E5F5] font-bold'
                      : 'text-[#7A6B86] hover:text-[#5B2C6F]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className="w-5 h-5 mb-0.5"
                      strokeWidth={isActive ? 2.2 : 1.75}
                    />
                    <span className="text-[11px] leading-tight">
                      {tab.shortLabel ?? tab.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <SiteToast />
    </div>
  );
}
