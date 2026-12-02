import React, { useEffect, useState } from 'react';
import { ShoppingCart, Star, Plus, ClipboardList, Utensils, Tag, MessageSquareText, Search, Filter, XCircle, Clock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../api';
import AIChatBot from './AIChatBot';
import CartSidebar from './CartSidebar';
import ReviewModal from './ReviewModal';

const Home = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [cart, setCart] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [activeReview, setActiveReview] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCuisine, setSelectedCuisine] = useState("");
    const [minRating, setMinRating] = useState(0);

    const addToCart = (item, restaurantId, restaurantOffers) => {
        setCart((prev) => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { 
                ...item, 
                quantity: 1, 
                restaurantId: restaurantId,
                restaurantOffers: restaurantOffers 
            }];
        });
        setIsCartOpen(true); 
    };

    const clearCart = () => setCart([]);

    useEffect(() => {
        const fetchFilteredData = setTimeout(async () => {
            try {
                let query = `/restaurants?search=${searchTerm}`;
                if (selectedCuisine) query += `&cuisine=${selectedCuisine}`;
                if (minRating > 0) query += `&minRating=${minRating}`;

                const res = await API.get(query);
                
                // DAY 42 LOGIC: 
                // A restaurant must be ACTIVE (Partner choice) AND VERIFIED (Admin choice)
                // This ensures only quality, approved stores are visible to customers.
                const verifiedAndActive = res.data.filter(r => r.active === true && r.verified === true);
                setRestaurants(verifiedAndActive);
                
            } catch (err) { 
                console.error("Filtering failed", err); 
            }
        }, 400);

        return () => clearTimeout(fetchFilteredData);
    }, [searchTerm, selectedCuisine, minRating]);

    const resetFilters = () => {
        setSearchTerm("");
        setSelectedCuisine("");
        setMinRating(0);
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Navbar */}
            <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <h1 className="text-2xl font-bold text-red-500 tracking-tighter uppercase italic">Zomato Clone</h1>
                <div className="flex items-center gap-6">
                    <Link to="/my-orders" className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition font-black text-[10px] uppercase tracking-widest">
                        <ClipboardList size={18} />
                        <span className="hidden md:block">Order History</span>
                    </Link>
                    <button onClick={() => setIsCartOpen(true)} className="relative p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                        <ShoppingCart size={22} />
                        {cart.length > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] rounded-full h-5 w-5 flex items-center justify-center font-black shadow-md">
                                {cart.reduce((sum, item) => sum + item.quantity, 0)}
                            </span>
                        )}
                    </button>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto p-8">
                {/* Header */}
                <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h2 className="text-5xl font-black text-gray-800 tracking-tighter uppercase">Taste of Nagpur</h2>
                        <p className="text-gray-400 font-medium mt-2">Verified quality meals delivered to your door</p>
                    </div>
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-4 text-gray-300" size={20} />
                        <input 
                            type="text"
                            placeholder="Search dishes or restaurants..."
                            className="w-full pl-12 pr-4 py-4 rounded-3xl border border-gray-100 focus:ring-4 focus:ring-red-50 outline-none transition-all shadow-sm font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </header>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3 mb-12">
                    <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl text-gray-400 border border-gray-100 shadow-sm">
                        <Filter size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Quick Filters</span>
                    </div>

                    <button 
                        onClick={() => setMinRating(minRating === 4 ? 0 : 4)}
                        className={`px-6 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${minRating === 4 ? 'bg-red-600 text-white border-red-600 shadow-lg' : 'bg-white text-gray-500 border-gray-100 hover:border-red-200'}`}
                    >
                        4.0+ <Star size={12} fill={minRating === 4 ? "white" : "none"} />
                    </button>

                    {['North Indian', 'Chinese', 'Saoji', 'South Indian'].map(cuisine => (
                        <button 
                            key={cuisine}
                            onClick={() => setSelectedCuisine(selectedCuisine === cuisine ? "" : cuisine)}
                            className={`px-6 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${selectedCuisine === cuisine ? 'bg-red-600 text-white border-red-600 shadow-lg' : 'bg-white text-gray-500 border-gray-100 hover:border-red-200'}`}
                        >
                            {cuisine}
                        </button>
                    ))}

                    {(searchTerm || selectedCuisine || minRating > 0) && (
                        <button onClick={resetFilters} className="text-red-600 text-[10px] font-black uppercase tracking-widest ml-4 flex items-center gap-1 hover:bg-red-50 px-3 py-2 rounded-lg transition-all">
                            <XCircle size={14} /> Clear
                        </button>
                    )}
                </div>
                
                {/* Restaurant Grid */}
                {restaurants.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {restaurants.map(r => (
                            <div key={r.id} className="bg-white rounded-[2.5rem] shadow-sm overflow-hidden border border-gray-100 hover:shadow-2xl hover:shadow-red-100/40 transition-all duration-500 flex flex-col relative group">
                                <div className="h-56 bg-gray-100 relative overflow-hidden">
                                    <img 
                                        src={r.imageUrl ? `http://localhost:8082${r.imageUrl}` : `https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600`} 
                                        alt={r.name} 
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                                    />
                                    
                                    {/* Verification Badge - SHOWS THE USER THIS IS SAFE */}
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl text-[9px] font-black text-blue-600 uppercase tracking-widest border border-blue-100 flex items-center gap-1">
                                        <ShieldCheck size={12} /> Zomato Verified
                                    </div>

                                    {r.offers && r.offers.length > 0 && (
                                        <div className="absolute bottom-0 left-0 bg-red-600 text-white text-[10px] font-black px-4 py-2 rounded-tr-3xl shadow-xl flex items-center gap-2 uppercase tracking-widest">
                                            <Tag size={12} />
                                            {r.offers[0].discountPercentage}% OFF
                                        </div>
                                    )}
                                </div>

                                <div className="p-7 flex-grow">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-none mb-2 uppercase italic">{r.name}</h3>
                                            <div className="flex items-center gap-2 text-gray-400 font-bold text-[9px] uppercase tracking-widest">
                                                <span>{r.cuisineType}</span>
                                                <span className="h-1 w-1 bg-gray-200 rounded-full" />
                                                <span>₹300 for one</span>
                                            </div>
                                        </div>
                                        <div className="bg-green-600 px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg shadow-green-100">
                                            <span className="text-white text-xs font-black">{r.averageRating ? r.averageRating.toFixed(1) : "0.0"}</span>
                                            <Star size={10} className="text-white fill-white" />
                                        </div>
                                    </div>

                                    <div className="space-y-3 mt-6">
                                        <div className="flex items-center gap-2 text-gray-800 font-black text-[9px] uppercase tracking-widest mb-4">
                                            <Utensils size={12} className="text-red-500" /> Signature Items
                                        </div>
                                        {r.menuItems?.slice(0, 2).map(item => (
                                            <div key={item.id} className="flex justify-between items-center group/item p-2 rounded-xl hover:bg-gray-50 transition-colors">
                                                <div>
                                                    <p className="text-sm font-bold text-gray-700">{item.name}</p>
                                                    <p className="text-xs font-black text-red-500">₹{item.price}</p>
                                                </div>
                                                <button 
                                                    onClick={() => addToCart(item, r.id, r.offers)}
                                                    className="bg-white border border-gray-100 text-red-500 h-9 w-9 flex items-center justify-center rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-90"
                                                >
                                                    <Plus size={18} strokeWidth={3} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="px-7 pb-7 mt-auto">
                                    <button onClick={() => setActiveReview(r)} className="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 rounded-2xl text-[9px] font-black text-gray-400 uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all">
                                        <MessageSquareText size={14} /> Feedbacks ({r.totalReviews || 0})
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-32 bg-white rounded-[4rem] border-4 border-dashed border-gray-50 flex flex-col items-center">
                        <Clock className="text-gray-100 mb-4" size={80} />
                        <p className="text-gray-400 text-xl font-bold uppercase tracking-tighter italic">Currently Closed or Unverified</p>
                        <p className="text-gray-300 text-sm mt-1">Check back later for newly approved restaurants.</p>
                        <button onClick={resetFilters} className="mt-8 bg-gray-900 text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-all">View All</button>
                    </div>
                )}
            </div>

            <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cartItems={cart} clearCart={clearCart} />
            <ReviewModal 
                isOpen={!!activeReview} 
                onClose={() => { setActiveReview(null); }}
                restaurantId={activeReview?.id}
                restaurantName={activeReview?.name}
            />
            <AIChatBot />
        </div>
    );
};

export default Home;