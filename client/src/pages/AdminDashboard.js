import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { announcementApi } from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    start_date: '',
    end_date: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '小区公告',
    is_published: true,
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/');
      return;
    }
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
      const response = await announcementApi.getAdminAll(params);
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

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    setFormData({
      title: '',
      content: '',
      category: '小区公告',
      is_published: true,
    });
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      category: announcement.category,
      is_published: announcement.is_published,
    });
    setFormError('');
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title.trim() || !formData.content.trim()) {
      setFormError('标题和内容不能为空');
      return;
    }

    try {
      if (editingAnnouncement) {
        await announcementApi.update(editingAnnouncement.id, formData);
      } else {
        await announcementApi.create(formData);
      }
      setShowModal(false);
      fetchAnnouncements();
    } catch (error) {
      setFormError(error.response?.data?.error || '操作失败，请重试');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('确定要删除这条公告吗？此操作不可恢复。')) {
      return;
    }

    try {
      await announcementApi.delete(id);
      fetchAnnouncements();
    } catch (error) {
      alert('删除失败：' + (error.response?.data?.error || '未知错误'));
    }
  };

  const getCategoryClass = (category) => {
    const classMap = {
      '小区公告': 'category-小区公告',
      '停水停电': 'category-停水停电',
      '活动通知': 'category-活动通知',
      '防疫须知': 'category-防疫须知',
    };
    return classMap[category] || 'category-小区公告';
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">公告管理</h1>
            <p className="page-subtitle">管理小区公告内容，支持创建、编辑和删除操作</p>
          </div>
          <button className="btn btn-primary" onClick={openCreateModal}>
            + 发布新公告
          </button>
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

        <div className="card">
          <div className="card-body">
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : announcements.length > 0 ? (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>标题</th>
                      <th>分类</th>
                      <th>状态</th>
                      <th>发布时间</th>
                      <th>更新时间</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {announcements.map(announcement => (
                      <tr key={announcement.id}>
                        <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {announcement.title}
                        </td>
                        <td>
                          <span className={`announcement-category ${getCategoryClass(announcement.category)}`}>
                            {announcement.category}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            background: announcement.is_published ? '#d4edda' : '#fff3cd',
                            color: announcement.is_published ? '#155724' : '#856404',
                          }}>
                            {announcement.is_published ? '已发布' : '草稿'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.9rem', color: '#666' }}>
                          {announcement.publish_time}
                        </td>
                        <td style={{ fontSize: '0.9rem', color: '#666' }}>
                          {announcement.update_time}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button 
                              className="btn btn-primary btn-sm" 
                              onClick={() => openEditModal(announcement)}
                            >
                              编辑
                            </button>
                            <button 
                              className="btn btn-danger btn-sm" 
                              onClick={() => handleDelete(announcement.id)}
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">📋</div>
                <h3>暂无公告</h3>
                <p>点击上方"发布新公告"按钮创建第一条公告</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editingAnnouncement ? '编辑公告' : '发布新公告'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && (
                  <div className="alert alert-error">
                    {formError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">公告标题 *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleFormChange}
                    className="form-input"
                    placeholder="请输入公告标题"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">公告分类 *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className="form-input form-select"
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">公告内容 *</label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleFormChange}
                    className="form-input form-textarea"
                    placeholder="请输入公告内容"
                    required
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    name="is_published"
                    id="is_published"
                    checked={formData.is_published}
                    onChange={handleFormChange}
                    style={{ width: 'auto', cursor: 'pointer' }}
                  />
                  <label htmlFor="is_published" style={{ margin: 0, cursor: 'pointer' }}>
                    立即发布（不勾选则保存为草稿）
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingAnnouncement ? '保存修改' : '发布公告'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
