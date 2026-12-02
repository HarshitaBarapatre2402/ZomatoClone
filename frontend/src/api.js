import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:8080',
    headers: {
        'Content-Type': 'application/json' 
    }
});

// In your api service file
export const getDeliveryStatus = (orderId) => {
    return API.get(`/delivery/order/${orderId}`);
};

// Add a request interceptor
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
export default API;