import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AccountFormPage } from '@/features/admin/AccountFormPage'
import { AccountsPage } from '@/features/admin/AccountsPage'
import { LandlordAnnouncementsPage, TenantAnnouncementsPage } from '@/features/announcements/Announcements'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { LandlordBillPage } from '@/features/billing/BillPage'
import { BillingPage } from '@/features/billing/BillingPage'
import { GenerateBillPage } from '@/features/billing/GenerateBillPage'
import { TenantBillPage, TenantBillsPage } from '@/features/billing/TenantBills'
import { AdminDashboard } from '@/features/dashboard/AdminDashboard'
import { LandlordDashboard } from '@/features/dashboard/LandlordDashboard'
import { StaffDashboard } from '@/features/dashboard/StaffDashboard'
import { TenantDashboard } from '@/features/dashboard/TenantDashboard'
import { LandlordMaintenancePage, LandlordRequestPage } from '@/features/maintenance/LandlordMaintenance'
import { StaffRequestPage, StaffRequestsPage } from '@/features/maintenance/StaffRequests'
import { NewRequestPage, TenantMaintenancePage, TenantRequestPage } from '@/features/maintenance/TenantMaintenance'
import { LandlordPaymentHistory, TenantPaymentHistory } from '@/features/payments/PaymentHistoryPage'
import { ReceiptPage } from '@/features/payments/ReceiptPage'
import { RentalsPage } from '@/features/rentals/RentalsPage'
import { TenantFormPage } from '@/features/rentals/TenantFormPage'
import { NotFound, PageMissing } from '@/layout/ErrorPages'
import { HOME } from '@/layout/nav'
import { RequireRole } from '@/layout/RequireRole'
import { AppProvider, useApp } from '@/store/AppStore'
import { StampFilter } from '@/ui/Document'
import { ToastProvider } from '@/ui/Toast'

function HomeRedirect() {
  const { me } = useApp()
  return <Navigate to={me ? HOME[me.role] : '/login'} replace />
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <BrowserRouter>
          <StampFilter />
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/landlord" element={<RequireRole role="landlord" />}>
              <Route index element={<LandlordDashboard />} />
              <Route path="rentals" element={<RentalsPage />} />
              <Route path="rentals/tenants/new" element={<TenantFormPage />} />
              <Route path="rentals/tenants/:agreementId" element={<TenantFormPage />} />
              <Route path="billing" element={<BillingPage />} />
              <Route path="billing/new" element={<GenerateBillPage />} />
              <Route path="billing/:billId" element={<LandlordBillPage />} />
              <Route path="payments" element={<LandlordPaymentHistory />} />
              <Route path="receipts/:paymentId" element={<ReceiptPage role="landlord" />} />
              <Route path="maintenance" element={<LandlordMaintenancePage />} />
              <Route path="maintenance/:requestId" element={<LandlordRequestPage />} />
              <Route path="announcements" element={<LandlordAnnouncementsPage />} />
              <Route path="*" element={<PageMissing />} />
            </Route>

            <Route path="/tenant" element={<RequireRole role="tenant" />}>
              <Route index element={<TenantDashboard />} />
              <Route path="bills" element={<TenantBillsPage />} />
              <Route path="bills/:billId" element={<TenantBillPage />} />
              <Route path="payments" element={<TenantPaymentHistory />} />
              <Route path="receipts/:paymentId" element={<ReceiptPage role="tenant" />} />
              <Route path="maintenance" element={<TenantMaintenancePage />} />
              <Route path="maintenance/new" element={<NewRequestPage />} />
              <Route path="maintenance/:requestId" element={<TenantRequestPage />} />
              <Route path="announcements" element={<TenantAnnouncementsPage />} />
              <Route path="*" element={<PageMissing />} />
            </Route>

            <Route path="/staff" element={<RequireRole role="staff" />}>
              <Route index element={<StaffDashboard />} />
              <Route path="requests" element={<StaffRequestsPage />} />
              <Route path="requests/:requestId" element={<StaffRequestPage />} />
              <Route path="*" element={<PageMissing />} />
            </Route>

            <Route path="/admin" element={<RequireRole role="admin" />}>
              <Route index element={<AdminDashboard />} />
              <Route path="accounts" element={<AccountsPage />} />
              <Route path="accounts/new" element={<AccountFormPage />} />
              <Route path="accounts/:accountId" element={<AccountFormPage />} />
              <Route path="*" element={<PageMissing />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AppProvider>
  )
}
