import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppNotification,
  Category,
  ContentReport,
  FavoriteItem,
  Journey,
  LifeEvent,
  NotificationSettings,
  OfficialSource,
  Procedure,
  UserJourneyRecord,
  UserProfile,
} from '../types/database';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_LIFE_EVENTS } from '../data/lifeEvents';
import { INITIAL_PROCEDURES } from '../data/procedures';
import { INITIAL_JOURNEYS } from '../data/journeys';
import { INITIAL_OFFICIAL_SOURCES } from '../data/officialSources';
import { INITIAL_NOTIFICATIONS } from '../data/appContent';

const KEYS = {
  userProfile: 'bayyinah_web_userProfile',
  savedJourneys: 'bayyinah_web_savedJourneys',
  favorites: 'bayyinah_web_favorites',
  notifications: 'bayyinah_web_notifications',
  notifSettings: 'bayyinah_web_notifSettings',
  reports: 'bayyinah_web_reports',
  checkedDocs: 'bayyinah_web_checkedDocs',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export interface ToastItem {
  id: number;
  text: string;
  tone: 'purple' | 'celebrate' | 'warning';
}

interface AppContextValue {
  userProfile: UserProfile;
  updateProfile: (patch: { name: string; city?: string }) => void;

  categories: Category[];
  lifeEvents: LifeEvent[];
  journeys: Journey[];
  procedures: Procedure[];
  officialSources: OfficialSource[];

  savedJourneys: UserJourneyRecord[];
  getSavedJourney: (journeyId: string) => UserJourneyRecord | undefined;
  saveJourneyCustomization: (journeyId: string, answers: Record<string, string>) => void;
  saveJourneyToList: (journeyId: string) => void;
  toggleStepCompleted: (journeyId: string, procedureId: string) => boolean;
  toggleStepStandalone: (procedureId: string) => boolean;
  isStepCompleted: (journeyId: string | undefined, procedureId: string) => boolean;
  deleteSavedJourney: (journeyId: string) => void;

  checkedDocs: Record<string, boolean>;
  toggleDocChecked: (docId: string) => void;

  favorites: FavoriteItem[];
  isFavorite: (type: FavoriteItem['type'], targetId: string) => boolean;
  toggleFavorite: (type: FavoriteItem['type'], targetId: string) => void;

  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  notificationSettings: NotificationSettings;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;

  reports: ContentReport[];
  submitReport: (report: Omit<ContentReport, 'id' | 'createdAt' | 'status'>) => void;
  clearAllData: () => void;

  toast: ToastItem | null;
  showToast: (text: string, tone?: ToastItem['tone']) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  id: 'local-visitor',
  name: '',
  city: '',
  createdAt: new Date().toISOString(),
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    readStorage(KEYS.userProfile, DEFAULT_PROFILE)
  );

  const [savedJourneys, setSavedJourneys] = useState<UserJourneyRecord[]>(() =>
    readStorage(KEYS.savedJourneys, [
      {
        id: 'uj-starter-shop',
        journeyId: 'j-open-shop',
        lifeEventId: 'ev-open-shop',
        categoryId: 'cat-business',
        answers: {
          'q-shop-type': 'food',
          'q-shop-cr': 'no',
          'q-shop-location': 'no',
          'q-shop-hiring': 'yes',
        },
        completedProcedureIds: ['proc-biz-activity'],
        startedAt: '2026-11-26T10:00:00.000Z',
        lastActivityAt: '2026-11-27T14:20:00.000Z',
        isArchived: false,
        hasCompletedQuestionnaire: true,
      },
    ])
  );

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() =>
    readStorage(KEYS.favorites, [
      {
        id: 'fav-1',
        type: 'procedure',
        targetId: 'proc-biz-cr',
        savedAt: '2026-11-26T11:00:00.000Z',
      },
      {
        id: 'fav-2',
        type: 'journey',
        targetId: 'j-open-online-store',
        savedAt: '2026-11-26T12:00:00.000Z',
      },
    ])
  );

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() =>
    readStorage(KEYS.checkedDocs, {})
  );

  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    readStorage(KEYS.notifications, INITIAL_NOTIFICATIONS)
  );

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() =>
    readStorage(KEYS.notifSettings, {
      taskReminders: true,
      deadlineAlerts: true,
      savedProcedureUpdates: true,
      verifiedChangesOnly: false,
    })
  );

  const [reports, setReports] = useState<ContentReport[]>(() => readStorage(KEYS.reports, []));
  const [toast, setToast] = useState<ToastItem | null>(null);

  useEffect(() => writeStorage(KEYS.userProfile, userProfile), [userProfile]);
  useEffect(() => writeStorage(KEYS.savedJourneys, savedJourneys), [savedJourneys]);
  useEffect(() => writeStorage(KEYS.favorites, favorites), [favorites]);
  useEffect(() => writeStorage(KEYS.checkedDocs, checkedDocs), [checkedDocs]);
  useEffect(() => writeStorage(KEYS.notifications, notifications), [notifications]);
  useEffect(() => writeStorage(KEYS.notifSettings, notificationSettings), [notificationSettings]);
  useEffect(() => writeStorage(KEYS.reports, reports), [reports]);

  const showToast = (text: string, tone: ToastItem['tone'] = 'purple') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  };

  const updateProfile = ({ name, city }: { name: string; city?: string }) => {
    setUserProfile((prev) => ({
      ...prev,
      name: name.trim(),
      city: city?.trim() ?? prev.city,
    }));
    showToast('تم حفظ بيانات ملفك الشخصي على هذا الجهاز ✨', 'celebrate');
  };

  const getSavedJourney = (journeyId: string) =>
    savedJourneys.find((j) => j.journeyId === journeyId);

  const saveJourneyCustomization = (journeyId: string, answers: Record<string, string>) => {
    const journey = INITIAL_JOURNEYS.find((j) => j.id === journeyId);
    if (!journey) return;
    const now = new Date().toISOString();
    setSavedJourneys((prev) => {
      const exists = prev.find((u) => u.journeyId === journeyId);
      if (exists) {
        return prev.map((u) =>
          u.journeyId === journeyId
            ? { ...u, answers, hasCompletedQuestionnaire: true, lastActivityAt: now }
            : u
        );
      }
      return [
        {
          id: `uj-${Date.now()}`,
          journeyId: journey.id,
          lifeEventId: journey.lifeEventId,
          categoryId: journey.categoryId,
          answers,
          completedProcedureIds: [],
          startedAt: now,
          lastActivityAt: now,
          isArchived: false,
          hasCompletedQuestionnaire: true,
        },
        ...prev,
      ];
    });
  };

  const saveJourneyToList = (journeyId: string) => {
    const journey = INITIAL_JOURNEYS.find((j) => j.id === journeyId);
    if (!journey) return;
    const now = new Date().toISOString();
    setSavedJourneys((prev) => {
      const exists = prev.find((u) => u.journeyId === journeyId);
      if (exists) {
        return prev.map((u) =>
          u.journeyId === journeyId ? { ...u, isArchived: false, lastActivityAt: now } : u
        );
      }
      return [
        {
          id: `uj-${Date.now()}`,
          journeyId: journey.id,
          lifeEventId: journey.lifeEventId,
          categoryId: journey.categoryId,
          answers: {},
          completedProcedureIds: [],
          startedAt: now,
          lastActivityAt: now,
          isArchived: false,
          hasCompletedQuestionnaire: journey.questions.length === 0,
        },
        ...prev,
      ];
    });
    showToast('تم حفظ الرحلة في «رحلاتي» بنجاح! 🎯', 'celebrate');
  };

  const toggleStepCompleted = (journeyId: string, procedureId: string): boolean => {
    const existing = savedJourneys.find((u) => u.journeyId === journeyId);
    const willBeCompleted = !(existing?.completedProcedureIds.includes(procedureId) ?? false);
    const now = new Date().toISOString();

    setSavedJourneys((prev) => {
      const found = prev.find((u) => u.journeyId === journeyId);
      if (!found) {
        const journey = INITIAL_JOURNEYS.find((j) => j.id === journeyId);
        if (!journey) return prev;
        return [
          {
            id: `uj-${Date.now()}`,
            journeyId,
            lifeEventId: journey.lifeEventId,
            categoryId: journey.categoryId,
            answers: {},
            completedProcedureIds: [procedureId],
            startedAt: now,
            lastActivityAt: now,
            isArchived: false,
            hasCompletedQuestionnaire: true,
          },
          ...prev,
        ];
      }
      return prev.map((u) => {
        if (u.journeyId !== journeyId) return u;
        const nextIds = willBeCompleted
          ? [...u.completedProcedureIds, procedureId]
          : u.completedProcedureIds.filter((id) => id !== procedureId);
        return { ...u, completedProcedureIds: nextIds, lastActivityAt: now };
      });
    });

    if (willBeCompleted) {
      showToast('أحسنت! خطوة رائعة أُنجزت بنجاح 🎉', 'celebrate');
    }
    return willBeCompleted;
  };

  const toggleStepStandalone = (procedureId: string): boolean => {
    const matched = savedJourneys.find((u) => {
      const j = INITIAL_JOURNEYS.find((item) => item.id === u.journeyId);
      return j?.steps.some((s) => s.procedureId === procedureId);
    });
    if (matched) return toggleStepCompleted(matched.journeyId, procedureId);
    const first = INITIAL_JOURNEYS.find((j) => j.steps.some((s) => s.procedureId === procedureId));
    if (first) return toggleStepCompleted(first.id, procedureId);
    return false;
  };

  const isStepCompleted = (journeyId: string | undefined, procedureId: string) => {
    if (journeyId) {
      return Boolean(
        savedJourneys.find((u) => u.journeyId === journeyId)?.completedProcedureIds.includes(procedureId)
      );
    }
    return savedJourneys.some((u) => u.completedProcedureIds.includes(procedureId));
  };

  const deleteSavedJourney = (journeyId: string) => {
    setSavedJourneys((prev) => prev.filter((u) => u.journeyId !== journeyId));
    showToast('تم حذف الرحلة من قائمتك.');
  };

  const toggleDocChecked = (docId: string) => {
    setCheckedDocs((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  const isFavorite = (type: FavoriteItem['type'], targetId: string) =>
    favorites.some((f) => f.type === type && f.targetId === targetId);

  const toggleFavorite = (type: FavoriteItem['type'], targetId: string) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.type === type && f.targetId === targetId);
      if (exists) {
        showToast('تمت الإزالة من المفضلة.');
        return prev.filter((f) => !(f.type === type && f.targetId === targetId));
      }
      showToast('تم الحفظ في المفضلة 💜', 'celebrate');
      return [
        { id: `fav-${Date.now()}`, type, targetId, savedAt: new Date().toISOString() },
        ...prev,
      ];
    });
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('تم تحديد جميع الإشعارات كمقروءة.');
  };

  const updateNotificationSettings = (patch: Partial<NotificationSettings>) => {
    setNotificationSettings((prev) => ({ ...prev, ...patch }));
  };

  const submitReport = (report: Omit<ContentReport, 'id' | 'createdAt' | 'status'>) => {
    setReports((prev) => [
      { ...report, id: `rep-${Date.now()}`, createdAt: new Date().toISOString(), status: 'open' },
      ...prev,
    ]);
    showToast('شكرًا لك! تم حفظ ملاحظتك للمراجعة 💜', 'celebrate');
  };

  const clearAllData = () => {
    setUserProfile(DEFAULT_PROFILE);
    setSavedJourneys([]);
    setFavorites([]);
    setCheckedDocs({});
    setReports([]);
    setNotifications(INITIAL_NOTIFICATIONS);
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    showToast('تم مسح جميع البيانات المحفوظة محليًا.');
  };

  return (
    <AppContext.Provider
      value={{
        userProfile,
        updateProfile,
        categories: INITIAL_CATEGORIES,
        lifeEvents: INITIAL_LIFE_EVENTS,
        journeys: INITIAL_JOURNEYS,
        procedures: INITIAL_PROCEDURES,
        officialSources: INITIAL_OFFICIAL_SOURCES,
        savedJourneys,
        getSavedJourney,
        saveJourneyCustomization,
        saveJourneyToList,
        toggleStepCompleted,
        toggleStepStandalone,
        isStepCompleted,
        deleteSavedJourney,
        checkedDocs,
        toggleDocChecked,
        favorites,
        isFavorite,
        toggleFavorite,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        notificationSettings,
        updateNotificationSettings,
        reports,
        submitReport,
        clearAllData,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
