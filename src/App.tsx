import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { WebsiteLayout } from './components/WebsiteLayout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoryDetailsPage } from './pages/CategoryDetailsPage';
import { JourneyPage } from './pages/JourneyPage';
import { ProcedureDetailsPage } from './pages/ProcedureDetailsPage';
import { MyJourneysPage } from './pages/MyJourneysPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <WebsiteLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/category/:slug" element={<CategoryDetailsPage />} />
            <Route path="/journey/:journeyId" element={<JourneyPage />} />
            <Route path="/procedure/:procedureId" element={<ProcedureDetailsPage />} />
            <Route path="/journeys" element={<MyJourneysPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </WebsiteLayout>
      </HashRouter>
    </AppProvider>
  );
}
