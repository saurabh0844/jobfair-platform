import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import CreateJobFair from "./pages/CreateJobFair.jsx";
import JobFairDetail from "./pages/JobFairDetail.jsx";
import StallManagement from "./pages/StallManagement.jsx";
import PublicRegister from "./pages/PublicRegister.jsx";
import JobCard from "./pages/JobCard.jsx";
import JobCardActivation from "./pages/JobCardActivation.jsx";
import CompanyLogin from "./pages/CompanyLogin.jsx";
import CompanyDashboard from "./pages/CompanyDashboard.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";

const Protected = ({ children }) => (localStorage.getItem("token") ? children : <Navigate to="/login" replace />);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/job-card" element={<JobCard />} />
          <Route path="/job-card/activate" element={<JobCardActivation />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/company-login" element={<CompanyLogin />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/company-dashboard" element={<CompanyDashboard />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/dashboard/create" element={<Protected><CreateJobFair /></Protected>} />
          <Route path="/dashboard/jobfair/:id" element={<Protected><JobFairDetail /></Protected>} />
          <Route path="/dashboard/jobfair/:id/stalls" element={<Protected><StallManagement /></Protected>} />
          {/* Public pages, no login */}
          <Route path="/jobfair/:id/company-register" element={<PublicRegister type="company" />} />
          <Route path="/jobfair/:id/candidate-register" element={<PublicRegister type="candidate" />} />
          <Route path="*" element={<p className="py-20 text-center text-slate-500">Page not found</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
