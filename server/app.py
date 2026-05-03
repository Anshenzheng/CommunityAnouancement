from flask import Flask, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from flask_cors import CORS
from config import Config
from extensions import db, login_manager

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    
    db.init_app(app)
    login_manager.init_app(app)
    CORS(app, supports_credentials=True)
    
    @login_manager.user_loader
    def load_user(user_id):
        from models import User
        return User.query.get(int(user_id))
    
    @login_manager.unauthorized_handler
    def unauthorized():
        return jsonify({'error': '请先登录'}), 401
    
    from routes.auth import auth_bp
    from routes.announcements import announcements_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(announcements_bp, url_prefix='/api/announcements')
    
    with app.app_context():
        db.create_all()
        init_default_data()
    
    return app

def init_default_data():
    from models import User
    from werkzeug.security import generate_password_hash
    
    admin = User.query.filter_by(username='admin').first()
    if not admin:
        admin = User(
            username='admin',
            password='admin123',
            role='admin'
        )
        db.session.add(admin)
        db.session.commit()
        print('默认管理员账号已创建: admin / admin123')
    
    owner = User.query.filter_by(username='owner').first()
    if not owner:
        owner = User(
            username='owner',
            password='owner123',
            role='owner'
        )
        db.session.add(owner)
        db.session.commit()
        print('默认业主账号已创建: owner / owner123')

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
