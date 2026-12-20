import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
    LogOut, Home, Trophy, Star, Search, ChevronRight, GraduationCap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import samsLogoSmall from '../../assets/SAMS LOGO SMALL.svg';

const NAV_ITEMS = [
    { id: 'home', label: 'Dashboard', icon: Home, path: '/student' },
    { id: 'results', label: 'KTU Results', icon: Trophy, path: '/student/results' },
    { id: 'activity-points', label: 'Activity Points', icon: Star, path: '/student/activity-points' },
];

const StudentHome = () => {
    const { logout } = useAuth();
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get('/student/me');
                setProfile(res.data);
            } catch (err) {
                console.error(err);
                setError('Failed to load profile. Please make sure the backend server is running.');
            }
        };
        fetchProfile();
    }, []);

    if (error) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-gray-50 text-red-600 p-6 font-sans">
                <p className="font-semibold mb-4">{error}</p>
                <button
                    onClick={logout}
                    className="px-4 py-2 bg-black text-white rounded-[8px] hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                    Log Out & Return to Login
                </button>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="h-screen flex items-center justify-center bg-[#f9fafb] text-[#616161] font-medium animate-pulse font-sans">
                Loading Profile...
            </div>
        );
    }

    const nameInitial = (profile.name || 'S')[0].toUpperCase();

    return (
        <div className="flex h-screen bg-white font-sans overflow-hidden">

            {/* ── Desktop Sidebar ── */}
            <aside className="w-[180px] shrink-0 h-full flex-col border-r border-[#d0d3d9] bg-white z-10 hidden md:flex">
                {/* Logo */}
                <div className="px-4 py-6 h-[85px] flex items-center justify-start overflow-hidden">
                    <img src={samsLogoSmall} alt="SAMS Logo" className="w-[120px] object-contain" />
                </div>

                {/* Search bar (decorative, same as admin/teacher) */}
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

                {/* Nav links */}
                <nav className="flex flex-col px-4 gap-2 flex-1 mt-4">
                    {NAV_ITEMS.map((item) => {
                        const isActive = item.id === 'home';
                        return (
                            <button
                                key={item.id}
                                onClick={() => navigate(item.path)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-[8px] text-sm transition-colors w-full text-left ${isActive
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

                {/* Logout */}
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
                                <p className="text-sm font-semibold text-black leading-tight">{profile.name}</p>
                                <p className="text-xs text-[#616161] capitalize">{profile.role || 'Student'}</p>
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
                    <div className="max-w-5xl mx-auto space-y-6">

                        {/* Profile Summary Card */}
                        <div className="bg-white border border-[#d0d3d9] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="h-14 w-14 rounded-full bg-black text-white flex items-center justify-center font-bold text-xl shrink-0">
                                    {nameInitial}
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-[#616161] uppercase tracking-wider">Welcome back</p>
                                    <h2 className="text-xl font-bold text-black">{profile.name}</h2>
                                    <p className="text-sm text-[#616161] font-mono mt-0.5">
                                        {profile.registerId || profile.admissionNo || 'N/A'}
                                        {profile.batch?.branch ? ` • ${profile.batch.branch}` : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 self-start sm:self-center">
                                <span className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs font-semibold">
                                    Active
                                </span>
                            </div>
                        </div>

                        {/* Quick Access */}
                        <div>
                            <h3 className="text-sm font-semibold text-[#616161] uppercase tracking-wider mb-3">Quick Access</h3>
                            <div className="grid grid-cols-2 gap-4 max-w-md">
                                <button
                                    onClick={() => navigate('/student/results')}
                                    className="bg-white border border-[#d0d3d9] rounded-xl p-5 aspect-square flex flex-col items-center justify-center gap-3 hover:border-black transition-colors text-center group"
                                >
                                    <div className="h-12 w-12 rounded-[8px] bg-gray-100 text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                                        <Trophy size={22} />
                                    </div>
                                    <p className="font-semibold text-black text-sm">KTU Results</p>
                                </button>

                                <button
                                    onClick={() => navigate('/student/activity-points')}
                                    className="bg-white border border-[#d0d3d9] rounded-xl p-5 aspect-square flex flex-col items-center justify-center gap-3 hover:border-black transition-colors text-center group"
                                >
                                    <div className="h-12 w-12 rounded-[8px] bg-gray-100 text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                                        <Star size={22} />
                                    </div>
                                    <p className="font-semibold text-black text-sm">Activity Points</p>
                                </button>
                            </div>
                        </div>

                        {/* Student Details */}
                        <div className="bg-white border border-[#d0d3d9] rounded-xl divide-y divide-[#d0d3d9]">
                            <div className="px-6 py-4">
                                <h3 className="text-sm font-semibold text-black">Student Details</h3>
                            </div>
                            <div className="px-6 py-4 flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#616161] uppercase">Register ID</span>
                                <span className="text-sm font-medium text-black font-mono">{profile.registerId || 'N/A'}</span>
                            </div>
                            <div className="px-6 py-4 flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#616161] uppercase">Email Address</span>
                                <span className="text-sm font-medium text-black">{profile.email || 'Not Provided'}</span>
                            </div>
                            <div className="px-6 py-4 flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#616161] uppercase">Role</span>
                                <span className="text-sm font-medium text-black capitalize">{profile.role}</span>
                            </div>
                        </div>

                    </div>
                </main>
            </div>

            {/* ── Mobile Bottom Nav ── */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#d0d3d9] flex justify-around py-2 z-20">
                {NAV_ITEMS.map((item) => {
                    const isActive = item.id === 'home';
                    return (
                        <button
                            key={item.id}
                            onClick={() => navigate(item.path)}
                            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-medium ${isActive ? 'text-black font-semibold' : 'text-[#616161]'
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

export default StudentHome;
