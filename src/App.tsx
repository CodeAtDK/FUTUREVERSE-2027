import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/context/AuthContext';
import { CyberBackdrop } from '@/components/brand/CyberBackdrop';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { LandingPage } from '@/pages/LandingPage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/AuthPages';
import { DashboardPage } from '@/pages/DashboardPage';
import { PlayArenaPage } from '@/pages/PlayArenaPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { CertificatePage, VerifyCertificatePage } from '@/pages/CertificatePage';
import { AdminLoginPage } from '@/pages/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <CyberBackdrop />
          <div className="flex min-h-[100dvh] flex-col">
            <SiteHeader />
            <main className="flex-1 pb-24 md:pb-0">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/play" element={<PlayArenaPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/certificate" element={<CertificatePage />} />
                <Route path="/verify/:code" element={<VerifyCertificatePage />} />
                <Route path="/leaderboard" element={<Navigate to="/leaderboard/individual" replace />} />
                <Route path="/leaderboard/individual" element={<LeaderboardPage />} />
                <Route path="/leaderboard/colleges" element={<LeaderboardPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <SiteFooter />
            <MobileBottomNav />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
