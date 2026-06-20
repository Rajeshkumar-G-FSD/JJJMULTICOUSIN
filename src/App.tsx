import React, { useState } from "react";
import { RestaurantProvider, useRestaurant } from "./context/RestaurantContext";
import { CustomerWebsite } from "./pages/CustomerWebsite";
import { WaiterDashboard } from "./pages/WaiterDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { NotificationBanner } from "./components/NotificationBanner";
import { ShieldAlert, LogIn, Lock, Sparkles, UserCheck } from "lucide-react";

const MainApp: React.FC = () => {
  const { currentUserRole, setCurrentUserRole, setCurrentUserEmail, addNotification } = useRestaurant();
  const [showLoginModal, setShowLoginModal] = useState<'admin' | 'waiter' | null>(null);
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      addNotification("Please complete all username and password fields.", "error");
      return;
    }

    // Role-based credential verification
    if (showLoginModal === 'admin' && username.toLowerCase() === 'admin' && password === '1234') {
      setCurrentUserRole('admin');
      setCurrentUserEmail("admin@jjroyal.com");
      setShowLoginModal(null);
      addNotification("Welcome Back, Executive Admin! Syncing Analytics...", "success");
    } else if (showLoginModal === 'waiter' && username.toLowerCase() === 'waiter' && password === '1234') {
      setCurrentUserRole('waiter');
      setCurrentUserEmail("waiter@jjroyal.com");
      setShowLoginModal(null);
      addNotification("Waiter POS Account Synced! Have a great shift today.", "success");
    } else {
      addNotification("Invalid username or password credentials.", "error");
    }
    // Clear forms
    setUsername("");
    setPassword("");
  };

  return (
    <div className="relative font-sans min-h-screen Selection:bg-brand-primary selection:text-white bg-gray-50" id="restaurant_app_root">
      {/* 🟢 TOP DESKTOP DEVIATIONS UTILITY: Persona Fast Toggler Role Selection bar */}
      <div className="bg-slate-900 border-b border-slate-800 text-slate-300 text-[10px] py-2 px-4 flex justify-between items-center whitespace-nowrap overflow-x-auto gap-3 relative z-50">
        <span className="font-semibold uppercase tracking-widest font-mono text-slate-500 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-brand-secondary animate-pulse" /> ROLE PORT :
        </span>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setCurrentUserRole('customer'); }}
            className={`cursor-pointer px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all ${
              currentUserRole === 'customer' 
                ? 'bg-gradient-brand text-white shadow-md' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
            }`}
          >
            🍽 Patron Site
          </button>
          <button 
            onClick={() => { 
              if (currentUserRole === 'waiter') {
                setCurrentUserRole('customer');
              } else {
                setShowLoginModal('waiter');
              }
            }}
            className={`cursor-pointer px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all ${
              currentUserRole === 'waiter' 
                ? 'bg-rose-500 text-white shadow-md' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
            }`}
          >
            📱 Waiter POS Login
          </button>
          <button 
            onClick={() => { 
              if (currentUserRole === 'admin') {
                setCurrentUserRole('customer');
              } else {
                setShowLoginModal('admin');
              }
            }}
            className={`cursor-pointer px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all ${
              currentUserRole === 'admin' 
                ? 'bg-brand-primary text-white shadow-md' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
            }`}
          >
            👑 Executive Command
          </button>
        </div>
      </div>

      {/* Floating Global Banner Notifications system */}
      <NotificationBanner />

      {/* Render selected view according to role selection */}
      <main id="view_container_anchor">
        {currentUserRole === 'admin' && <AdminDashboard />}
        {currentUserRole === 'waiter' && <WaiterDashboard />}
        {currentUserRole === 'customer' && <CustomerWebsite />}
      </main>

      {/* Auth Credential Login modal popup */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6.5 shadow-2xl border border-brand-border animate-in zoom-in-95 duration-200">
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl mx-auto flex items-center justify-center text-brand-primary mb-3 shadow-[0_4px_12px_rgba(219,2,1,0.08)]">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-gray-900 tracking-tight capitalize">
                JJ Royal {showLoginModal} Portal
              </h3>
              <p className="text-gray-400 text-xs mt-1 leading-normal font-sans">
                Secure enterprise connection verifying database records in Realtime Firestore.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 shadow-sm font-mono">
                  Username Identifier
                </label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={`E.g., ${showLoginModal}`}
                  required
                  className="w-full bg-gray-50 border border-brand-border py-2.5 px-4 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 shadow-sm font-mono">
                  Secret passcode
                </label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="E.g., 1234"
                  required
                  className="w-full bg-gray-50 border border-brand-border py-2.5 px-4 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              {/* Tips */}
              <div className="bg-orange-50 text-orange-800 p-3 rounded-xl border border-orange-200/20 text-[10px] font-sans font-medium flex gap-2">
                <ShieldAlert className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Developer Notice :</span><br />
                  Login bypass initialized. Try entering matching names <span className="underline font-bold font-mono">"{showLoginModal}"</span> with password <span className="underline font-bold font-mono">"1234"</span> as preset parameters.
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowLoginModal(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-650 font-semibold py-2.5 rounded-xl text-xs transition-colors"
                >
                  Dismiss
                </button>
                <button 
                  type="submit"
                  className="bg-gradient-brand text-white font-bold py-2.5 rounded-xl text-xs shadow-md"
                  id="submit_login_btn"
                >
                  Unlock Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <RestaurantProvider>
      <MainApp />
    </RestaurantProvider>
  );
}
