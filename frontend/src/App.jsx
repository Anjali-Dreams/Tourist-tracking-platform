import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import GuideDashboard from './pages/GuideDashboard';
import LandingPage from './pages/LandingPage';
import TouristGuide from './pages/TouristGuide';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path='/' element={<LandingPage />} />
          <Route path='/guide' element={<TouristGuide />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/admin' element={<AdminDashboard />} />
          <Route path='/guide-dashboard' element={<GuideDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
