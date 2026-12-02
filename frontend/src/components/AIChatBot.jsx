import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../api';

const AIChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([{ role: 'bot', text: 'Hi! I am your Nagpur Food Guide. How can I help you today?' }]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            // Updated to be identity-secure (No manual user param)
            const res = await API.get(`/ai/chat?message=${encodeURIComponent(userMsg.text)}`);
            setMessages(prev => [...prev, { role: 'bot', text: res.data }]);
        } catch (err) {
            console.error("AI Chat Error:", err);
            setMessages(prev => [...prev, { 
                role: 'bot', 
                text: "I'm having trouble connecting to my food sensors. Please try again!" 
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 100, scale: 0.5 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.5 }}
                        className="bg-white shadow-2xl rounded-2xl w-80 sm:w-96 mb-4 overflow-hidden border border-gray-100"
                    >
                        {/* Header */}
                        <div className="bg-red-500 p-4 flex justify-between items-center text-white">
                            <div className="flex items-center gap-2">
                                <Bot size={24} />
                                <span className="font-bold">Zomato AI Guide</span>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="hover:bg-red-600 rounded p-1 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Chat Body */}
                        <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gray-50">
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${
                                        m.role === 'user' ? 'bg-red-500 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'
                                    }`}>
                                        {m.text}
                                    </div>
                                </div>
                            ))}
                           {isTyping && (
                                <div className="flex gap-1 p-3 bg-white w-16 rounded-2xl shadow-sm">
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-150"></div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-3 border-t bg-white flex gap-2">
                            <input 
                                className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                                placeholder="Ask about food in Nagpur..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button onClick={handleSend} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition">
                                <Send size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="bg-red-500 text-white p-4 rounded-full shadow-lg flex items-center justify-center"
            >
                {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
            </motion.button>
        </div>
    );
};

export default AIChatBot;