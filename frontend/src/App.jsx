import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/Layout';
import { AuthContext } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PostInternship from './pages/PostInternship';
import PostPlacement from './pages/PostPlacement';
import MyOpportunities from './pages/MyOpportunities';
import Applications from './pages/Applications';
import Shortlisted from './pages/Shortlisted';
import CompanyProfile from './pages/CompanyProfile';
import Notifications from './pages/Notifications';

const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  return children;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="post-internship" element={<PostInternship />} />
          <Route path="post-placement" element={<PostPlacement />} />
          <Route path="my-opportunities" element={<MyOpportunities />} />
          <Route path="applications" element={<Applications />} />
          <Route path="shortlisted" element={<Shortlisted />} />
          <Route path="profile" element={<CompanyProfile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
