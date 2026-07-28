import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Employee from "./pages/Employee/Employee";
import Attendance from "./pages/Attendance/Attendance";
import Leave from "./pages/Leave/Leave";
import Holiday from "./pages/Holiday/Holiday";
import Salary from "./pages/Salary/Salary";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import EmployeeProfile from "./pages/Employee/EmployeeProfile";
import AttendanceReport from "./pages/Reports/AttendanceReport";
import LeaveReport from "./pages/Leave/LeaveReport";
import SalaryReport from "./pages/Salary/SalaryReport";

import { ToastProvider } from "./context/ToastContext";
import { ConfirmProvider } from "./context/ConfirmContext";

function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />

            {/* Protected Routes — available to any signed-in user */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/attendance"
              element={
                <ProtectedRoute>
                  <Attendance />
                </ProtectedRoute>
              }
            />

            <Route
              path="/leave"
              element={
                <ProtectedRoute>
                  <Leave />
                </ProtectedRoute>
              }
            />

            <Route
              path="/salary"
              element={
                <ProtectedRoute>
                  <Salary />
                </ProtectedRoute>
              }
            />

            {/* Admin-only Routes */}
            <Route
              path="/employee"
              element={
                <AdminRoute>
                  <Employee />
                </AdminRoute>
              }
            />

            <Route
              path="/employee/:id"
              element={
                <AdminRoute>
                  <EmployeeProfile />
                </AdminRoute>
              }
            />

            <Route
              path="/attendance-report"
              element={
                <AdminRoute>
                  <AttendanceReport />
                </AdminRoute>
              }
            />

            <Route
              path="/leave-report"
              element={
                <AdminRoute>
                  <LeaveReport />
                </AdminRoute>
              }
            />

            <Route
              path="/holiday"
              element={
                <ProtectedRoute>
                  <Holiday />
                </ProtectedRoute>
              }
            />

            <Route
              path="/salary-report"
              element={
                <AdminRoute>
                  <SalaryReport />
                </AdminRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </ConfirmProvider>
    </ToastProvider>
  );
}

export default App;