import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Home from './components/Home';
import MyOrders from './components/MyOrders';
import PartnerDashboard from './components/PartnerDashboard';
import TrackingPage from './components/TrackingPage';
import DriverDashboard from './components/DriverDashboard';
import AdminDashboard from './components/AdminDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/my-orders" element={<MyOrders />}/>
        <Route path="/partner-dashboard" element={<PartnerDashboard />} />
        <Route path="/track/:orderId" element={<TrackingPage />} />
        <Route path="/driver/dashboard" element={<DriverDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;