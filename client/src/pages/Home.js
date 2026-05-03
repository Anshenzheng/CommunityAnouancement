import React, { useState, useEffect } from 'react';
import { announcementApi } from '../services/api';
import AnnouncementCard from '../components/AnnouncementCard';

const Home = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    fetchCategories();
    fetchAnnouncements();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await announcementApi.getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('获取分类失败:', error);
    }
  };

  const fetchAnnouncements = async (params = {}) => {
    setLoading(true);
    try {
      const response = await announcementApi.getAll(params);
      setAnnouncements(response.data);
    } catch (error) {
      console.error('获取公告失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = () => {
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.start_date) params.start_date = filters.start_date;
    if (filters.end_date) params.end_date = filters.end_date;
    fetchAnnouncements(params);
  };

  const handleReset = () => {
    setFilters({ category: '', start_date: '', end_date: '' });
    fetchAnnouncements();
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">小区公告通知</h1>
          <p className="page-subtitle">及时了解小区最新动态，查看历史公告记录</p>
        </div>

        <div className="filter-bar">
          <div className="filter-row">
            <div className="filter-item">
              <label className="form-label">公告分类</label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="form-input form-select"
              >
                <option value="">全部分类</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="filter-item">
              <label className="form-label">开始日期</label>
              <input
                type="date"
                name="start_date"
                value={filters.start_date}
                onChange={handleFilterChange}
                className="form-input"
              />
            </div>
            <div className="filter-item">
              <label className="form-label">结束日期</label>
              <input
                type="date"
                name="end_date"
                value={filters.end_date}
                onChange={handleFilterChange}
                className="form-input"
              />
            </div>
            <div className="filter-actions">
              <button className="btn btn-primary" onClick={handleSearch}>
                搜索
              </button>
              <button className="btn btn-secondary" onClick={handleReset}>
                重置
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : announcements.length > 0 ? (
          <div className="grid grid-3">
            {announcements.map(announcement => (
              <AnnouncementCard key={announcement.id} announcement={announcement} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">📋</div>
            <h3>暂无公告</h3>
            <p>当前没有符合条件的公告内容</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
