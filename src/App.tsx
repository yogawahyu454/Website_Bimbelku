import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react"; // Ikon Loading

// --- IMPORT KOMPONEN KEAMANAN & GLOBAL (Tetap Import Biasa) ---
import PrivateRoute from "./components/PrivateRoute"; 
import PendingPaymentPopup from "./components/PendingPaymentPopup"; 

// --- IMPORT LAYOUTS (Tetap Import Biasa agar kerangka stabil) ---
import TeacherLayout from "./components/TeacherLayout";
import StudentLayout from "./components/StudentLayout";

// =================================================================
// KONFIGURASI LAZY LOAD (Code Splitting)
// Halaman hanya akan didownload saat user membukanya
// =================================================================

// 1. Halaman Umum
const Index = lazy(() => import("./pages/Index"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const TutorProfile = lazy(() => import("./pages/TutorProfile"));
const NotFound = lazy(() => import("./pages/NotFound"));
const WhyUs = lazy(() => import("./pages/WhyUs"));

// 2. Halaman Rules
const PrivacyPolicy = lazy(() => import("./pages/rules/PrivacyPolicy"));
const TermsConditions = lazy(() => import("./pages/rules/TermsConditions"));

// 3. Halaman Autentikasi
const Register = lazy(() => import("./pages/Register"));
const Login = lazy(() => import("./pages/Login"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

// 4. Halaman Admin
const DashboardOverview = lazy(() => import("./pages/admin/DashboardOverview"));
const TeacherVerification = lazy(() => import("./pages/admin/TeacherVerification"));
const PaymentVerification = lazy(() => import("./pages/admin/PaymentVerification"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const PaymentSettings = lazy(() => import("./pages/admin/PaymentSettings"));
const FinanceReport = lazy(() => import("./pages/admin/FinanceReport"));
const StudentVerification = lazy(() => import("./pages/admin/StudentVerification"));
const EditFooter = lazy(() => import("./pages/admin/EditFooter")); 
const AdminLocations = lazy(() => import("./pages/admin/AdminLocations")); 
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages")); 
const SendMessage = lazy(() => import("./pages/admin/SendMessage")); 
const ClassMonitoring = lazy(() => import("./pages/admin/ClassMonitoring"));
const ClassDetail = lazy(() => import("./pages/admin/ClassDetail"));
const AdminNotes = lazy(() => import("./pages/admin/AdminNotes"));
const SettingsDisplay = lazy(() => import("./pages/admin/SettingsDisplay"));
const AdminRatings = lazy(() => import("./pages/admin/AdminRatings"));

// 5. Halaman Guru
const TeacherDashboard = lazy(() => import("./pages/teacher/TeacherDashboard"));
const ManageClasses = lazy(() => import("./pages/teacher/ManageClasses"));
const TeacherProfile = lazy(() => import("./pages/teacher/TeacherProfile"));
const TeacherBankSettings = lazy(() => import("./pages/teacher/TeacherBankSettings"));
const TeacherSalary = lazy(() => import("./pages/teacher/TeacherSalary")); 
const ManageSchedule = lazy(() => import("./pages/teacher/ManageSchedule"));

// 6. Halaman Murid 
const Dashboard = lazy(() => import("./pages/students/Dashboard"));
const MyClasses = lazy(() => import("./pages/students/MyClasses"));
const TransactionHistory = lazy(() => import("./pages/students/TransactionHistory"));
const Profile = lazy(() => import("./pages/students/Profile"));

// 7. Payment
const PaymentPage = lazy(() => import("./pages/pembayaran/PaymentPage"));

// 8. Halaman Common (Bantuan)
const HelpCenter = lazy(() => import("./pages/common/HelpCenter")); 

// --- KOMPONEN LOADING PAGE ---
const PageLoader = () => (
  <div className="flex flex-col h-screen w-full items-center justify-center bg-gray-50/50">
    <Loader2 className="h-10 w-10 animate-spin text-orange-600 mb-4" />
    <p className="text-sm font-medium text-gray-500">Memuat Halaman...</p>
  </div>
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      {/* Toast Notifikasi Global */}
      <Toaster position="top-center" richColors closeButton />
      
      <BrowserRouter>
        
        {/* === GLOBAL COMPONENTS === */}
        <PendingPaymentPopup /> 

        {/* Suspense Wajib Ada untuk Lazy Loading */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            
            {/* =========================================
                1. RUTE PUBLIK 
               ========================================= */}
            <Route path="/" element={<Index />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            <Route path="/search" element={<SearchPage />} />
            <Route path="/tutor/:id" element={<TutorProfile />} />

            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsConditions />} />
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
              <Route path="/admin/notifikasi" element={<SendMessage />} /> 
              <Route path="/admin/classes" element={<ClassMonitoring />} />
              <Route path="/admin/classes/:id" element={<ClassDetail />} />
              <Route path="/admin/notes" element={<AdminNotes />} />
              <Route path="/admin/settings-display" element={<SettingsDisplay />} />
              <Route path="/admin/ratings" element={<AdminRatings />} />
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
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;