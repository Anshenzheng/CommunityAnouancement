# 小区公告通知系统

基于 React + Python + SQLite 开发的小区公告通知系统，支持物业管理员发布公告，业主浏览查看公告。

## 功能特性

### 管理员功能
- 登录系统
- 发布小区公告、停水停电通知、活动通知、防疫须知等内容
- 编辑和管理公告
- 按发布时间、分类筛选管理公告
- 支持草稿和发布状态

### 业主功能
- 登录系统
- 浏览全部公告
- 查看公告详情
- 按分类和时间筛选历史公告

## 技术栈

- **前端**: React 18, React Router 6, Axios
- **后端**: Python Flask, Flask-SQLAlchemy, Flask-Login, Flask-CORS
- **数据库**: SQLite
- **UI 风格**: 简约社区正式风

## 项目结构

```
CommunityAnouancement/
├── server/                    # 后端 Flask 应用
│   ├── app.py                 # Flask 应用入口
│   ├── config.py              # 配置文件
│   ├── extensions.py          # 扩展初始化
│   ├── models.py              # 数据库模型
│   ├── requirements.txt       # Python 依赖
│   └── routes/                # API 路由
│       ├── __init__.py
│       ├── auth.py            # 认证路由
│       └── announcements.py   # 公告路由
├── client/                    # 前端 React 应用
│   ├── build/                 # 编译输出目录
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/        # 组件
│   │   │   ├── Navbar.js
│   │   │   └── AnnouncementCard.js
│   │   ├── context/           # React Context
│   │   │   └── AuthContext.js
│   │   ├── pages/             # 页面
│   │   │   ├── Home.js
│   │   │   ├── AnnouncementDetail.js
│   │   │   ├── Login.js
│   │   │   └── AdminDashboard.js
│   │   ├── services/          # API 服务
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## 快速开始

### 环境要求

- Python 3.8+
- Node.js 16+
- npm 或 yarn

### 1. 安装后端依赖

```bash
cd server
pip install -r requirements.txt
```

### 2. 安装前端依赖

```bash
cd client
npm install
```

### 3. 启动应用

#### 方式一：分别启动前后端（开发模式）

**启动后端服务器:**
```bash
cd server
python app.py
```
后端服务将在 http://127.0.0.1:5000 启动

**启动前端开发服务器:**
```bash
cd client
npm start
```
前端服务将在 http://localhost:3000 启动

#### 方式二：使用编译后的前端（生产模式）

1. 编译前端:
```bash
cd client
npm run build
```

2. 启动后端:
```bash
cd server
python app.py
```

## 默认账号

系统启动时会自动创建两个默认账号：

| 账号类型 | 用户名 | 密码 | 权限 |
|---------|--------|------|------|
| 管理员 | admin | admin123 | 发布、编辑、删除公告 |
| 业主 | owner | owner123 | 浏览公告 |

## 验证步骤

### 1. 验证后端 API

启动后端服务后，可以通过以下方式验证：

- **健康检查**: 访问 http://127.0.0.1:5000/api/announcements/categories
- 应该返回：`["小区公告","停水停电","活动通知","防疫须知"]`

### 2. 验证前端页面

1. 打开浏览器访问 http://localhost:3000
2. 应该看到"小区公告通知"首页
3. 点击右上角"登录"按钮

### 3. 验证管理员功能

1. 使用 `admin / admin123` 登录
2. 登录后导航栏显示"管理后台"
3. 点击"管理后台"进入公告管理页面
4. 点击"发布新公告"按钮
5. 填写标题、选择分类、填写内容，点击"发布公告"
6. 返回首页，应该能看到新发布的公告

### 4. 验证业主功能

1. 使用 `owner / owner123` 登录
2. 首页显示所有已发布的公告
3. 点击任意公告卡片查看详情
4. 使用筛选器按分类或时间筛选公告

### 5. 验证公告分类筛选

1. 在首页或管理后台
2. 选择"公告分类"下拉框中的不同选项
3. 点击"搜索"按钮
4. 验证公告列表是否按分类过滤

### 6. 验证时间筛选

1. 选择开始日期和结束日期
2. 点击"搜索"按钮
3. 验证公告列表是否按时间范围过滤

## API 接口

### 认证接口

- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/current` - 获取当前用户

### 公告接口

- `GET /api/announcements` - 获取所有已发布公告
- `GET /api/announcements/:id` - 获取公告详情
- `GET /api/announcements/admin` - 获取所有公告（管理员）
- `POST /api/announcements` - 创建公告（管理员）
- `PUT /api/announcements/:id` - 更新公告（管理员）
- `DELETE /api/announcements/:id` - 删除公告（管理员）
- `GET /api/announcements/categories` - 获取公告分类列表

### 查询参数

公告列表接口支持以下查询参数：
- `category`: 分类筛选
- `start_date`: 开始日期（格式：YYYY-MM-DD）
- `end_date`: 结束日期（格式：YYYY-MM-DD）

## 数据库说明

系统使用 SQLite 数据库，数据库文件为 `server/community.db`。

### 用户表 (user)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| username | VARCHAR(80) | 用户名（唯一） |
| password | VARCHAR(120) | 密码（明文存储） |
| role | VARCHAR(20) | 角色：admin/owner |

### 公告表 (announcement)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| title | VARCHAR(200) | 公告标题 |
| content | TEXT | 公告内容 |
| category | VARCHAR(50) | 分类 |
| publisher_id | INTEGER | 发布者ID |
| publish_time | DATETIME | 发布时间 |
| update_time | DATETIME | 更新时间 |
| is_published | BOOLEAN | 是否发布 |

## 公告分类

- 小区公告
- 停水停电
- 活动通知
- 防疫须知

## 开发说明

### 添加新的公告分类

在 `server/routes/announcements.py` 中修改 `get_categories` 函数和 `valid_categories` 列表。

### 修改 UI 样式

样式文件位于 `client/src/index.css`，采用简约社区正式风格：
- 主色调：深蓝色 (#1e3a5f)
- 卡片设计：圆角、阴影
- 响应式布局：支持桌面和移动设备

## 安全说明

⚠️ **重要提示：** 本系统当前版本密码采用明文存储，仅适用于开发和测试环境。生产环境请使用 `werkzeug.security` 中的密码哈希函数（如 `generate_password_hash` 和 `check_password_hash`）。

## 许可证

MIT License
