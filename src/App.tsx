import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.tsx';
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
import { DiscoverBusinessesPage } from './pages/freelancer/DiscoverPage.tsx';
import { DemoOutreachPage } from './pages/freelancer/OutreachPage.tsx';
import { WorkInboxPage } from './pages/freelancer/WorkPage.tsx';
import { CustomersPage } from './pages/freelancer/CustomersPage.tsx';
import { ChatsPage } from './pages/freelancer/ChatsPage.tsx';
import { PortfolioPage } from './pages/freelancer/PortfolioPage.tsx';
import { PointsRankPage } from './pages/freelancer/PointsPage.tsx';
import { FreelancerSettingsPage } from './pages/freelancer/FreelancerOutreachPage.tsx';
import { FreelancerProfilePage } from './pages/freelancer/FreelancerMarketplacePages.tsx';

function LegacyLeadRedirect() {
  const { businessId, leadId } = useParams();
  const id = businessId || leadId;
  return <Navigate to={id ? `/f/outreach?lead=${id}` : '/f/outreach'} replace />;
}

function LegacyProjectRedirect() {
  const { projectId } = useParams();
  return <Navigate to={projectId ? `/f/work?project=${projectId}` : '/f/work'} replace />;
}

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
              <Route path="customers" element={<CustomersPage />} />
              <Route path="outreach" element={<DemoOutreachPage />} />
              <Route path="chats" element={<ChatsPage />} />
              <Route path="work" element={<WorkInboxPage />} />
              <Route path="portfolio" element={<PortfolioPage />} />
              <Route path="points" element={<PointsRankPage />} />
              <Route path="profile" element={<FreelancerProfilePage />} />
              <Route path="settings" element={<FreelancerSettingsPage />} />
              <Route path="leads" element={<Navigate to="/f/discover" replace />} />
              <Route path="pipeline" element={<Navigate to="/f/outreach" replace />} />
              <Route path="studio" element={<Navigate to="/f/outreach" replace />} />
              <Route path="studio/:businessId" element={<LegacyLeadRedirect />} />
              <Route path="library" element={<Navigate to="/f/outreach" replace />} />
              <Route path="outreach/:leadId" element={<LegacyLeadRedirect />} />
              <Route path="inbox" element={<Navigate to="/f/chats" replace />} />
              <Route path="marketplace" element={<Navigate to="/f/work" replace />} />
              <Route path="projects" element={<Navigate to="/f/work" replace />} />
              <Route path="projects/:projectId" element={<LegacyProjectRedirect />} />
              <Route path="clients" element={<Navigate to="/f/work" replace />} />
              <Route path="earnings" element={<Navigate to="/f/points" replace />} />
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
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
