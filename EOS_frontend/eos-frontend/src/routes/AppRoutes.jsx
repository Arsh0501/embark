import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/auth/Login";
import OAuth2Callback from "../pages/auth/OAuth2Callback";
import Dashboard from "../pages/admin/Dashboard";
import Employees from "../pages/admin/Employees";
import Departments from "../pages/admin/Departments";
import Documents from "../pages/admin/Documents";
import Notifications from "../pages/admin/Notifications";
import Settings from "../pages/admin/Settings";
import AuditLogs from "../pages/admin/AuditLogs";
import EmailTemplates from "../pages/admin/EmailTemplates";
import Reports from "../pages/admin/Reports";
import ESignature from "../pages/admin/ESignature";
import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import AdminLayout from "../layouts/AdminLayout";
import EmployeeLayout from "../layouts/EmployeeLayout";
import ProtectedRoute from "./ProtectedRoute";
import Workflow from "../pages/admin/Workflow";
import Approvals from "../pages/admin/Approvals";
import OrgChart from "../pages/admin/OrgChart";
import Tasks from "../pages/employee/Tasks";
import EmployeeDocuments from "../pages/employee/Documents";
import EmployeeNotifications from "../pages/employee/Notifications";
import Profile from "../pages/employee/Profile";
import FirstLoginRoute from "./FirstLoginRoute";
import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <BrowserRouter>

      <Routes>

        {/* LOGIN & OAUTH2 */}

        <Route path="/" element={<Login />} />
        <Route path="/oauth2/callback" element={<OAuth2Callback />} />

        {/* ADMIN ROUTES */}

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/employees"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Employees />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Departments />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/documents"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Documents />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/org-chart"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <OrgChart />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/esignature"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <ESignature />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Reports />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/email-templates"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <EmailTemplates />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/audit"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <AuditLogs />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/notifications"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Notifications />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Settings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* EMPLOYEE ROUTE */}

        <Route
          path="/employee/dashboard"
          element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <FirstLoginRoute>

  <EmployeeLayout>

    <EmployeeDashboard />

  </EmployeeLayout>

</FirstLoginRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/workflow"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Workflow />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/approvals"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout>
                <Approvals />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/employee/tasks"
          element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <EmployeeLayout>
                <Tasks />
              </EmployeeLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/employee/documents"
          element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <EmployeeLayout>
                <EmployeeDocuments />
              </EmployeeLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/employee/notifications"
          element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <EmployeeLayout>
                <EmployeeNotifications />
              </EmployeeLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/employee/profile"
          element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <EmployeeLayout>
                <Profile />
              </EmployeeLayout>
            </ProtectedRoute>
          }
        />

        {/* 404 CATCH-ALL */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      

    </BrowserRouter>
  );
}

export default AppRoutes;