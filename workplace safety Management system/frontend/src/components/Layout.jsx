import React, { useContext, useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  CheckSquare, 
  FileText, 
  LogOut,
  ShieldAlert,
  BookOpen,
  Bell,
  Wifi,
  WifiOff,
  User,
  Settings,
  ChevronDown
} from 'lucide-react';
import clsx from 'clsx';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Incidents', path: '/incidents', icon: AlertTriangle },
    { name: 'Actions', path: '/actions', icon: CheckSquare },
    { name: 'Guidelines', path: '/guidelines', icon: BookOpen },
  ];

  if (user?.role === 'admin' || user?.role === 'supervisor') {
    navItems.push({ name: 'Reports', path: '/reports', icon: FileText });
  }

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: ShieldAlert });
  }

  const mockNotifications = [
    { id: 1, text: 'New incident reported in Warehouse', time: '2 mins ago', type: 'incident' },
    { id: 2, text: 'Action item due tomorrow: Corridors check', time: '1 hour ago', type: 'action' },
    { id: 3, text: 'Monthly Safety Audit is now available', time: '3 hours ago', type: 'report' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm z-30">
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <div className="bg-primary-600 p-1.5 rounded-lg mr-3">
            <ShieldAlert className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-black text-gray-900 tracking-tighter uppercase italic">SafetyPro</span>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">Main Menu</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={clsx(
                  isActive 
                    ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' 
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900',
                  'flex items-center px-3 py-3 text-sm font-bold rounded-xl transition-all duration-200 group'
                )}
              >
                <Icon className={clsx(
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-900',
                  'mr-3 h-5 w-5 flex-shrink-0 transition-colors'
                )} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <button
            onClick={handleLogout}
            className="flex w-full items-center px-4 py-3 text-sm font-bold text-red-500 rounded-xl hover:bg-red-50 transition-all group"
          >
            <LogOut className="mr-3 h-5 w-5 text-red-400 group-hover:text-red-600 transition-colors" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-gray-50/50">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 z-20">
          <div className="flex items-center">
            <h1 className="text-lg font-black text-gray-900 capitalize tracking-tight">
              {location.pathname.split('/')[1] || 'Dashboard'}
            </h1>
            <div className="ml-4 h-4 w-[1px] bg-gray-200"></div>
            <div className={`ml-4 flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${isOnline ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
              {isOnline ? <Wifi className="w-3 h-3 mr-1" /> : <WifiOff className="w-3 h-3 mr-1" />}
              {isOnline ? 'Online' : 'Offline Mode'}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all relative"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">3</span>
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 py-4 z-50">
                  <div className="px-6 pb-3 border-b border-gray-50 flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest">Alerts</h3>
                    <button className="text-[10px] font-bold text-primary-600">Mark all as read</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {mockNotifications.map(notif => (
                      <div key={notif.id} className="px-6 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 cursor-pointer">
                        <p className="text-sm font-bold text-gray-900 leading-tight">{notif.text}</p>
                        <p className="text-xs text-gray-400 mt-1 flex items-center">
                          <Clock className="w-3 h-3 mr-1" /> {notif.time}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="px-6 pt-3 text-center">
                    <button className="text-xs font-bold text-gray-500 hover:text-gray-900">View All Notifications</button>
                  </div>
                </div>
              )}
            </div>

            <div className="h-8 w-[1px] bg-gray-200"></div>

            {/* User Profile */}
            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 p-1.5 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100"
              >
                <div className="h-8 w-8 rounded-xl bg-gray-900 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-gray-200 uppercase">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-black text-gray-900 leading-none">{user?.name}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1">{user?.role}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-3xl shadow-2xl border border-gray-100 py-3 z-50 overflow-hidden">
                  <div className="px-6 py-3 border-b border-gray-50">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Account</p>
                  </div>
                  <button className="flex w-full items-center px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    <User className="w-4 h-4 mr-3 text-gray-400" /> My Profile
                  </button>
                  <button className="flex w-full items-center px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    <Settings className="w-4 h-4 mr-3 text-gray-400" /> Settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
