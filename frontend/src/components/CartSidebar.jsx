import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, CheckCircle, Tag, TicketPercent, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import API from '../api'; 

const CartSidebar = ({ isOpen, onClose, cartItems, clearCart }) => {
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState("");
    const [newOrderId, setNewOrderId] = useState(null);
    const [paidAmount, setPaidAmount] = useState(0); // Day 39: State to freeze price after clearCart
    
    const [couponInput, setCouponInput] = useState("");
    const [appliedOffer, setAppliedOffer] = useState(null);

    // FIX: Changed initial value from 10 to 0 to prevent extra ₹10 charge
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price || 250) * item.quantity, 0);
    const discountAmount = appliedOffer ? (subtotal * appliedOffer.discountPercentage) / 100 : 0;
    const finalTotal = subtotal - discountAmount;

    const handleApplyCoupon = () => {
        if (!couponInput) return;
        const availableOffers = cartItems[0]?.restaurantOffers || [];
        const foundOffer = availableOffers.find(o => o.offerCode === couponInput.toUpperCase());

        if (foundOffer) {
            setAppliedOffer(foundOffer);
            alert(`Success: ${foundOffer.offerCode} applied!`);
        } else {
            alert("Invalid Coupon Code");
            setAppliedOffer(null);
        }
    };

    const handlePlaceOrder = async () => {
        if (cartItems.length === 0) return;
        setIsProcessing(true);
        try {
            const orderData = {
                restaurantId: Number(cartItems[0].restaurantId), 
                items: cartItems.map(item => ({
                    itemName: item.name,
                    quantity: item.quantity,
                    price: Number(item.price || 250)
                })),
                couponCode: appliedOffer?.offerCode || "",
                discountPercentage: appliedOffer?.discountPercentage || 0,
                totalAmount: finalTotal // Ensuring backend gets the correct price
            };

            // 1. Place Order
            const orderRes = await API.post('/orders/place', orderData);
            const createdOrder = orderRes.data;
            setNewOrderId(createdOrder.id);

            // 2. Process Payment
            const paymentData = {
                orderId: createdOrder.id,
                amount: finalTotal 
            };

            const paymentRes = await API.post('/payments/process', paymentData);

            if (paymentRes.status === 200) {
                setPaidAmount(finalTotal); // Day 39: Save price before clearing cart items
                setTransactionId(paymentRes.data.transactionId);
                setOrderSuccess(true);
                
                if(clearCart) clearCart(); 
            }
        } catch (err) {
            console.error("Transaction Failed:", err);
            alert(err.response?.data?.message || "Order Failed! Check logs.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleGoToTracking = () => {
        onClose();
        navigate(`/track/${newOrderId}`);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
                    <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 p-6 flex flex-col">
                        
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <ShoppingBag className="text-red-500" /> Checkout
                            </h2>
                            <X onClick={onClose} className="cursor-pointer hover:rotate-90 transition-transform" />
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {orderSuccess ? (
                                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                                    className="flex flex-col items-center justify-center h-full text-center p-4">
                                    <CheckCircle size={80} className="text-green-500 mb-4" />
                                    <h3 className="text-2xl font-bold text-gray-800">Order Confirmed!</h3>
                                    <p className="text-gray-500 mt-2 font-mono text-[10px]">TXN: {transactionId}</p>
                                    
                                    {/* Day 39 FIX: Using paidAmount instead of finalTotal so it doesn't reset */}
                                    <p className="text-blue-600 font-bold mt-4 text-xl">Total Paid: ₹{paidAmount}</p>
                                    
                                    <button 
                                        onClick={handleGoToTracking}
                                        className="mt-8 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg"
                                    >
                                        <MapPin size={20} /> Track My Delivery
                                    </button>
                                </motion.div>
                            ) : cartItems.length === 0 ? (
                                <div className="text-center mt-20 text-gray-400 font-medium">Your cart is empty</div>
                            ) : (
                                <>
                                    {cartItems.map(item => (
                                        <div key={item.id} className="flex justify-between items-center mb-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                            <div>
                                                <p className="font-bold text-sm text-gray-800">{item.name}</p>
                                                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="font-bold text-gray-700 text-sm">₹{item.quantity * (item.price || 250)}</p>
                                        </div>
                                    ))}

                                    <div className="mt-6 bg-red-50 p-4 rounded-2xl border border-red-100">
                                        <div className="flex items-center gap-2 mb-3 text-red-600">
                                            <TicketPercent size={18} />
                                            <span className="text-sm font-bold tracking-tight">Apply Coupon</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <input 
                                                className="flex-1 border border-red-100 rounded-lg p-2 text-sm uppercase font-bold focus:ring-2 focus:ring-red-500 outline-none" 
                                                placeholder="Enter Code" 
                                                value={couponInput}
                                                onChange={(e) => setCouponInput(e.target.value)}
                                            />
                                            <button onClick={handleApplyCoupon} className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-600 transition shadow-sm">Apply</button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {!orderSuccess && cartItems.length > 0 && (
                            <div className="mt-auto border-t border-gray-100 pt-6">
                                <div className="space-y-2 mb-6">
                                    <div className="flex justify-between text-gray-500 font-medium">
                                        <span>Subtotal</span><span>₹{subtotal}</span>
                                    </div>
                                    {appliedOffer && (
                                        <div className="flex justify-between text-green-600 text-sm font-bold">
                                            <span>Discount ({appliedOffer.discountPercentage}%)</span><span>-₹{discountAmount}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-2xl font-black pt-2 border-t border-gray-100 text-gray-800 tracking-tighter">
                                        <span>Total</span><span>₹{finalTotal}</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={handlePlaceOrder}
                                    disabled={isProcessing}
                                    className={`w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 shadow-md
                                        ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white shadow-green-100'}`}
                                >
                                    {isProcessing ? "Processing..." : `Pay ₹${finalTotal}`}
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartSidebar;