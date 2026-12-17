import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useTheme } from './hooks/useTheme'
import { PublicLayout } from './components/layout/PublicLayout'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { AdminRoute } from './components/auth/AdminRoute'
import { LandingPage } from './pages/LandingPage'
import { PricingPage } from './pages/PricingPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { ClientDashboard } from './pages/ClientDashboard'
import { TrainerSettings } from './pages/TrainerSettings'
import { PlanViewer } from './pages/PlanViewer'
import { PortalRedirect } from './pages/PortalRedirect'
import { TrainerRoster } from './pages/TrainerRoster'
import { ClientDeepDive } from './pages/ClientDeepDive'
import { CoachMealTemplates } from './pages/CoachMealTemplates'
import { AddonsMarketplace } from './pages/AddonsMarketplace'
import { SuperAdminDashboard } from './pages/SuperAdminDashboard'
import { SupportAndIdeasHub } from './pages/SupportAndIdeasHub'
import { GDPRCookieBanner } from './components/common/GDPRCookieBanner'
import { ScrollToTop } from './components/utils/ScrollToTop'
import { InactivityTracker } from './components/auth/InactivityTracker'

const LegacyClientRedirect: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>()
  return <Navigate to={clientId ? `/client/${clientId}` : '/roster'} replace />
}

const App: React.FC = () => {
  useTheme()

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <InactivityTracker />
        <Routes>
          {/* Public Marketing Shell */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/portal" element={<PortalRedirect />} />
          </Route>

          {/* Authenticated Dashboard Shell */}
          <Route element={<DashboardLayout />}>
            {/* Protected Client Dashboard */}
            <Route
              path="/client-dashboard"
              element={
                <ProtectedRoute allowedRoles={['client']}>
                  <ClientDashboard />
                </ProtectedRoute>
              }
            />

            {/* Legacy Trainer Routes -> Canonical Workspace Redirects */}
            <Route
              path="/trainer-dashboard"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <Navigate to="/roster" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer-dashboard/settings"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <TrainerSettings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainer-dashboard/client/:clientId"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <LegacyClientRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="/viewer/pt-plan/:clientId/:fileName"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <PlanViewer />
                </ProtectedRoute>
              }
            />

            {/* Enterprise Overhaul CRM Routes */}
            <Route
              path="/roster"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <TrainerRoster />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/:id"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <ClientDeepDive />
                </ProtectedRoute>
              }
            />
            <Route
              path="/meal-templates"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <CoachMealTemplates />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-ons"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <AddonsMarketplace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/*"
              element={
                <AdminRoute>
                  <SuperAdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/support"
              element={
                <ProtectedRoute allowedRoles={['trainer', 'client']}>
                  <SupportAndIdeasHub />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <GDPRCookieBanner />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App


