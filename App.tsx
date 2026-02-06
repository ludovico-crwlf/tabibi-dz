
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Calendar from './components/Calendar';
import ProfileModal from './components/ProfileModal';
import EditProfile from './components/EditProfile';
import DoctorDirectory from './components/DoctorDirectory';
import NurseDirectory from './components/NurseDirectory';
import InstitutionDirectory from './components/InstitutionDirectory';
import PharmacyDirectory from './components/PharmacyDirectory';
import SymptomChecker from './components/SymptomChecker';
import AuthModal from './components/AuthModal';
import { SearchIcon, UserCircleIcon, ChatBubbleLeftRightIcon, XMarkIcon, ChevronLeftIcon, ChevronRightIcon, SunIcon, MoonIcon, LanguageIcon, DoctorIcon, NurseIcon, InstitutionIcon, ArrowRightOnRectangleIcon, UserPlusIcon, CalendarDaysIcon, VideoCameraIcon, SparklesIcon, ShieldCheckIcon, PhoneIcon, PillIcon, ExclamationTriangleIcon, ClockIcon } from './components/icons';
import type { DirectoryType, User, Language, Doctor, Nurse, Institution, Pharmacy, Patient, Appointment } from './types';
// Fixed: Removed COMMUNICATIONS as it is not exported from constants.ts
import { HEALTH_RECORDS, PRESCRIPTIONS, USERS, translations, featuredServices, howItWorksSteps, testimonials, ALGERIAN_WILAYAS } from './constants';

const Card: React.FC<{children: React.ReactNode, className?: string}> = ({ children, className = '' }) => (
  <div className={`bg-white/70 dark:bg-slate-800/60 backdrop-blur-sm p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 ${className}`}>
    {children}
  </div>
);

// --- DASHBOARD COMPONENTS ---

const QuickStats = ({ currentUser, t }: { currentUser: User, t: any }) => {
    if (currentUser.role !== 'Patient') return null;
    const patient = currentUser as Patient;
    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <Card className="flex flex-col items-center justify-center py-4 border-l-4 border-l-blue-500">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Chifa Card</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate max-w-full">
                    {patient.chifa_card_number || 'N/A'}
                </span>
            </Card>
            <Card className="flex flex-col items-center justify-center py-4 border-l-4 border-l-cyan-500">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Records</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{HEALTH_RECORDS.length} Files</span>
            </Card>
            <Card className="flex flex-col items-center justify-center py-4 border-l-4 border-l-green-500">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Status</span>
                <span className="text-sm font-semibold text-green-600 dark:text-green-400">Active</span>
            </Card>
            <Card className="flex flex-col items-center justify-center py-4 border-l-4 border-l-orange-500">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">National ID</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{patient.national_health_id || 'N/A'}</span>
            </Card>
        </div>
    );
};

const AppointmentList = ({ appointments, t }: { appointments: Appointment[], t: any }) => (
    <Card className="lg:col-span-1">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
            <CalendarDaysIcon className="w-5 h-5 text-blue-500" />
            {t.my_appointments}
        </h2>
        <div className="space-y-3">
            {appointments.length > 0 ? appointments.map(app => (
                <div key={app.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/40 rounded-xl border border-slate-200 dark:border-slate-600">
                    <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{app.professionalName}</span>
                        <div className="flex items-center gap-2 mt-1">
                            <ClockIcon className="w-3 h-3 text-blue-500" />
                            <span className="text-xs text-slate-500 dark:text-slate-400">{app.date} • {app.time}</span>
                        </div>
                    </div>
                    <span className="text-[10px] px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full font-bold uppercase tracking-wider">
                        {app.status}
                    </span>
                </div>
            )) : (
                <p className="text-sm text-slate-500 text-center py-4">No upcoming visits</p>
            )}
        </div>
    </Card>
);

// --- MAIN APP ---

export default function App() {
  const [view, setView] = useState<'landing' | 'directory'>('landing');
  const [activeDirectory, setActiveDirectory] = useState<DirectoryType>('Doctors');
  const [selectedProfile, setSelectedProfile] = useState<User | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as 'light' | 'dark') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [language, setLanguage] = useState<Language>('en');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const handleBookAppointment = (professional: User, date: string, time: string) => {
    if (!isAuthenticated) return handleOpenAuth('login');
    const newApp: Appointment = {
        id: Math.random().toString(36).substr(2, 9),
        userId: currentUser!.user_id,
        professionalId: professional.user_id,
        professionalName: professional.name,
        date,
        time,
        status: 'Scheduled',
        type: 'In-Person'
    };
    setAppointments(prev => [newApp, ...prev]);
    setSelectedProfile(null);
  };

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
  const handleLanguageChange = (lang: Language) => { setLanguage(lang); setIsLangMenuOpen(false); };
  const toggleLangMenu = () => setIsLangMenuOpen(prev => !prev);
  const handleOpenAuth = (mode: 'login' | 'signup') => { setAuthMode(mode); setIsAuthModalOpen(true); };
  const handleAuthSuccess = (user: User) => { setIsAuthenticated(true); setCurrentUser(user); setIsAuthModalOpen(false); };
  const handleLogout = () => { setIsAuthenticated(false); setCurrentUser(null); setView('landing'); };
  
  const t = translations[language];
  const doctors = useMemo(() => USERS.filter(u => u.role === 'Doctor') as Doctor[], []);
  const nurses = useMemo(() => USERS.filter(u => u.role === 'Nurse') as Nurse[], []);
  const institutions = useMemo(() => USERS.filter(u => u.role === 'Institution') as Institution[], []);
  const pharmacies = useMemo(() => USERS.filter(u => u.role === 'Pharmacy') as Pharmacy[], []);

  const renderDirectory = () => {
      switch(activeDirectory) {
          case 'Doctors': return <DoctorDirectory doctors={doctors} onSelectProfile={setSelectedProfile} t={t} globalSearchTerm={searchTerm}/>;
          case 'Nurses': return <NurseDirectory nurses={nurses} onSelectProfile={setSelectedProfile} t={t} globalSearchTerm={searchTerm}/>;
          case 'Institutions': return <InstitutionDirectory institutions={institutions} onSelectProfile={setSelectedProfile} t={t} globalSearchTerm={searchTerm}/>;
          case 'Pharmacies': return <PharmacyDirectory pharmacies={pharmacies} onSelectProfile={setSelectedProfile} t={t} globalSearchTerm={searchTerm}/>;
          default: return null;
      }
  };

  if (view === 'landing') {
    return <LandingPage onNavigateToDirectory={(s) => { setSearchTerm(s); setView('directory'); }} onOpenAuth={handleOpenAuth} isAuthenticated={isAuthenticated} onLogout={handleLogout} t={t} onGoHome={() => setView('landing')} theme={theme} toggleTheme={toggleTheme} isLangMenuOpen={isLangMenuOpen} toggleLangMenu={toggleLangMenu} onLanguageChange={handleLanguageChange} langMenuRef={langMenuRef} />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto my-4 p-4 sm:p-8 min-h-screen">
      <header className="flex items-center justify-between mb-8">
        <button onClick={() => setView('landing')} className="text-2xl font-bold text-slate-800 dark:text-slate-200">
          {t.title_part1} <span className="text-cyan-500">{t.title_part2}</span>
        </button>
        <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                {theme === 'dark' ? <SunIcon className="h-6 w-6 text-yellow-400" /> : <MoonIcon className="h-6 w-6 text-slate-600" />}
            </button>
            {isAuthenticated ? (
                <div className="flex items-center gap-4">
                    <span className="hidden sm:inline font-bold text-slate-700 dark:text-slate-200">{currentUser?.name}</span>
                    <button onClick={() => setIsEditingProfile(true)} className="p-1 rounded-full border-2 border-blue-500">
                        <img src={currentUser?.profile_picture} className="w-8 h-8 rounded-full" />
                    </button>
                    <button onClick={handleLogout} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full">
                        <ArrowRightOnRectangleIcon className="h-6 w-6 transform rotate-180" />
                    </button>
                </div>
            ) : (
                <button onClick={() => handleOpenAuth('login')} className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold shadow-lg shadow-blue-500/30">
                    {t.login}
                </button>
            )}
        </div>
      </header>

      {currentUser && <QuickStats currentUser={currentUser} t={t} />}

      <div className="mb-6 flex overflow-x-auto gap-4 pb-2 scrollbar-hide">
        {(['Doctors', 'Nurses', 'Institutions', 'Pharmacies'] as DirectoryType[]).map(type => (
            <button
                key={type}
                onClick={() => setActiveDirectory(type)}
                className={`px-6 py-3 rounded-2xl font-bold whitespace-nowrap transition-all flex items-center gap-2 ${activeDirectory === type ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-50'}`}
            >
                {type === 'Doctors' && <DoctorIcon className="w-5 h-5"/>}
                {type === 'Nurses' && <NurseIcon className="w-5 h-5"/>}
                {type === 'Institutions' && <InstitutionIcon className="w-5 h-5"/>}
                {type === 'Pharmacies' && <PillIcon className="w-5 h-5"/>}
                {t[type.toLowerCase() as keyof typeof t]}
            </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
            {renderDirectory()}
        </div>
        <div className="space-y-8">
            <AppointmentList appointments={appointments} t={t} />
            <SymptomChecker t={t} lang={language}/>
        </div>
      </div>

      {selectedProfile && (
        <ProfileModal 
            user={selectedProfile} 
            onClose={() => setSelectedProfile(null)} 
            t={t} 
            onBook={handleBookAppointment}
        />
      )}
      {isAuthModalOpen && <AuthModal mode={authMode} onClose={() => setIsAuthModalOpen(false)} onAuthSuccess={handleAuthSuccess} t={t} />}
      {isEditingProfile && currentUser && <EditProfile user={currentUser} onClose={() => setIsEditingProfile(false)} t={t} />}
    </div>
  );
}

// Minimalized placeholder components for the Landing Flow integration
const LandingPage = (props: any) => (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
        <div className="text-center max-w-2xl mb-12">
            <h1 className="text-5xl font-black text-slate-800 dark:text-white mb-6 leading-tight">
                {props.t.title_part1} <span className="text-cyan-500">{props.t.title_part2}</span>
                <br />Your Health, Secured.
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 mb-8">
                The national healthcare hub for Algeria. Connect with verified doctors, manage your health card, and book digital appointments instantly.
            </p>
            <div className="flex gap-4 justify-center">
                <button onClick={() => props.onNavigateToDirectory('')} className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-500/40 hover:scale-105 transition-transform">
                    {props.t.find_professionals}
                </button>
                {!props.isAuthenticated && (
                    <button onClick={() => props.onOpenAuth('signup')} className="px-8 py-4 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-2xl font-bold text-lg border border-slate-200 dark:border-slate-700 shadow-lg">
                        {props.t.signup}
                    </button>
                )}
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
            {howItWorksSteps.map(step => (
                <Card key={step.title} className="text-center hover:-translate-y-2 transition-transform">
                    <step.icon className="w-10 h-10 text-cyan-500 mx-auto mb-4" />
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{step.description}</p>
                </Card>
            ))}
        </div>
    </div>
);
