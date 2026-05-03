import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div className="logo">社</div>
          <span>小区公告通知系统</span>
        </Link>

        <div className="navbar-nav">
          <Link to="/" className={`nav-link ${isActive('/')}`}>
            首页
          </Link>
          
          {user && (
            <>
              {isAdmin() && (
                <Link to="/admin" className={`nav-link ${isActive('/admin')}`}>
                  管理后台
                </Link>
              )}
              <div className="user-info">
                <span className="user-name">{user.username}</span>
                <span className="user-role">
                  {isAdmin() ? '管理员' : '业主'}
                </span>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                  退出
                </button>
              </div>
            </>
          )}
          
          {!user && (
            <Link to="/login" className="btn btn-primary">
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
