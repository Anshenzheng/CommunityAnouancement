from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from datetime import datetime
from extensions import db
from models import Announcement

announcements_bp = Blueprint('announcements', __name__)

@announcements_bp.route('', methods=['GET'])
def get_announcements():
    category = request.args.get('category')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    query = Announcement.query.filter_by(is_published=True)
    
    if category:
        query = query.filter_by(category=category)
    
    if start_date:
        try:
            start = datetime.strptime(start_date, '%Y-%m-%d')
            query = query.filter(Announcement.publish_time >= start)
        except ValueError:
            pass
    
    if end_date:
        try:
            end = datetime.strptime(end_date, '%Y-%m-%d')
            end = end.replace(hour=23, minute=59, second=59)
            query = query.filter(Announcement.publish_time <= end)
        except ValueError:
            pass
    
    announcements = query.order_by(Announcement.publish_time.desc()).all()
    
    return jsonify([a.to_dict() for a in announcements]), 200

@announcements_bp.route('/<int:id>', methods=['GET'])
def get_announcement(id):
    announcement = Announcement.query.get_or_404(id)
    if not announcement.is_published:
        return jsonify({'error': '公告不存在'}), 404
    
    return jsonify(announcement.to_dict()), 200

@announcements_bp.route('/admin', methods=['GET'])
@login_required
def get_admin_announcements():
    if current_user.role != 'admin':
        return jsonify({'error': '无权限访问'}), 403
    
    category = request.args.get('category')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    query = Announcement.query
    
    if category:
        query = query.filter_by(category=category)
    
    if start_date:
        try:
            start = datetime.strptime(start_date, '%Y-%m-%d')
            query = query.filter(Announcement.publish_time >= start)
        except ValueError:
            pass
    
    if end_date:
        try:
            end = datetime.strptime(end_date, '%Y-%m-%d')
            end = end.replace(hour=23, minute=59, second=59)
            query = query.filter(Announcement.publish_time <= end)
        except ValueError:
            pass
    
    announcements = query.order_by(Announcement.publish_time.desc()).all()
    
    return jsonify([a.to_dict() for a in announcements]), 200

@announcements_bp.route('', methods=['POST'])
@login_required
def create_announcement():
    if current_user.role != 'admin':
        return jsonify({'error': '无权限创建公告'}), 403
    
    data = request.get_json()
    title = data.get('title')
    content = data.get('content')
    category = data.get('category')
    
    if not all([title, content, category]):
        return jsonify({'error': '标题、内容和分类不能为空'}), 400
    
    valid_categories = ['小区公告', '停水停电', '活动通知', '防疫须知']
    if category not in valid_categories:
        return jsonify({'error': f'无效的分类，有效分类为: {", ".join(valid_categories)}'}), 400
    
    announcement = Announcement(
        title=title,
        content=content,
        category=category,
        publisher_id=current_user.id,
        is_published=data.get('is_published', True)
    )
    
    db.session.add(announcement)
    db.session.commit()
    
    return jsonify(announcement.to_dict()), 201

@announcements_bp.route('/<int:id>', methods=['PUT'])
@login_required
def update_announcement(id):
    if current_user.role != 'admin':
        return jsonify({'error': '无权限编辑公告'}), 403
    
    announcement = Announcement.query.get_or_404(id)
    data = request.get_json()
    
    if 'title' in data:
        announcement.title = data['title']
    if 'content' in data:
        announcement.content = data['content']
    if 'category' in data:
        valid_categories = ['小区公告', '停水停电', '活动通知', '防疫须知']
        if data['category'] not in valid_categories:
            return jsonify({'error': f'无效的分类，有效分类为: {", ".join(valid_categories)}'}), 400
        announcement.category = data['category']
    if 'is_published' in data:
        announcement.is_published = data['is_published']
    
    db.session.commit()
    
    return jsonify(announcement.to_dict()), 200

@announcements_bp.route('/<int:id>', methods=['DELETE'])
@login_required
def delete_announcement(id):
    if current_user.role != 'admin':
        return jsonify({'error': '无权限删除公告'}), 403
    
    announcement = Announcement.query.get_or_404(id)
    
    db.session.delete(announcement)
    db.session.commit()
    
    return jsonify({'message': '公告删除成功'}), 200

@announcements_bp.route('/categories', methods=['GET'])
def get_categories():
    categories = ['小区公告', '停水停电', '活动通知', '防疫须知']
    return jsonify(categories), 200
