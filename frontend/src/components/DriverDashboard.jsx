import React, { useState, useEffect } from 'react';
import { Power, Package, MapPin, RefreshCcw, CheckCircle, Navigation, ChevronRight, DollarSign } from 'lucide-react';
import API from '../api'; // Switched to your configured API instance

const DriverDashboard = () => {
    // 1. DYNAMIC IDENTITY: Pulling real data from login session
    const driverName = localStorage.getItem('user_name') || 'Delivery Partner';
    const driverPhone = localStorage.getItem('user_phone') || 'Contact missing';
    const driverEmail = localStorage.getItem('user_email');

    // 2. TOGGLE DEFAULT: Set to true (Online) by default as requested
    const [isOnline, setIsOnline] = useState(true);
    const [availableOrders, setAvailableOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalEarnings, setTotalEarnings] = useState(0);

    const fetchAvailableOrders = async () => {
        if (!isOnline) return;
        try {
            const response = await API.get('/delivery/available');

            /**
             * FILTER LOGIC:
             * 1. Show orders that need a driver (SEARCHING_FOR_DRIVER)
             * 2. AND Show orders that THIS driver has already accepted
             */
            const visibleOrders = response.data.filter(order => {
                const isAvailable = order.deliveryStatus === 'SEARCHING_FOR_DRIVER';
                const isMine = (order.deliveryStatus === 'ASSIGNED' || order.deliveryStatus === 'PICKED_UP') 
                               && order.deliveryPartnerName === driverName;
                
                return (isAvailable || isMine) && order.deliveryStatus !== 'DELIVERED';
            });

            setAvailableOrders(visibleOrders);
            
            // Dummy calculation for earnings based on visible completed tasks logic
            // In a real app, Day 47 would pull this from the DB
            const completedCount = response.data.filter(o => o.deliveryPartnerName === driverName && o.deliveryStatus === 'DELIVERED').length;
            setTotalEarnings(completedCount * 45);

        } catch (error) {
            console.error("Error fetching orders:", error);
        }
    };

    useEffect(() => {
        let interval;
        if (isOnline) {
            fetchAvailableOrders();
            interval = setInterval(fetchAvailableOrders, 5000);
        } else {
            setAvailableOrders([]);
        }
        return () => clearInterval(interval);
    }, [isOnline]);

    const updateDeliveryStatus = async (deliveryId, orderId, newStatus) => {
        setLoading(true);
        try {
            let url = '';
            let params = { newStatus: newStatus };

            if (newStatus === 'ASSIGNED') {
                url = `/delivery/accept/${deliveryId}`;
                // Passing dynamic driver details to the backend
                params = { ...params, driverName: driverName, driverPhone: driverPhone };
            } else {
                url = `/delivery/status/update/${orderId}`;
            }

            await API.put(url, null, { params: params });
            
            fetchAvailableOrders(); 
        } catch (error) {
            console.error(error);
            alert("Update failed. Ensure you are authorized.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans text-gray-900">
            {/* Header Section with Earnings */}
            <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 bg-red-500 rounded-2xl flex items-center justify-center text-white font-black text-xl">
                        {driverName.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-gray-800 tracking-tighter uppercase">
                            {driverName}
                        </h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{driverEmail}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-green-50 px-6 py-3 rounded-2xl border border-green-100 text-right">
                        <span className="text-green-600 font-black text-[10px] tracking-widest uppercase block mb-1">Shift Revenue</span>
                        <span className="text-gray-800 text-2xl font-black flex items-center justify-end">
                            <DollarSign size={20} /> {totalEarnings}
                        </span>
                    </div>
                    
                    <button 
                        onClick={() => setIsOnline(!isOnline)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs tracking-widest transition-all shadow-lg ${
                            isOnline ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-500'
                        }`}
                    >
                        <Power size={16} />
                        {isOnline ? "ONLINE" : "OFFLINE"}
                    </button>
                </div>
            </header>

            {isOnline ? (
                <main className="max-w-6xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-xl font-black flex items-center gap-2 text-gray-800 uppercase tracking-tight">
                            <Package className="text-red-500" /> Active Gig Feed
                        </h2>
                        <button onClick={fetchAvailableOrders} className="p-2 bg-white rounded-xl text-gray-400 hover:text-red-500 shadow-sm border border-gray-100 transition-all">
                            <RefreshCcw size={18} />
                        </button>
                    </div>

                    {/* COMPACT GRID LAYOUT: Cards no longer take full width */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {availableOrders.length > 0 ? (
                            availableOrders.map((order) => (
                                <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                                    <div className="mb-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-lg font-mono text-[10px] font-bold">
                                                ORD-{order.orderId}
                                            </span>
                                            <span className={`text-[10px] font-black uppercase tracking-tighter ${
                                                order.deliveryStatus === 'SEARCHING_FOR_DRIVER' ? 'text-blue-500' : 'text-orange-500'
                                            }`}>
                                                {order.deliveryStatus.replace(/_/g, ' ')}
                                            </span>
                                        </div>
                                        
                                        <div className="space-y-3">
                                            <div className="flex items-start gap-3">
                                                <MapPin size={16} className="text-red-500 shrink-0 mt-1" /> 
                                                <p className="text-sm font-bold text-gray-700 leading-tight line-clamp-2">
                                                    {order.customerAddress || "Location Unknown"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-gray-50">
                                        {order.deliveryStatus === 'SEARCHING_FOR_DRIVER' && (
                                            <button 
                                                disabled={loading}
                                                onClick={() => updateDeliveryStatus(order.id, order.orderId, 'ASSIGNED')}
                                                className="w-full py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                                            >
                                                Accept <ChevronRight size={16}/>
                                            </button>
                                        )}

                                        {order.deliveryStatus === 'ASSIGNED' && (
                                            <button 
                                                disabled={loading}
                                                onClick={() => updateDeliveryStatus(order.id, order.orderId, 'PICKED_UP')}
                                                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Navigation size={16}/> Pickup
                                            </button>
                                        )}

                                        {order.deliveryStatus === 'PICKED_UP' && (
                                            <button 
                                                disabled={loading}
                                                onClick={() => updateDeliveryStatus(order.id, order.orderId, 'DELIVERED')}
                                                className="w-full py-4 bg-green-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle size={16}/> Complete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-20 bg-white rounded-[3rem] text-center border-2 border-dashed border-gray-100">
                                <div className="text-5xl mb-4 grayscale opacity-30">🚲</div>
                                <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">Searching for nearby gigs...</p>
                            </div>
                        )}
                    </div>
                </main>
            ) : (
                <div className="text-center py-32 bg-white rounded-[4rem] shadow-sm border border-gray-100 max-w-2xl mx-auto mt-10">
                    <div className="text-7xl mb-6">🛑</div>
                    <h2 className="text-3xl font-black text-gray-800 tracking-tight uppercase">You're Offline</h2>
                    <p className="text-gray-400 font-medium mt-2">Go online to start earning per delivery.</p>
                </div>
            )}
        </div>
    );
};

export default DriverDashboard;