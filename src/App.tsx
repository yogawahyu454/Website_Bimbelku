import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// --- IMPORT KOMPONEN KEAMANAN & GLOBAL ---
import PrivateRoute from "./components/PrivateRoute"; 
import PendingPaymentPopup from "./components/PendingPaymentPopup"; 

// --- IMPORT LAYOUTS (Agar Halaman Bantuan Punya Sidebar) ---
import TeacherLayout from "./components/TeacherLayout";
import StudentLayout from "./components/StudentLayout";

// --- IMPORT HALAMAN ---

// 1. Halaman Umum
import Index from "./pages/Index";
import SearchPage from "./pages/SearchPage";
import TutorProfile from "./pages/TutorProfile";
import NotFound from "./pages/NotFound";
import WhyUs from "./pages/WhyUs";

// 2. Halaman Rules
import PrivacyPolicy from "./pages/rules/PrivacyPolicy";
import TermsConditions from "./pages/rules/TermsConditions";

// 3. Halaman Autentikasi
import Register from "./pages/Register";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";

// 4. Halaman Admin
import DashboardOverview from "./pages/admin/DashboardOverview";
import TeacherVerification from "./pages/admin/TeacherVerification";
import PaymentVerification from "./pages/admin/PaymentVerification";
import UserManagement from "./pages/admin/UserManagement";
import PaymentSettings from "./pages/admin/PaymentSettings";
import FinanceReport from "./pages/admin/FinanceReport";
import StudentVerification from "./pages/admin/StudentVerification";
import EditFooter from "./pages/admin/EditFooter"; 
import AdminLocations from "./pages/admin/AdminLocations"; 
import AdminMessages from "./pages/admin/AdminMessages"; 
import SendMessage from "./pages/admin/SendMessage"; // <--- [BARU] Import Halaman Kirim Notifikasi
import ClassMonitoring from "./pages/admin/ClassMonitoring";
import ClassDetail from "./pages/admin/ClassDetail";
import AdminNotes from "./pages/admin/AdminNotes";

// 5. Halaman Guru
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import ManageClasses from "./pages/teacher/ManageClasses";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import TeacherBankSettings from "./pages/teacher/TeacherBankSettings";
import TeacherSalary from "./pages/teacher/TeacherSalary"; 
import ManageSchedule from "./pages/teacher/ManageSchedule";

// 6. Halaman Murid 
import Dashboard from "./pages/students/Dashboard";
import MyClasses from "./pages/students/MyClasses";
import TransactionHistory from "./pages/students/TransactionHistory";
import Profile from "./pages/students/Profile";

// 7. Payment
import PaymentPage from "./pages/pembayaran/PaymentPage";

// 8. Halaman Common (Bantuan)
import HelpCenter from "./pages/common/HelpCenter"; 

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      {/* Toast Notifikasi Global */}
      <Toaster position="top-center" richColors closeButton />
      
      <BrowserRouter>
        
        {/* === GLOBAL COMPONENTS === */}
        <PendingPaymentPopup /> 

        <Routes>
          
          {/* =========================================
              1. RUTE PUBLIK 
             ========================================= */}
          <Route path="/" element={<Index />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          <Route path="/search" element={<SearchPage />} />
          <Route path="/tutor/:id" element={<TutorProfile />} />

          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsConditions />} />

          <Route path="/" element={<Index />} />
  <Route path="/why-us" element={<WhyUs />} />


          {/* =========================================
              2. RUTE ADMIN (Role: admin)
             ========================================= */}
          <Route element={<PrivateRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<DashboardOverview />} />
            <Route path="/admin/guru" element={<TeacherVerification />} />
            <Route path="/admin/murid" element={<StudentVerification />} />
            <Route path="/admin/pembayaran" element={<PaymentVerification />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/settings-payment" element={<PaymentSettings />} />
            <Route path="/admin/settings-footer" element={<EditFooter />} />
            <Route path="/admin/finance" element={<FinanceReport />} />
            <Route path="/admin/locations" element={<AdminLocations />} />
            <Route path="/admin/pesan" element={<AdminMessages />} />
            {/* [BARU] Route Kirim Notifikasi */}
            <Route path="/admin/notifikasi" element={<SendMessage />} /> 
            <Route path="/admin/classes" element={<ClassMonitoring />} />
<Route path="/admin/classes/:id" element={<ClassDetail />} />
<Route path="/admin/notes" element={<AdminNotes />} />
          </Route>


          {/* =========================================
              3. RUTE GURU (Role: teacher)
             ========================================= */}
          <Route element={<PrivateRoute allowedRoles={['teacher']} />}>
            <Route path="/guru" element={<TeacherDashboard />} />
            <Route path="/guru/kelas" element={<ManageClasses />} />
            <Route path="/guru/profil" element={<TeacherProfile />} />
            <Route path="/guru/jadwal" element={<ManageSchedule />} />
            <Route path="/guru/rekening" element={<TeacherBankSettings />} />
            <Route path="/guru/gaji" element={<TeacherSalary />} />
            
            {/* [FIX] Gunakan TeacherLayout agar sidebar tetap muncul */}
            <Route path="/guru/bantuan" element={
              <TeacherLayout title="Pusat Bantuan">
                <HelpCenter />
              </TeacherLayout>
            } />
          </Route>


          {/* =========================================
              4. RUTE MURID (Role: student)
             ========================================= */}
          <Route element={<PrivateRoute allowedRoles={['student']} />}>
            <Route path="/student/dashboard" element={<Dashboard />} />
            <Route path="/student/my-classes" element={<MyClasses />} />
            <Route path="/student/history" element={<TransactionHistory />} />
            <Route path="/student/profile" element={<Profile />} />
            
            {/* [FIX] Gunakan StudentLayout agar sidebar tetap muncul */}
            <Route path="/student/help" element={
              <StudentLayout title="Bantuan & Support">
                <HelpCenter />
              </StudentLayout>
            } />
            
            <Route path="/payment" element={<PaymentPage />} />
          </Route>


          {/* =========================================
              5. RUTE 404 
             ========================================= */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;