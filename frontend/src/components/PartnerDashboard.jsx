import React, { useState, useEffect } from 'react';
import { 
    Upload, Camera, Package, ChevronRight, CheckCircle, 
    Clock, AlertCircle, Store, MapPin, Utensils, DollarSign, Tag, PlusCircle, Power
} from 'lucide-react';
import API from '../api';

const PartnerDashboard = () => {
    // Identity & Onboarding States
    const [myRestaurant, setMyRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [restaurantId, setRestaurantId] = useState(localStorage.getItem('my_restaurant_id'));
    const userEmail = localStorage.getItem('user_email');

    // Onboarding Form State
    const [onboardData, setOnboardData] = useState({
        name: '',
        address: '',
        cuisineType: 'North Indian',
        contactNumber: localStorage.getItem('user_phone') || ''
    });

    // Kitchen & Management States
    const [item, setItem] = useState({ name: '', price: '', category: 'Veg', description: '' });
    const [offer, setOffer] = useState({ offerCode: '', description: '', discountPercentage: 0 });
    const [activeOrders, setActiveOrders] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);

    // 1. Unified Fetch Logic
    useEffect(() => {
        const fetchAllData = async () => {
            if (!userEmail) return;
            try {
                const res = await API.get(`/restaurants/owner/${userEmail}`);
                if (res.data && res.data.id) {
                    setMyRestaurant(res.data);
                    setRestaurantId(res.data.id);
                    localStorage.setItem('my_restaurant_id', res.data.id);
                    
                    const orderRes = await API.get(`/delivery/restaurant/${res.data.id}`);
                    const kitchenOrders = orderRes.data.filter(order => 
                        !['PICKED_UP', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'].includes(order.deliveryStatus)
                    );
                    setActiveOrders(kitchenOrders);
                }
            } catch (err) {
                console.log("Onboarding required.");
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
        const interval = setInterval(fetchAllData, 5000); 
        return () => clearInterval(interval);
    }, [userEmail]);

    // 2. NEW: Toggle Restaurant Active Status
    const toggleStoreStatus = async () => {
        try {
            // This endpoint flips the 'active' boolean in your Restaurant Entity
            const res = await API.put(`/restaurants/${restaurantId}/toggle-status`);
            setMyRestaurant(res.data); 
            alert(`Your restaurant is now ${res.data.active ? 'ONLINE' : 'OFFLINE'}`);
        } catch (err) {
            console.error(err);
            alert("Failed to update status. Check backend connection.");
        }
    };

    // 3. Action Handlers
    const handleOnboarding = async (e) => {
        e.preventDefault();
        try {
            const res = await API.post('/restaurant-partner/onboard', {
                ...onboardData,
                ownerEmail: userEmail,
                active: true // Default to open upon registration
            });
            alert("Restaurant Registered!");
            setMyRestaurant(res.data);
            setRestaurantId(res.data.id);
        } catch (err) { alert("Registration Failed. Check backend logs."); }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            await API.put(`/delivery/status/update/${orderId}`, null, {
                params: { newStatus: newStatus }
            });
        } catch (err) { console.error("Status update failed"); }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        try {
            await API.post(`/restaurant-partner/add-item/${restaurantId}`, item);
            alert("Added to Menu!");
            setItem({ name: '', price: '', category: 'Veg', description: '' });
        } catch (err) { console.error(err); }
    };

    const handleAddOffer = async (e) => {
        e.preventDefault();
        try {
            await API.post(`/restaurant-partner/add-offer/${restaurantId}`, offer);
            alert("Offer Live!");
            setOffer({ offerCode: '', description: '', discountPercentage: 0 });
        } catch (err) { console.error(err); }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) { setSelectedFile(file); setPreviewUrl(URL.createObjectURL(file)); }
    };

    if (loading) return <div className="h-screen flex items-center justify-center font-bold">Initializing Dashboard...</div>;

    if (!myRestaurant) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                    <div className="text-center mb-8">
                        <div className="bg-red-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Store className="text-red-600" size={32} />
                        </div>
                        <h2 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">Register Business</h2>
                        <p className="text-gray-500 mt-2">Link your store to your account</p>
                    </div>
                    <form onSubmit={handleOnboarding} className="space-y-4">
                        <input className="w-full border-gray-100 border p-3 rounded-xl outline-none" placeholder="Restaurant Name" required
                            onChange={(e) => setOnboardData({...onboardData, name: e.target.value})} />
                        <textarea className="w-full border-gray-100 border p-3 rounded-xl outline-none" placeholder="Business Address" required
                            onChange={(e) => setOnboardData({...onboardData, address: e.target.value})} />
                        <button type="submit" className="w-full bg-red-600 text-white font-bold py-4 rounded-2xl hover:bg-red-700 shadow-lg shadow-red-200 transition-all">
                            Launch Restaurant
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-12 bg-gray-50 min-h-screen">
            {/* Header with Toggle Switch */}
            <header className="flex flex-col md:flex-row justify-between items-center bg-white p-8 rounded-3xl shadow-sm border border-gray-100 gap-6">
                <div className="flex-grow">
                    <div className="flex items-center gap-3">
                        <h1 className="text-4xl font-black text-gray-800 tracking-tighter uppercase">{myRestaurant.name}</h1>
                        {/* Status Toggle Button */}
                        <button 
                            onClick={toggleStoreStatus}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-black text-[10px] tracking-widest transition-all ${
                                myRestaurant.active 
                                ? 'bg-green-100 text-green-600 border border-green-200' 
                                : 'bg-gray-100 text-gray-400 border border-gray-200'
                            }`}
                        >
                            <Power size={14} />
                            {myRestaurant.active ? 'STORE ONLINE' : 'STORE OFFLINE'}
                        </button>
                    </div>
                    <p className="text-gray-400 font-medium flex items-center gap-1 mt-1"><MapPin size={14}/> {myRestaurant.address}</p>
                </div>
                <div className="bg-green-50 px-6 py-4 rounded-2xl border border-green-100 min-w-[200px]">
                    <span className="text-green-600 font-black text-[10px] tracking-widest uppercase block mb-1">Today's Earnings</span>
                    <span className="text-gray-800 text-2xl font-black flex items-center"><DollarSign size={20}/> 0.00</span>
                </div>
            </header>

            {/* Kitchen Display System */}
            <section className={`space-y-6 transition-opacity duration-500 ${!myRestaurant.active ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                        <Utensils className="text-red-500"/> LIVE KITCHEN FEED
                    </h2>
                    {!myRestaurant.active && (
                        <div className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-widest bg-red-50 px-4 py-2 rounded-xl animate-pulse">
                            <AlertCircle size={16} /> Restaurant is currently offline
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeOrders.length > 0 ? activeOrders.map(order => (
                        <div key={order.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                            <div className="flex justify-between mb-4">
                                <span className="font-bold text-gray-400 font-mono text-xs">#{order.orderId}</span>
                                <span className="bg-orange-50 text-orange-600 text-[10px] px-2 py-1 rounded-lg font-black uppercase tracking-wider">{order.deliveryStatus}</span>
                            </div>
                            <div className="space-y-3">
                                {order.deliveryStatus === 'PENDING' && (
                                    <button onClick={() => updateOrderStatus(order.orderId, 'CONFIRMED')} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700">Accept Order</button>
                                )}
                                {order.deliveryStatus === 'CONFIRMED' && (
                                    <button onClick={() => updateOrderStatus(order.orderId, 'PREPARING')} className="w-full bg-yellow-500 text-white py-3 rounded-xl font-bold">Start Cooking</button>
                                )}
                                {order.deliveryStatus === 'PREPARING' && (
                                    <button onClick={() => updateOrderStatus(order.orderId, 'SEARCHING_FOR_DRIVER')} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold">Mark Ready</button>
                                )}
                            </div>
                        </div>
                    )) : <div className="col-span-full py-10 bg-white rounded-3xl border-2 border-dashed text-center text-gray-400 font-bold">No orders in queue</div>}
                </div>
            </section>

            {/* Menu & Promotions Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Branding */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                    <h3 className="font-bold flex items-center gap-2 tracking-tighter uppercase"><Camera className="text-blue-500" size={18}/> Storefront</h3>
                    <div className="h-40 bg-gray-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-200 overflow-hidden">
                        {previewUrl ? <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" /> : <Upload className="text-gray-200" size={40}/>}
                    </div>
                    <input type="file" id="file" hidden onChange={handleFileChange} />
                    <label htmlFor="file" className="block w-full text-center bg-gray-800 text-white py-3 rounded-xl font-bold cursor-pointer hover:bg-black transition-all">Choose Image</label>
                </div>

                {/* Add Item */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-red-500 flex items-center gap-2 mb-4 tracking-tighter uppercase"><PlusCircle size={18}/> New Food Item</h3>
                    <form onSubmit={handleAddItem} className="space-y-3">
                        <input className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-red-100" placeholder="Item Name" value={item.name} onChange={(e) => setItem({...item, name: e.target.value})} required />
                        <input className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-red-100" placeholder="Price" type="number" value={item.price} onChange={(e) => setItem({...item, price: e.target.value})} required />
                        <button className="w-full bg-red-500 text-white py-3 rounded-xl font-bold shadow-lg shadow-red-100 hover:bg-red-600 transition-all">Add to Menu</button>
                    </form>
                </div>

                {/* Offers */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-green-600 flex items-center gap-2 mb-4 tracking-tighter uppercase"><Tag size={18}/> New Promotion</h3>
                    <form onSubmit={handleAddOffer} className="space-y-3">
                        <input className="w-full border p-3 rounded-xl outline-none uppercase font-bold text-green-700" placeholder="OFFER50" value={offer.offerCode} onChange={(e) => setOffer({...offer, offerCode: e.target.value.toUpperCase()})} required />
                        <input className="w-full border p-3 rounded-xl outline-none" placeholder="Discount %" type="number" value={offer.discountPercentage} onChange={(e) => setOffer({...offer, discountPercentage: e.target.value})} required />
                        <button className="w-full bg-green-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-green-100 hover:bg-green-700 transition-all">Activate Offer</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PartnerDashboard;