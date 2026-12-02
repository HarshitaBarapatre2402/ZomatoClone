import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDeliveryStatus } from '../api';
import { MapPin, Phone, Clock, ArrowLeft, Loader2, Navigation, CheckCircle2 } from 'lucide-react';

const TrackingPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStatus = async () => {
        try {
            const response = await getDeliveryStatus(orderId);
            if (response.data) {
                setDelivery(response.data);
            }
        } catch (err) {
            // Keep existing warns for debugging microservice handshake
            console.warn("Delivery record not found. Still in restaurant preparation.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        // Poll every 5 seconds. If the order is DELIVERED, we can stop polling.
        const interval = setInterval(() => {
            if (delivery?.deliveryStatus !== 'DELIVERED') {
                fetchStatus();
            }
        }, 5000); 

        return () => clearInterval(interval);
    }, [orderId, delivery?.deliveryStatus]);

    const getProgressWidth = (status) => {
        switch (status) {
            case 'PENDING': return '10%';
            case 'CONFIRMED': return '20%';
            case 'PREPARING': return '30%';
            case 'SEARCHING_FOR_DRIVER': return '40%';
            case 'ASSIGNED': return '60%';
            case 'PICKED_UP': return '85%';
            case 'DELIVERED': return '100%';
            default: return '5%';
        }
    };

    const getStatusMessage = (status) => {
        switch (status) {
            case 'PENDING': return 'Order placed successfully';
            case 'CONFIRMED': return 'Restaurant has accepted your order';
            case 'PREPARING': return 'Chef is preparing your meal';
            case 'SEARCHING_FOR_DRIVER': return 'Looking for a delivery hero...';
            case 'ASSIGNED': return 'Partner is at the restaurant';
            case 'PICKED_UP': return 'Food is on the way!';
            case 'DELIVERED': return 'Enjoy your meal!';
            default: return 'Getting things ready...';
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-white">
                <Loader2 className="animate-spin text-red-500" size={48} />
                <p className="mt-4 text-gray-500 font-medium tracking-tight">Syncing with Delivery Service...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-lg mx-auto">
                <button 
                    onClick={() => navigate(-1)} 
                    className="flex items-center gap-2 text-gray-500 mb-6 hover:text-black transition-all font-semibold text-sm"
                >
                    <ArrowLeft size={18} /> Back
                </button>

                <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
                    {/* Header: Dynamic Color based on Status */}
                    <div className={`${delivery?.deliveryStatus === 'DELIVERED' ? 'bg-green-600' : 'bg-black'} p-8 text-white transition-colors duration-500`}>
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-black italic tracking-tighter">ORDER #{orderId}</h2>
                                <p className="opacity-60 text-xs font-bold uppercase mt-1">Nagpur Delivery Hub</p>
                            </div>
                            {delivery?.deliveryStatus === 'DELIVERED' ? (
                                <CheckCircle2 className="text-white animate-bounce" size={40} />
                            ) : (
                                <Navigation className="text-red-500 animate-pulse" size={32} />
                            )}
                        </div>
                    </div>

                    <div className="p-8">
                        {delivery ? (
                            <div className="space-y-10">
                                {/* Status Header */}
                                <div className="text-center">
                                    <div className="inline-block bg-red-50 text-red-600 px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                                        {delivery.deliveryStatus.replace(/_/g, ' ')}
                                    </div>
                                    <h3 className="text-2xl font-extrabold text-gray-900 leading-tight">
                                        {getStatusMessage(delivery.deliveryStatus)}
                                    </h3>
                                </div>

                                {/* Progress Bar */}
                                <div className="relative pt-1">
                                    <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-gray-100 border border-gray-50">
                                        <div 
                                            style={{ width: getProgressWidth(delivery.deliveryStatus) }}
                                            className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-1000 ease-in-out ${
                                                delivery.deliveryStatus === 'DELIVERED' ? 'bg-green-500' : 'bg-red-500'
                                            }`}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between text-[9px] font-black text-gray-400 uppercase tracking-widest px-1">
                                        <span>Cooked</span>
                                        <span className={delivery.deliveryStatus === 'ASSIGNED' ? 'text-red-500' : ''}>Ready</span>
                                        <span className={delivery.deliveryStatus === 'PICKED_UP' ? 'text-red-500' : ''}>Transit</span>
                                        <span className={delivery.deliveryStatus === 'DELIVERED' ? 'text-green-500' : ''}>Eat</span>
                                    </div>
                                </div>

                                {/* Delivery Partner Info */}
                                {['ASSIGNED', 'PICKED_UP', 'DELIVERED'].includes(delivery.deliveryStatus) ? (
                                    <div className="bg-gray-50 rounded-[2rem] p-6 border border-gray-100">
                                        <div className="flex items-center gap-5">
                                            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                                                <MapPin className="text-red-500" size={28} />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Delivery Partner</p>
                                                <p className="font-bold text-gray-800 text-xl">{delivery.deliveryPartnerName}</p>
                                            </div>
                                            {delivery.deliveryStatus !== 'DELIVERED' && delivery.deliveryPartnerPhone !== 'N/A' && (
                                                <a 
                                                    href={`tel:${delivery.deliveryPartnerPhone}`} 
                                                    className="bg-green-500 p-4 rounded-2xl text-white shadow-xl hover:scale-110 active:scale-95 transition-all"
                                                >
                                                    <Phone size={22} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-red-50 p-8 rounded-[2rem] border-2 border-dashed border-red-100 text-center">
                                        <div className="flex items-center justify-center gap-3 text-red-600 font-black text-sm uppercase tracking-tighter">
                                            <span className="relative flex h-3 w-3">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
                                            </span>
                                            Waiting for assignment
                                        </div>
                                        <p className="text-xs text-red-400 mt-3 font-medium">Notify local drivers in Nagpur...</p>
                                    </div>
                                )}

                                {/* Time Information */}
                                <div className="flex items-center justify-center gap-3 text-gray-400 bg-white py-4 rounded-2xl border border-gray-100 shadow-sm">
                                    <Clock size={20} className="text-gray-300" />
                                    <span className="text-xs font-bold uppercase tracking-widest">
                                        {delivery.deliveryStatus === 'DELIVERED' 
                                            ? 'Delivered at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                            : 'Est. Delivery: ' + new Date(delivery.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                        }
                                    </span>
                                </div>
                            </div>
                        ) : (
                            /* Kitchen State */
                            <div className="py-16 text-center space-y-6">
                                <div className="text-7xl animate-pulse">👨‍🍳</div>
                                <div>
                                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Chef is Cooking!</h3>
                                    <p className="text-gray-400 text-sm mt-2 px-10 leading-relaxed font-medium">
                                        Your order is being prepared. Tracking will begin as soon as the driver is assigned.
                                    </p>
                                </div>
                                <div className="h-1.5 w-24 bg-gray-100 mx-auto rounded-full overflow-hidden">
                                    <div className="h-full bg-red-500 w-1/2 animate-infinite-scroll"></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                
                <p className="text-center mt-10 text-gray-300 text-[10px] font-bold uppercase tracking-[0.3em]">
                    Microservices Delivery Engine v1.0
                </p>
            </div>
        </div>
    );
};

export default TrackingPage;