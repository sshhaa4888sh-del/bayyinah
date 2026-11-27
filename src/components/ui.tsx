import React from 'react';
import { CheckCircle2, Info, Sparkles, AlertCircle } from 'lucide-react';
import type { RequirementType } from '../types/database';
import { getRequirementLabel, LEGAL_DISCLAIMER_AR } from '../utils/format';
import { useApp } from '../context/AppContext';

export function BayyinahBrandMark({
  variant = 'purple',
  size = 'md',
}: {
  variant?: 'purple' | 'light';
  size?: 'sm' | 'md' | 'lg';
}) {
  const isLight = variant === 'light';
  const box =
    size === 'lg'
      ? 'w-16 h-16 rounded-2xl'
      : size === 'sm'
        ? 'w-9 h-9 rounded-xl'
        : 'w-10 h-10 rounded-2xl';
  const text = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-2xl';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`${box} relative flex items-center justify-center shrink-0 ${
          isLight
            ? 'bg-white/15 border border-white/25 text-white shadow-lg'
            : 'bg-gradient-to-br from-[#5B2C6F] to-[#7D3C98] text-white shadow-[0_6px_18px_rgba(91,44,111,0.25)]'
        }`}
      >
        <svg viewBox="0 0 64 64" fill="none" className={size === 'lg' ? 'w-9 h-9' : 'w-5 h-5'}>
          <path
            d="M16 18C16 13.5 19.5 10 24 10H40C44.5 10 48 13.5 48 18V33C48 41.8 40.8 49 32 49C23.2 49 16 41.8 16 33V18Z"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24.5 30L29.5 35L40 24"
            stroke="#F39C12"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="56" r="2.8" fill="#E8DAEF" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${text} ${
            isLight ? 'text-white' : 'text-[#5B2C6F]'
          }`}
        >
          بَيّنة
        </span>
        {size !== 'sm' && (
          <span
            className={`text-[10.5px] font-medium mt-0.5 ${
              isLight ? 'text-[#F3E5F5]' : 'text-[#7A6B86]'
            }`}
          >
            لكل خطوة في حياتك، دليل
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Status badges:
 * إلزامي (Purple), مشروط (Amber), اختياري (Gray)
 */
export function StatusBadge({ type }: { type: RequirementType }) {
  const styles: Record<RequirementType, string> = {
    required: 'bg-[#F3E5F5] text-[#5B2C6F] border border-[#7D3C98]/20',
    conditional: 'bg-[#FEF5E7] text-[#B9770E] border border-[#F39C12]/30',
    optional: 'bg-[#F2F0F5] text-[#6E6278] border border-[#6E6278]/15',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[type]}`}>
      {getRequirementLabel(type)}
    </span>
  );
}

/**
 * Circular SVG Progress Ring
 */
export function CircularProgressRing({
  percentage,
  size = 56,
  strokeWidth = 5,
  light = false,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  light?: boolean;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={light ? 'rgba(255,255,255,0.22)' : '#E8DAEF'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={light ? '#F39C12' : '#7D3C98'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span
        className={`absolute text-xs font-display font-extrabold ${
          light ? 'text-white' : 'text-[#5B2C6F]'
        }`}
      >
        {percentage}%
      </span>
    </div>
  );
}

export function LegalDisclaimerCard() {
  return (
    <div className="rounded-2xl bg-[#F3E5F5]/55 border border-[#7D3C98]/15 p-4 text-xs leading-6 text-[#5B2C6F]/90">
      <div className="flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#7D3C98] shrink-0 mt-1" />
        <p className="m-0">{LEGAL_DISCLAIMER_AR}</p>
      </div>
    </div>
  );
}

export function EmptyStateCard({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mauve-card rounded-3xl p-8 sm:p-10 text-center flex flex-col items-center">
      <div className="w-16 h-16 rounded-2xl bg-[#F3E5F5] text-[#7D3C98] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-display font-bold text-lg text-[#2D1B36] mb-1.5">{title}</h3>
      <p className="text-sm text-[#6E5C7A] leading-relaxed mb-5 max-w-md">{description}</p>
      {action}
    </div>
  );
}

export function SiteToast() {
  const { toast } = useApp();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'celebrate'
      ? 'bg-gradient-to-l from-[#5B2C6F] to-[#7D3C98] text-white'
      : toast.tone === 'warning'
        ? 'bg-[#B9770E] text-white'
        : 'bg-[#2D1B36] text-white';

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,420px)] pointer-events-none">
      <div
        role="status"
        className={`w-full px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-screen-in ${toneClass}`}
      >
        {toast.tone === 'celebrate' ? (
          <Sparkles className="w-4 h-4 text-[#F39C12] shrink-0" />
        ) : toast.tone === 'warning' ? (
          <AlertCircle className="w-4 h-4 text-white shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#E8DAEF] shrink-0" />
        )}
        <span className="leading-snug">{toast.text}</span>
      </div>
    </div>
  );
}
