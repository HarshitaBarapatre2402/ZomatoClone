import React, { useState, useEffect } from 'react';
import { Users, Store, ShoppingBag, ShieldCheck, TrendingUp, ShieldAlert, ClipboardList, Bike } from 'lucide-react';
import API from '../api';

const AdminDashboard = () => {
    // Tab State Management (Day 44 + Driver Tab)
    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'drivers', 'logs'
    
    // Core Dynamic States
    const [stats, setStats] = useState({ users: 0, restaurants: 0, pending: 0, drivers: 0, revenue: "₹4.2L" });
    const [pendingRestaurants, setPendingRestaurants] = useState([]);
    const [allRestaurants, setAllRestaurants] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [allDrivers, setAllDrivers] = useState([]); // New state for delivery drivers
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Consolidated Data Fetch Loop
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            
            // 1. Fetch Restaurant Service Data
            const allRes = await API.get('/api/admin/restaurants/all');
            setAllRestaurants(allRes.data);

            const pendingRes = await API.get('/api/admin/restaurants/pending');
            setPendingRestaurants(pendingRes.data);

            // 2. Fetch Auth Service User Data
            const userRes = await API.get('/api/admin/users/all');
            setAllUsers(userRes.data);

            // 3. Fetch Delivery Driver Data from Auth Service (New Endpoint)
            const driverRes = await API.get('/api/admin/drivers/all');
            setAllDrivers(driverRes.data);

            // 4. Fetch Restaurant Service Audit Logs
            const logRes = await API.get('/api/admin/restaurants/logs');
            setAuditLogs(logRes.data);

            // 5. Compute Metrics Dynamically
            setStats({
                users: userRes.data.length,
                restaurants: allRes.data.length,
                pending: pendingRes.data.length,
                drivers: driverRes.data.length, // Dynamic metric update
                revenue: "4.2L" 
            });
        } catch (err) {
            console.error("Error reading platform metrics across microservices:", err);
        } finally {
            setLoading(false);
        }
    };

    // Trigger re-fetch when active tab changes to guarantee data fresh values
    useEffect(() => {
        fetchDashboardData();
    }, [activeTab]);

    // Handler: Verify Merchant Application
    const handleVerify = async (id) => {
        try {
            await API.put(`/api/admin/restaurants/${id}/verify`);
            alert("Merchant profile verified and approved successfully!");
            fetchDashboardData(); 
        } catch (err) {
            alert("Action rejected: Verification failure.");
            console.error(err);
        }
    };

    // Handler: Toggle User Ban Status
    const handleToggleUser = async (uuid) => {
        try {
            await API.put(`/api/admin/users/${uuid}/toggle-status`);
            alert("User profile authorization state modified!");
            fetchDashboardData(); 
        } catch (err) {
            alert("Failed to modify target user access configuration rules.");
            console.error(err);
        }
    };

    // Handler: Toggle Driver Verification (New Operational Method)
    const handleToggleDriver = async (id) => {
        try {
            await API.put(`/api/admin/drivers/${id}/verify`);
            alert("Driver verification toggled successfully!");
            fetchDashboardData();
        } catch (err) {
            alert("Failed to modify driver account status.");
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <p className="text-gray-500 font-bold tracking-widest animate-pulse">LOADING CORES ENGINE...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar Navigation Panel */}
            <aside className="w-64 bg-gray-900 text-white p-6 space-y-8 flex-shrink-0">
                <h2 className="text-2xl font-black tracking-tighter text-red-500">ADMIN CORE</h2>
                <nav className="space-y-4">
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Platform Controls</div>
                    <button 
                        onClick={() => setActiveTab('overview')}
                        className={`flex items-center gap-3 text-sm font-bold w-full text-left p-2 rounded-xl transition-all ${activeTab === 'overview' ? 'bg-red-500 text-white' : 'hover:text-red-400'}`}
                    >
                        <Store size={18}/> Restaurants
                    </button>
                    <button 
                        onClick={() => setActiveTab('users')}
                        className={`flex items-center gap-3 text-sm font-bold w-full text-left p-2 rounded-xl transition-all ${activeTab === 'users' ? 'bg-red-500 text-white' : 'hover:text-red-400'}`}
                    >
                        <Users size={18}/> User Base
                    </button>
                    <button 
                        onClick={() => setActiveTab('drivers')}
                        className={`flex items-center gap-3 text-sm font-bold w-full text-left p-2 rounded-xl transition-all ${activeTab === 'drivers' ? 'bg-red-500 text-white' : 'hover:text-red-400'}`}
                    >
                        <Bike size={18}/> Delivery Fleet
                    </button>
                    <button 
                        onClick={() => setActiveTab('logs')}
                        className={`flex items-center gap-3 text-sm font-bold w-full text-left p-2 rounded-xl transition-all ${activeTab === 'logs' ? 'bg-red-500 text-white' : 'hover:text-red-400'}`}
                    >
                        <ClipboardList size={18}/> Audit Logs
                    </button>
                </nav>
            </aside>

            {/* Main Application Container Workspace */}
            <main className="flex-grow p-10 space-y-10 overflow-y-auto">
                <header>
                    <h1 className="text-4xl font-black text-gray-800 tracking-tight uppercase">SYSTEM CONTROL PANEL</h1>
                    <p className="text-gray-400 font-medium uppercase text-xs tracking-widest">Governance & Operations Module</p>
                </header>

                {/* System Metrics Grid Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {[
                        { label: 'Total Accounts', value: stats.users, icon: <Users/>, color: 'blue' },
                        { label: 'Active Stores', value: stats.restaurants, icon: <Store/>, color: 'red' },
                        { label: 'Awaiting Actions', value: stats.pending, icon: <ShieldAlert/>, color: 'orange' },
                        { label: 'Active Fleet', value: stats.drivers, icon: <Bike/>, color: 'green' },
                        { label: 'Gross Margins', value: `₹${stats.revenue}`, icon: <TrendingUp/>, color: 'purple' },
                    ].map((s, i) => (
                        <div key={i} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                            <div className={`text-${s.color}-500 mb-2`}>{s.icon}</div>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{s.label}</p>
                            <h3 className="text-2xl font-black text-gray-800">{s.value}</h3>
                        </div>
                    ))}
                </div>

                {/* --- TAB CONDITIONAL RENDER ENGINE --- */}
                
                {/* TAB 1: RESTAURANT OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="space-y-10">
                        <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-orange-50/20">
                                <h3 className="font-black text-gray-800 uppercase tracking-tight flex items-center gap-2">
                                    <ShieldAlert className="text-orange-500" /> New Merchant Requests
                                </h3>
                                <span className="bg-orange-100 text-orange-600 text-[10px] font-black px-3 py-1 rounded-full">REQUIRES ACTION</span>
                            </div>
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <tr>
                                        <th className="px-8 py-4">Restaurant</th>
                                        <th className="px-8 py-4">Cuisine</th>
                                        <th className="px-8 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {pendingRestaurants.length === 0 ? (
                                        <tr><td colSpan="3" className="px-8 py-10 text-center text-gray-400 font-medium">All merchant queues cleared.</td></tr>
                                    ) : (
                                        pendingRestaurants.map(res => (
                                            <tr key={res.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-8 py-6">
                                                    <p className="font-bold text-gray-700">{res.name}</p>
                                                    <p className="text-xs text-gray-400">{res.ownerEmail}</p>
                                                </td>
                                                <td className="px-8 py-6 font-medium text-gray-600">{res.cuisineType}</td>
                                                <td className="px-8 py-6 text-right">
                                                    <button onClick={() => handleVerify(res.id)} className="bg-green-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-green-600">Approve</button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </section>

                        <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-8 border-b border-gray-50">
                                <h3 className="font-black text-gray-800 uppercase tracking-tight flex items-center gap-2"><Store className="text-red-500"/> System Store Registry</h3>
                            </div>
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <tr>
                                        <th className="px-8 py-4">Store Name</th>
                                        <th className="px-8 py-4">Status</th>
                                        <th className="px-8 py-4">Verification</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {allRestaurants.map(res => (
                                        <tr key={res.id} className="text-sm hover:bg-gray-50">
                                            <td className="px-8 py-4 font-bold text-gray-700">{res.name}</td>
                                            <td className="px-8 py-4">
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${res.active ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                    {res.active ? 'ACTIVE' : 'INACTIVE'}
                                                </span>
                                            </td>
                                            <td className="px-8 py-4 font-bold text-xs">
                                                {res.verified ? <span className="text-green-500">Verified</span> : <span className="text-orange-500">Unverified</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    </div>
                )}

                {/* TAB 2: USER BASE MANAGEMENT */}
                {activeTab === 'users' && (
                    <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b border-gray-50">
                            <h3 className="font-black text-gray-800 uppercase tracking-tight flex items-center gap-2"><Users className="text-blue-500"/> Platform Registered Profiles</h3>
                        </div>
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                <tr>
                                    <th className="px-8 py-4">Profile Identity</th>
                                    <th className="px-8 py-4">System Role</th>
                                    <th className="px-8 py-4">Security Rules Status</th>
                                    <th className="px-8 py-4 text-right">Operations</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {allUsers.map(user => (
                                    <tr key={user.id} className="text-sm hover:bg-gray-50">
                                        <td className="px-8 py-4">
                                            <p className="font-bold text-gray-700">{user.name}</p>
                                            <p className="text-xs text-gray-400 font-mono select-all">{user.id}</p>
                                        </td>
                                        <td className="px-8 py-4"><span className="text-xs font-mono font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded">{user.role}</span></td>
                                        <td className="px-8 py-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black ${user.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {user.enabled ? 'ACTIVE' : 'BANNED'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-4 text-right">
                                            <button 
                                                onClick={() => handleToggleUser(user.id)}
                                                className={`text-xs px-3 py-1.5 font-bold rounded-xl transition-all ${user.enabled ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                                            >
                                                {user.enabled ? "Restrict Acc" : "Lift Ban"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* TAB 3: DELIVERY FLEET MANAGEMENT (New Section) */}
                {activeTab === 'drivers' && (
                    <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b border-gray-50">
                            <h3 className="font-black text-gray-800 uppercase tracking-tight flex items-center gap-2"><Bike className="text-green-500"/> Logistics Fleet Registry</h3>
                        </div>
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                <tr>
                                    <th className="px-8 py-4">Driver Profile</th>
                                    <th className="px-8 py-4">Logistics Vehicle / License</th>
                                    <th className="px-8 py-4">Status</th>
                                    <th className="px-8 py-4 text-right">Operations</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {allDrivers.length === 0 ? (
                                    <tr><td colSpan="4" className="px-8 py-10 text-center text-gray-400 font-medium">No logistics driver files registered in the ecosystem.</td></tr>
                                ) : (
                                    allDrivers.map(driver => (
                                        <tr key={driver.id} className="text-sm hover:bg-gray-50">
                                            <td className="px-8 py-4">
                                                <p className="font-bold text-gray-700">{driver.name}</p>
                                                <p className="text-xs text-gray-400">{driver.email} | {driver.phoneNumber}</p>
                                            </td>
                                            <td className="px-8 py-4">
                                                <span className="text-xs font-mono font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded uppercase">{driver.vehicleType}</span>
                                                <p className="text-xs text-gray-400 mt-1 font-mono">{driver.licenseNumber}</p>
                                            </td>
                                            <td className="px-8 py-4">
                                                <span className={`px-2 py-1 rounded text-[10px] font-black ${driver.verified ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                                    {driver.verified ? 'VERIFIED' : 'PENDING'}
                                                </span>
                                            </td>
                                            <td className="px-8 py-4 text-right">
                                                <button 
                                                    onClick={() => handleToggleDriver(driver.id)}
                                                    className={`text-xs px-3 py-1.5 font-bold rounded-xl transition-all ${driver.verified ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                                                >
                                                    {driver.verified ? "Revoke Status" : "Verify Driver"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* TAB 4: PLATFORM AUDIT LOGS */}
                {activeTab === 'logs' && (
                    <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b border-gray-50">
                            <h3 className="font-black text-gray-800 uppercase tracking-tight flex items-center gap-2"><ClipboardList className="text-purple-500"/> Enterprise Security Audit Logs</h3>
                        </div>
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                <tr>
                                    <th className="px-8 py-4">Operator</th>
                                    <th className="px-8 py-4">OperationFootprint</th>
                                    <th className="px-8 py-4">Execution Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 font-mono text-xs">
                                {auditLogs.length === 0 ? (
                                    <tr><td colSpan="3" className="px-8 py-10 text-center text-gray-400 font-sans">No security transaction data records found.</td></tr>
                                ) : (
                                    auditLogs.map(log => (
                                        <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-8 py-4 text-gray-600 font-bold">{log.adminEmail}</td>
                                            <td className="px-8 py-4 text-gray-800">{log.actionExecuted}</td>
                                            <td className="px-8 py-4 text-gray-400">{new Date(log.timestamp).toLocaleString()}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </section>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;