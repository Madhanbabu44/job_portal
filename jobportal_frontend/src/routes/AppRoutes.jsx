import { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks";
import { USER_ROLES } from "../constants";
import { getPortalBasePath, ROUTES } from "./routePaths";
import ProtectedRoute from "./ProtectedRoute";

import LandingPage from "../features/landing/LandingPage/LandingPage";
import AuthPage from "../features/auth/AuthPage";

import CandidateApp from "../features/candidate/CandidateApp/CandidateApp";
import Overview from "../features/candidate/Overview/Overview";
import JobsPage from "../features/candidate/JobsPage/JobsPage";
import JobDetailPage from "../features/candidate/JobDetailPage/JobDetails";
import CompaniesPage from "../features/candidate/CompaniesPage/CompainesPage";
import CompanyDetailPage from "../features/candidate/CompanyDetailPage/CompanyDetailsPage";
import InterviewFeedbackPage from "../features/candidate/InterviewFeedbackPage/InterviewFeedbackPage";
import SavedJobs from "../features/candidate/SavedJobs/SavedJobs";
import MyApplications from "../features/candidate/MyApplications/MyApplication";
import ProfilePage from "../features/candidate/ProfilePage/ProfilePage";

import HrLayout from "../features/hr/HrLayout/HrLayout";
import HrDashboard from "../features/hr/HrDashboard/HrDashboard";
import HrJobs from "../features/hr/HrJobs/HrJobs";
import HrCompany from "../features/hr/HrCompany/HrCompany";
import HrApplicants from "../features/hr/HrApplicants/HrApplicants";
import HrPosts from "../features/hr/HrPosts/HrPosts";

export default function AppRoutes() {
  const { user, login, logout, isLoading, sessionError } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  const handleAuthSuccess = (nextUser) => {
    login(nextUser);
    navigate(getPortalBasePath(nextUser));
  };

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      navigate(ROUTES.HOME);
    } catch (error) {
      setLogoutError(error.message || "Unable to log out. Please try again.");
    }
  };

  return (
    <>
      {isLoading && <p role="status" className="auth-loading">Restoring your session…</p>}
      {sessionError && <p role="alert" className="field-error">{sessionError}</p>}
      {logoutError && <p role="alert" className="field-error">{logoutError}</p>}
      <Routes>
        <Route path={ROUTES.HOME} element={<LandingPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path={ROUTES.LOGIN} element={<AuthPage mode="login" onSuccess={handleAuthSuccess} />} />
        <Route path={ROUTES.SIGNUP} element={<AuthPage mode="signup" onSuccess={handleAuthSuccess} />} />

        <Route
          path={ROUTES.CANDIDATE}
          element={
            <ProtectedRoute allowedRole={USER_ROLES.CANDIDATE}>
              <CandidateApp user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="jobs/:jobId" element={<JobDetailPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:companyId" element={<CompanyDetailPage />} />
          <Route path="interviews" element={<InterviewFeedbackPage />} />
          <Route path="saved" element={<SavedJobs />} />
          <Route path="applications" element={<MyApplications />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route
          path={ROUTES.HR}
          element={
            <ProtectedRoute allowedRole={USER_ROLES.HR}>
              <HrLayout user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        >
          <Route index element={<HrDashboard />} />
          <Route path="jobs" element={<HrJobs />} />
          <Route path="company" element={<HrCompany />} />
          <Route path="applicants" element={<HrApplicants />} />
          <Route path="posts" element={<HrPosts />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </>
  );
}
