import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Briefcase, ArrowRight, LogIn } from 'lucide-react';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phoneNumber: '',
        role: 'ROLE_CUSTOMER'
    });
    
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        const endpoint = isLogin ? '/auth/login' : '/auth/register';
        
        try {
            const response = await API.post(endpoint, formData);
            
            if (isLogin) {
                // Destructure the master-tier AuthResponse
                const { token, email, role, name, phoneNumber } = response.data;
                
                localStorage.setItem('token', token);
                localStorage.setItem('user_email', email);
                localStorage.setItem('user_role', role);
                localStorage.setItem('user_name', name);
                localStorage.setItem('user_phone', phoneNumber);

                alert(`Welcome back, ${name}!`);
                
                // SMART REDIRECT LOGIC
                if (role === 'ROLE_ADMIN') navigate('/admin-dashboard');
                else if (role === 'ROLE_RESTAURANT') navigate('/partner-dashboard');
                else if (role === 'ROLE_DELIVERY') navigate('/driver/dashboard');
                else navigate('/home');
            } else {
                alert("Registration Successful! Please Login.");
                setIsLogin(true);
            }
        } catch (error) {
            console.error("Auth Error:", error);
            alert(error.response?.data || "Authentication Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-500 to-orange-600 p-4">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden transition-all duration-500">
                <div className="p-8">
                    <div className="text-center mb-8">
                        <h2 className="text-4xl font-black text-gray-800 tracking-tighter">
                            {isLogin ? 'WELCOME BACK' : 'JOIN THE CLUB'}
                        </h2>
                        <p className="text-gray-400 font-medium mt-2">
                            {isLogin ? 'Enter your details to start eating' : 'Choose your role and get started'}
                        </p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                        {!isLogin && (
                            <>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <input name="name" type="text" placeholder="Full Name" required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                        onChange={handleChange} />
                                </div>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <input name="phoneNumber" type="text" placeholder="Phone Number" required
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                        onChange={handleChange} />
                                </div>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <select name="role" value={formData.role}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-red-500 outline-none appearance-none transition-all"
                                        onChange={handleChange}>
                                        <option value="ROLE_CUSTOMER">I want to Order Food</option>
                                        <option value="ROLE_RESTAURANT">I am a Restaurant Owner</option>
                                        <option value="ROLE_DELIVERY">I am a Delivery Partner</option>
                                    </select>
                                </div>
                            </>
                        )}

                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                            <input name="email" type="email" placeholder="Email Address" required
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                onChange={handleChange} />
                        </div>

                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                            <input name="password" type="password" placeholder="Password" required
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                onChange={handleChange} />
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 active:scale-95 transition-all shadow-lg shadow-red-200">
                            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
                            <ArrowRight size={20} />
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <button onClick={() => setIsLogin(!isLogin)} className="text-sm font-bold text-gray-500 hover:text-red-600 transition-colors">
                            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;