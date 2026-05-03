import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { announcementApi } from '../services/api';

const AnnouncementDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncement();
  }, [id]);

  const fetchAnnouncement = async () => {
    setLoading(true);
    try {
      const response = await announcementApi.getById(id);
      setAnnouncement(response.data);
    } catch (error) {
      console.error('获取公告详情失败:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!announcement) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="icon">❌</div>
            <h3>公告不存在</h3>
            <p>您访问的公告可能已被删除或不存在</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              返回首页
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page detail-page">
      <div className="container">
        <div className="card">
          <div className="card-body">
            <div className="detail-header">
              <span className={`announcement-category ${getCategoryClass(announcement.category)}`}>
                {announcement.category}
              </span>
              <h1>{announcement.title}</h1>
              <div className="detail-meta">
                <span>发布者：{announcement.publisher}</span>
                <span>发布时间：{announcement.publish_time}</span>
                {announcement.update_time !== announcement.publish_time && (
                  <span>更新时间：{announcement.update_time}</span>
                )}
              </div>
            </div>
            <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #eee' }} />
            <div className="detail-content">
              {announcement.content}
            </div>
          </div>
          <div className="card-footer">
            <button className="btn btn-secondary" onClick={() => navigate('/')}>
              ← 返回公告列表
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementDetail;
