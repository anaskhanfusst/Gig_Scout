import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.tsx';
import { ThemeProvider } from './hooks/useTheme.tsx';
import { ToastProvider } from './hooks/useToast.tsx';
import { RequireAuth, RedirectIfAuthed } from './routes/guards.tsx';
import { DevRoleSwitcher } from './components/ui/index.tsx';

// Layouts
import { FreelancerLayout } from './layouts/FreelancerLayout.tsx';
import { CustomerLayout } from './layouts/CustomerLayout.tsx';
import { AdminLayout } from './layouts/AdminLayout.tsx';

// Public pages
import {
  LandingPage, LoginPage, RegisterPage, AccessDeniedPage, NotFoundPage,
  DemoPublicPage, DevProfilePublicPage,
} from './pages/public/PublicPages.tsx';

// Freelancer pages
import { FreelancerDashboardPage } from './pages/freelancer/FreelancerDashboardPage.tsx';
import { DiscoverBusinessesPage, MyLeadsPage, PipelinePage } from './pages/freelancer/FreelancerLeadsPages.tsx';
import { FreelancerStudioPage } from './pages/freelancer/FreelancerStudioPage.tsx';
import {
  FreelancerOutreachPage, FreelancerLibraryPage, FreelancerClientsPage,
  FreelancerInboxPage, FreelancerSettingsPage,
} from './pages/freelancer/FreelancerOutreachPage.tsx';
import {
  FreelancerMarketplacePage, FreelancerProjectsPage, FreelancerProjectDetailPage,
  FreelancerProfilePage,
} from './pages/freelancer/FreelancerMarketplacePages.tsx';

// Customer pages
import {
  CustomerDashboardPage, CustomerFindDevelopersPage, CustomerDeveloperDetailPage,
  CustomerComparePage, CustomerRequirementsPage, CustomerNewRequirementPage,
  CustomerProposalsPage, CustomerMessagesPage, CustomerHiredPage,
  CustomerProjectsPage, CustomerProjectDetailPage, CustomerReviewsPage, CustomerSettingsPage,
} from './pages/customer/CustomerPages.tsx';

// Admin pages
import {
  AdminOverviewPage, AdminFreelancersPage, AdminCustomersPage, AdminLeadsPage,
  AdminDemosPage, AdminProjectsPage, AdminReviewsPage, AdminRankingsPage,
  AdminCategoriesPage, AdminPaymentsPage, AdminReportsPage, AdminDisputesPage, AdminSettingsPage,
} from './pages/admin/AdminPages.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ThemeProvider>
            <div data-gs-app="true" className="min-h-screen gs-shell">
              <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<RedirectIfAuthed><LoginPage /></RedirectIfAuthed>} />
            <Route path="/register" element={<RedirectIfAuthed><RegisterPage /></RedirectIfAuthed>} />
            <Route path="/access-denied" element={<AccessDeniedPage />} />
            <Route path="/demo/:slug" element={<DemoPublicPage />} />
            <Route path="/dev/:username" element={<DevProfilePublicPage />} />

            {/* Freelancer Portal (Type A external leads + Type B marketplace inbox) */}
            <Route path="/f" element={<RequireAuth role="FREELANCER"><FreelancerLayout /></RequireAuth>}>
              <Route index element={<FreelancerDashboardPage />} />
              <Route path="discover" element={<DiscoverBusinessesPage />} />
              <Route path="leads" element={<MyLeadsPage />} />
              <Route path="leads/:leadId" element={<MyLeadsPage />} />
              <Route path="pipeline" element={<Navigate to="/f/leads" replace />} />
              <Route path="studio" element={<FreelancerStudioPage />} />
              <Route path="studio/:businessId" element={<FreelancerStudioPage />} />
              <Route path="library" element={<FreelancerLibraryPage />} />
              <Route path="outreach" element={<Navigate to="/f/leads" replace />} />
              <Route path="outreach/:leadId" element={<MyLeadsPage />} />
              <Route path="inbox" element={<FreelancerInboxPage />} />
              <Route path="marketplace" element={<FreelancerMarketplacePage />} />
              <Route path="projects" element={<FreelancerProjectsPage />} />
              <Route path="projects/:projectId" element={<FreelancerProjectDetailPage />} />
              <Route path="clients" element={<FreelancerClientsPage />} />
              <Route path="earnings" element={<Navigate to="/f/clients?section=earnings" replace />} />
              <Route path="profile" element={<FreelancerProfilePage />} />
              <Route path="settings" element={<FreelancerSettingsPage />} />
            </Route>

            {/* Customer Portal (Type B registered customers — light warm theme) */}
            <Route path="/c" element={<RequireAuth role="CUSTOMER"><CustomerLayout /></RequireAuth>}>
              <Route index element={<CustomerDashboardPage />} />
              <Route path="developers" element={<CustomerFindDevelopersPage />} />
              <Route path="developers/:id" element={<CustomerDeveloperDetailPage />} />
              <Route path="compare" element={<CustomerComparePage />} />
              <Route path="requirements" element={<CustomerRequirementsPage />} />
              <Route path="requirements/new" element={<CustomerNewRequirementPage />} />
              <Route path="proposals" element={<CustomerProposalsPage />} />
              <Route path="messages" element={<CustomerMessagesPage />} />
              <Route path="hired" element={<CustomerHiredPage />} />
              <Route path="projects" element={<CustomerProjectsPage />} />
              <Route path="projects/:projectId" element={<CustomerProjectDetailPage />} />
              <Route path="reviews" element={<CustomerReviewsPage />} />
              <Route path="settings" element={<CustomerSettingsPage />} />
            </Route>

            {/* Admin Portal */}
            <Route path="/admin" element={<RequireAuth role="ADMIN"><AdminLayout /></RequireAuth>}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="freelancers" element={<AdminFreelancersPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="leads" element={<AdminLeadsPage />} />
              <Route path="demos" element={<AdminDemosPage />} />
              <Route path="projects" element={<AdminProjectsPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="rankings" element={<AdminRankingsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="disputes" element={<AdminDisputesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="/dashboard" element={<Navigate to="/f" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>

              <DevRoleSwitcher />
            </div>
          </ThemeProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
