import React from 'react';
import { useNavigate } from 'react-router-dom';

const AnnouncementCard = ({ announcement }) => {
  const navigate = useNavigate();

  const getCategoryClass = (category) => {
    const classMap = {
      '小区公告': 'category-小区公告',
      '停水停电': 'category-停水停电',
      '活动通知': 'category-活动通知',
      '防疫须知': 'category-防疫须知',
    };
    return classMap[category] || 'category-小区公告';
  };

  const getExcerpt = (content) => {
    return content.replace(/\n/g, ' ').substring(0, 150);
  };

  const handleClick = () => {
    navigate(`/announcements/${announcement.id}`);
  };

  return (
    <div className="card announcement-card" onClick={handleClick}>
      <div className="card-header">
        <span className={`announcement-category ${getCategoryClass(announcement.category)}`}>
          {announcement.category}
        </span>
        <span>{announcement.publish_time}</span>
      </div>
      <div className="card-body">
        <h3 className="announcement-title">{announcement.title}</h3>
        <p className="announcement-excerpt">{getExcerpt(announcement.content)}</p>
      </div>
      <div className="card-footer">
        <div className="announcement-meta">
          <span className="publisher">发布者：{announcement.publisher}</span>
          <span>查看详情 →</span>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementCard;
