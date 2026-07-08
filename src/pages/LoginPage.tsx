import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import { isAuthenticated } from '../services/token';
import './LoginPage.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 只在首次加载时检查token
    if (location.pathname === '/login') {
      if (isAuthenticated()) {
        navigate('/timeline', { replace: true });
      }
    }
    setIsLoading(false);
  }, [navigate, location.pathname]);

  const handleLoginSuccess = () => {
    navigate('/timeline', { replace: true });
  };

  if (isLoading) {
    return null;
  }

  return (
    <div className="login-page">
      <LoginForm onSuccess={handleLoginSuccess} />
    </div>
  );
};

export default LoginPage;
