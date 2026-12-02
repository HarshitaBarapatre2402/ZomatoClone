import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import { 
    Package, Clock, Hash, IndianRupee, ChevronRight, 
    AlertCircle, MapPin, Search, RotateCcw, ShoppingCart 
} from 'lucide-react'; 
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

const MyOrders = ({ addToCart }) => { // Assuming addToCart is passed as a prop or from Context
    const [orders, setOrders] = useState([]);
    const [searchTerm, setSearchTerm] = useState(""); // Day 40: Search State
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    
    const userEmail = localStorage.getItem('user_email'); 

    const fetchOrders = useCallback(async () => {
        try {
            const res = await API.get('/orders/my-orders');
            if (res.data && Array.isArray(res.data)) {
                setOrders(res.data);
            }
            setError(null);
        } catch (err) {
            console.error("API Error:", err);
            setError("Unable to load orders. Please check your connection.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // WebSocket Logic for Live Updates
    useEffect(() => {
        if (!userEmail) return;
        let stompClient = null;
        const connectWebSocket = () => {
            const socket = new SockJS('http://localhost:8080/ws-order');
            stompClient = Stomp.over(socket);
            stompClient.debug = null;
            stompClient.connect({}, (frame) => {
                const topic = `/topic/orders/${userEmail.toLowerCase().trim()}`;
                stompClient.subscribe(topic, (message) => {
                    const updatedOrder = JSON.parse(message.body);
                    setOrders(prevOrders => 
                        prevOrders.map(order => order.id === updatedOrder.id ? updatedOrder : order)
                    );
                });
            }, (err) => {
                setTimeout(connectWebSocket, 5000);
            });
        };
        connectWebSocket();
        return () => { if (stompClient && stompClient.connected) stompClient.disconnect(); };
    }, [userEmail]);

    // Day 40: Reorder Logic
    const handleReorder = (order) => {
        if (!addToCart) {
            alert("Cart functionality not linked yet!");
            return;
        }
        
        order.items.forEach(item => {
            addToCart({
                id: Date.now() + Math.random(), // Temporary unique ID for cart
                name: item.itemName,
                price: item.price,
                quantity: item.quantity,
                restaurantId: order.restaurantId,
                restaurantName: order.restaurantName
            });
        });
        
        alert(`Items from ${order.restaurantName} added to cart!`);
        navigate('/home');
    };

    // Day 40: Filter Logic
    const filteredOrders = orders.filter(order => 
        order.restaurantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toString().includes(searchTerm)
    );

    const getStatusStyle = (status) => {
        switch (status) {
            case 'CONFIRMED': return 'bg-green-100 text-green-700 border-green-200';
            case 'PREPARING': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'PENDING': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
            case 'DELIVERED': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'ASSIGNED': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
            case 'PICKED_UP': return 'bg-orange-100 text-orange-700 border-orange-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto p-6 min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <h1 className="text-3xl font-black flex items-center gap-3 tracking-tighter text-gray-800">
                    <Package className="text-red-500" size={32} /> ORDER HISTORY
                </h1>
                
                {/* Day 40: Search Bar */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text"
                        placeholder="Search by restaurant or Order ID..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all shadow-sm text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 border border-red-100 shadow-sm">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {filteredOrders.length > 0 ? (
                <div className="space-y-6">
                    {filteredOrders.map(order => (
                        <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                                            <ShoppingCart size={24} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 text-gray-400 text-[10px] font-mono uppercase tracking-widest">
                                                <Hash size={10} /> {order.id}
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 leading-tight">{order.restaurantName}</h3>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black border uppercase tracking-wider ${getStatusStyle(order.orderStatus)}`}>
                                        {order.orderStatus}
                                    </span>
                                </div>

                                <div className="bg-gray-50/50 rounded-xl p-4 mb-4">
                                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-2 tracking-widest">Order Summary</p>
                                    <div className="flex flex-wrap gap-2">
                                        {order.items?.map((item, idx) => (
                                            <span key={idx} className="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-gray-700 font-medium shadow-sm">
                                                {item.itemName} <span className="text-red-500 font-bold ml-1">x{item.quantity}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pt-2">
                                    <div className="flex flex-col">
                                        <span className="text-2xl font-black text-gray-900 flex items-center leading-none">
                                            <IndianRupee size={18} /> {order.finalAmount || order.totalAmount}
                                        </span>
                                        <span className="text-[10px] text-gray-400 mt-1 font-bold">
                                            {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                                        </span>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        {/* Dynamic Action Buttons */}
                                        {order.orderStatus === 'DELIVERED' ? (
                                            <button 
                                                onClick={() => handleReorder(order)}
                                                className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-black transition-all shadow-lg active:scale-95"
                                            >
                                                <RotateCcw size={14} /> Reorder
                                            </button>
                                        ) : order.orderStatus !== 'CANCELLED' && (
                                            <button 
                                                onClick={() => navigate(`/track/${order.id}`)}
                                                className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100 active:scale-95"
                                            >
                                                <MapPin size={14} /> Track Live
                                            </button>
                                        )}
                                        
                                        <button className="p-2.5 text-gray-400 hover:bg-gray-100 rounded-xl transition-colors">
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                    <div className="text-6xl mb-4">🔍</div>
                    <h2 className="text-xl font-bold text-gray-800">No matching orders found</h2>
                    <p className="text-gray-400 text-sm mt-1">Try searching for a different restaurant name</p>
                    {searchTerm && (
                        <button 
                            onClick={() => setSearchTerm("")}
                            className="mt-4 text-red-500 font-bold text-sm hover:underline"
                        >
                            Clear Search
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default MyOrders;