import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { AttendancePage } from './pages/Attendance'
import { JournalPage } from './pages/Journal'
import { NoticesPage } from './pages/Notices'
import { ProfilePage } from './pages/Profile'
import { TodayPage } from './pages/Today'
import { AppStoreProvider } from './store/AppStore'
import { ReadProvider } from './store/ReadContext'
import { ThemeProvider } from './store/ThemeContext'
import { ToastProvider } from './store/ToastContext'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppStoreProvider>
          <ReadProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Routes>
                <Route element={<AppShell />}>
                  <Route index element={<TodayPage />} />
                  <Route path="journal" element={<JournalPage />} />
                  <Route path="attendance" element={<AttendancePage />} />
                  <Route path="notices" element={<NoticesPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </ReadProvider>
        </AppStoreProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
