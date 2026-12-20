import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Home, Trophy, Star, Search, GraduationCap } from 'lucide-react';
import samsLogoSmall from '../../assets/SAMS LOGO SMALL.svg';

const NAV_ITEMS = [
    { id: 'home',            label: 'Dashboard',       icon: Home,   path: '/student' },
    { id: 'results',         label: 'KTU Results',     icon: Trophy, path: '/student/results' },
    { id: 'activity-points', label: 'Activity Points', icon: Star,   path: '/student/activity-points' },
];

const StudentLayout = ({ title = 'SAMS', children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const isItemActive = (path) => {
        if (path === '/student') return location.pathname === '/student' || location.pathname === '/student/';
        return location.pathname.startsWith(path);
    };

    const nameInitial = (user?.name || 'S')[0].toUpperCase();

    return (
        <div className="flex h-screen bg-white font-sans overflow-hidden">

            {/* ── Desktop Sidebar ── */}
            <aside className="w-[180px] shrink-0 h-full flex-col border-r border-[#d0d3d9] bg-white z-10 hidden md:flex">
                <div className="px-4 py-6 h-[85px] flex items-center justify-start overflow-hidden">
                    <img src={samsLogoSmall} alt="SAMS Logo" className="w-[120px] object-contain" />
                </div>

                <div className="px-4 py-2">
                    <div className="bg-white border border-[#9c9c9c] flex gap-2 h-11 items-center px-4 rounded-[56px]">
                        <Search size={16} className="text-[#9c9c9c] shrink-0" />
                        <input
                            type="text"
                            placeholder="Search here..."
                            className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder-[#9c9c9c]"
                            disabled
                        />
                    </div>
                </div>

                <nav className="flex flex-col px-4 gap-2 flex-1 mt-4">
                    {NAV_ITEMS.map((item) => {
                        const active = isItemActive(item.path);
                        return (
                            <button
                                key={item.id}
                                onClick={() => navigate(item.path)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-[8px] text-sm transition-colors w-full text-left ${
                                    active
                                        ? 'bg-black text-white font-semibold'
                                        : 'text-[#616161] font-medium hover:bg-gray-100'
                                }`}
                            >
                                <item.icon size={18} className="shrink-0" />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-[#d0d3d9]">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 rounded-[8px] text-sm font-medium text-[#616161] hover:bg-red-50 hover:text-red-600 transition-colors w-full text-left"
                    >
                        <LogOut size={18} className="shrink-0" />
                        <span>Log out</span>
                    </button>
                </div>
            </aside>

            {/* ── Main Area ── */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">

                {/* Top Header */}
                <header className="h-[85px] shrink-0 border-b border-[#d0d3d9] bg-white px-6 md:px-10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <GraduationCap size={22} className="text-black md:hidden" />
                        <h1 className="text-2xl font-bold text-black tracking-tight">SAMS</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">
                                {nameInitial}
                            </div>
                            <div className="hidden sm:block text-left">
                                <p className="text-sm font-semibold text-black leading-tight">{user?.name || 'Student'}</p>
                                <p className="text-xs text-[#616161] capitalize">{user?.role || 'Student'}</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="md:hidden p-2 rounded-[8px] text-[#616161] hover:bg-gray-100"
                            title="Log out"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto bg-[#f9fafb] p-6 md:p-10 pb-24 md:pb-10">
                    <div className="max-w-5xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>

            {/* ── Mobile Bottom Nav ── */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#d0d3d9] flex justify-around py-2 z-20">
                {NAV_ITEMS.map((item) => {
                    const active = isItemActive(item.path);
                    return (
                        <button
                            key={item.id}
                            onClick={() => navigate(item.path)}
                            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-medium ${
                                active ? 'text-black font-semibold' : 'text-[#616161]'
                            }`}
                        >
                            <item.icon size={18} />
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};

export default StudentLayout;
