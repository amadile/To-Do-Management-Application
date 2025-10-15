# 📝 To-Do Management Application - Professional Edition

A production-grade To-Do management application with enterprise-level features, built with Node.js and React.js.

## ✨ Features

### Core Functionality
- ✅ **Create** tasks with detailed information
- ✅ **Read/List** all tasks with powerful filtering
- ✅ **Update** task details, status, priority, etc.
- ✅ **Delete** tasks with confirmation
- ✅ **Persistent Storage** using SQLite database

### Advanced Task Features
- 🎯 **Priority Levels**: High, Medium, Low with color-coded badges
- 📁 **Categories/Tags**: Organize tasks by custom categories
- 📅 **Due Dates**: Set deadlines with overdue indicators
- 🔍 **Debounced Search**: Full-text search with 500ms debounce (reduces API calls)
- 🎨 **Multi-Filter**: By status, priority, and category simultaneously
- 📊 **Smart Sorting**: By position, title, due date, or priority
- 🖱️ **Drag & Drop**: Reorder tasks with intuitive drag-and-drop

### Professional UI/UX
- 💅 **Modern UI**: Beautiful TailwindCSS interface
- 🌙 **Dark Mode**: Toggle theme with localStorage persistence
- 📊 **Statistics Dashboard**: Real-time metrics (Total, Todo, Done, High Priority, Overdue)
- ⌨️ **Keyboard Shortcuts**: Ctrl+N to create new task
- 💾 **Export/Import**: Download and upload tasks as JSON
- 🔔 **Toast Notifications**: Real-time animated feedback
- 📱 **Responsive Design**: Works on desktop and mobile
- ⚡ **Loading States**: Visual feedback during operations
- 💾 **State Persistence**: Remembers filters and theme preference
- 🎯 **Auto-focus**: Form inputs focus automatically

### Backend Security & Performance
- 🔒 **Helmet.js**: Security headers protection
- 🚦 **Rate Limiting**: 100 requests per 15 minutes per IP
- 📝 **Morgan Logging**: HTTP request logging
- ✅ **Input Validation**: Express-validator with detailed error messages
- 🔄 **Pagination**: Support for large datasets (up to 1000 items per page)
- 🏥 **Health Check**: `/health` endpoint for monitoring
- 🛡️ **CORS Protection**: Configurable origin whitelist
- 📊 **Statistics API**: Real-time task analytics
- 🔧 **Graceful Shutdown**: Proper database connection cleanup
- 🆔 **Request IDs**: Unique ID for each request for debugging

## 🛠️ Technology Stack

### Frontend
- **React.js 18** - Modern UI framework with hooks
- **TailwindCSS** - Utility-first CSS framework
- **Native Drag & Drop API** - Task reordering
- **localStorage** - Client-side state persistence

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Embedded database
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger
- **Express Rate Limit** - Rate limiting
- **Express Validator** - Input validation
- **UUID** - Unique ID generation
- **dotenv** - Environment configuration

### Testing
- **Jest** - Testing framework
- **Supertest** - HTTP assertions

## 🚀 Quick Start

### Prerequisites
- Node.js v14+ installed
- npm or yarn package manager

### Using the Convenience Script (Windows)

Simply double-click `start-all.cmd` in the root directory to start both backend and frontend.

### Manual Setup

#### 1. Install Dependencies and Start Backend

```cmd
cd "C:\Users\amadi\To-Do Management Application\backend"
npm install
npm start
```

The backend will start on `http://localhost:4000` with the message: 🚀 To-Do backend listening on http://localhost:4000

#### 2. Open the Frontend

Open `frontend/index.html` directly in your browser:
```cmd
start "C:\Users\amadi\To-Do Management Application\frontend\index.html"
```

Or use a simple HTTP server:
```cmd
npx http-server frontend -p 8080
```

## 📚 API Endpoints

### Health & Info

- **GET** `/` - API information and available endpoints
  ```json
  {
    "name": "To-Do Management API",
    "version": "2.0.0",
    "endpoints": {...}
  }
  ```

- **GET** `/health` - Health check endpoint
  ```json
  {
    "status": "healthy",
    "timestamp": "2025-10-13T...",
    "uptime": 123.45,
    "environment": "development"
  }
  ```

- **GET** `/stats` - Get task statistics
  ```json
  {
    "total": 10,
    "byStatus": {"todo": 6, "done": 4},
    "byPriority": {"high": 2, "medium": 5, "low": 3},
    "overdue": 1
  }
  ```

### Tasks

- **GET** `/tasks` - List all tasks with pagination
  - **Query params**: 
    - `status` - Filter by status (todo/done)
    - `priority` - Filter by priority (low/medium/high)
    - `category` - Filter by category name
    - `q` - Search in title and description
    - `sort` - Sort by (position/title/dueDate/priority)
    - `limit` - Max items per page (default 1000, max 1000)
    - `offset` - Pagination offset (default 0)
  - **Returns**: 
    ```json
    {
      "data": [...tasks],
      "pagination": {
        "total": 50,
        "limit": 20,
        "offset": 0,
        "hasMore": true
      }
    }
    ```

- **POST** `/tasks` - Create a new task (with validation)
  - **Body**: 
    ```json
    {
      "title": "Task title" (required, max 200 chars),
      "description": "Description" (optional, max 1000 chars),
      "priority": "medium" (optional: low/medium/high),
      "category": "Work" (optional, max 50 chars),
      "dueDate": "2025-12-31" (optional, ISO date)
    }
    ```
  - **Returns**: Created task with generated ID

- **PUT** `/tasks/:id` - Update a task (with validation)
  - **Body**: Same as POST, all fields optional
  - **Returns**: Updated task

- **DELETE** `/tasks/:id` - Delete a task
  - **Returns**: 204 No Content on success

- **POST** `/tasks/reorder` - Reorder tasks
  - **Body**: `{ "ids": ["id1", "id2", "id3"] }`
  - Validates all IDs exist before reordering

### Categories

- **GET** `/categories` - Get all unique non-empty categories
  - **Returns**: `["Work", "Personal", "Shopping"]`

## 🧪 Running Tests

```cmd
cd backend
npm test
```

**Test Coverage:**
- ✅ Task creation with all fields
- ✅ Task creation with minimal fields
- ✅ Validation (empty title, invalid priority, invalid dates)
- ✅ Filtering by status, priority, category
- ✅ Full-text search
- ✅ Sorting by multiple fields
- ✅ Task updates with validation
- ✅ Task deletion
- ✅ Task reordering with validation
- ✅ Category retrieval

## 📋 Task Properties

| Property | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `id` | string | Auto | UUID | Unique identifier |
| `title` | string | Yes | - | Task title (max 200 chars) |
| `description` | string | No | "" | Task description (max 1000 chars) |
| `status` | string | No | "todo" | Status: "todo" or "done" |
| `priority` | string | No | "medium" | Priority: "low", "medium", "high" |
| `category` | string | No | "" | Custom category/tag (max 50 chars) |
| `dueDate` | string | No | null | ISO date string |
| `position` | integer | Auto | - | Sort order for drag-and-drop |
| `createdAt` | string | Auto | - | Creation timestamp (ISO) |
| `updatedAt` | string | Auto | - | Last update timestamp (ISO) |

## 🎨 UI Features & Shortcuts

### Visual Design
- **Color-Coded Priorities**: 
  - High: Red border & badge
  - Medium: Yellow border & badge
  - Low: Green border & badge
- **Overdue Highlighting**: Overdue tasks shown in bold red
- **Smooth Animations**: Hover effects, toast slide-ins
- **Modal Dialogs**: Clean forms for creating/editing
- **Empty States**: Helpful messages when no tasks exist
- **Loading Indicators**: Spinners during data fetching

### Keyboard Shortcuts
- **Ctrl + N**: Create new task
- **Escape**: Close modal (implicit)
- **Enter**: Submit form when focused

### Persistent Preferences
- Dark mode preference
- Filter selections (status, priority, category, sort)
- All saved in browser localStorage

### Export/Import
- **Export**: Download all visible tasks as JSON
- **Import**: Upload JSON file to bulk-create tasks
- File format: Array of task objects

## 📁 Project Structure

```
To-Do Management Application/
├── backend/
│   ├── __tests__/
│   │   └── tasks.test.js      # Comprehensive test suite (13 tests)
│   ├── index.js                # Main server with all features
│   ├── package.json            # Dependencies
│   └── tasks.db                # SQLite database (auto-created)
├── frontend/
│   └── index.html              # React SPA with all features
├── start-all.cmd               # Windows startup script
└── README.md                   # This file
```

## 🔧 Configuration

### Backend Environment Variables (Optional)

Create a `.env` file in the `backend` directory:

```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=*
```

### Rate Limiting
Default: 100 requests per 15 minutes per IP
Modify in `backend/index.js`:
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
```

## 🐛 Troubleshooting

**Backend won't start:**
- Ensure Node.js is installed: `node --version`
- Port 4000 already in use: Check for existing backend process
- Run `npm install` in the backend folder

**Frontend shows errors:**
- Ensure backend is running on port 4000
- Check browser console for CORS errors
- Clear browser cache and localStorage: `localStorage.clear()`

**Tasks not persisting:**
- Check that `backend/tasks.db` file exists and is writable
- Verify database file permissions
- Check backend logs for SQL errors

**Dark mode not working:**
- Clear localStorage and refresh
- Check browser console for errors

## 📝 Development

### Backend Development Mode
```cmd
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Viewing Logs
Backend uses Morgan for HTTP logging. All requests are logged to console:
```
GET /tasks?status=todo 200 45.123 ms
POST /tasks 201 12.456 ms
```

### Adding New Features
1. Update database schema in `backend/index.js` (with migration)
2. Add/modify API endpoints with validation
3. Update frontend React components in `frontend/index.html`
4. Add tests in `backend/__tests__/tasks.test.js`
5. Update this README

## 🎯 Future Enhancements

- [ ] User authentication and multi-user support
- [ ] Task attachments and file uploads
- [ ] Recurring tasks
- [ ] Task sharing and collaboration
- [ ] Email/push notifications for due dates
- [ ] Subtasks and task dependencies
- [ ] Task history and audit log
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] API rate limiting per user
- [ ] Batch operations (bulk delete, bulk update)
- [ ] Task templates
- [ ] Integration with calendar apps

## 📄 License

MIT License - Feel free to use and modify as needed.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 🌟 Professional Features Summary

**Backend:**
✅ Security headers (Helmet)
✅ Rate limiting
✅ Request logging (Morgan)
✅ Input validation (Express Validator)
✅ Pagination support
✅ Health check endpoint
✅ Statistics API
✅ Graceful shutdown
✅ Error handling with request IDs
✅ CORS configuration

**Frontend:**
✅ Dark mode with persistence
✅ Statistics dashboard
✅ Debounced search (500ms)
✅ Keyboard shortcuts (Ctrl+N)
✅ Export/Import tasks (JSON)
✅ Local storage preferences
✅ Toast notifications with animations
✅ Loading states
✅ Auto-focus forms
✅ Responsive design

**Quality:**
✅ 13 comprehensive tests
✅ Input validation on all endpoints
✅ Error handling throughout
✅ Professional documentation
✅ Production-ready code structure
"# To-Do-Management-Application" 
