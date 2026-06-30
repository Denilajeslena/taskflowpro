# TaskFlow Pro

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green.svg)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-black.svg)](https://socket.io/)

TaskFlow Pro is a premium, enterprise-inspired collaborative project management SaaS platform designed for modern product and development teams. It provides deep visibility into project health and enhances team productivity through rich interactive Kanban boards, Gantt charts, timelines, calendars, and real-time analytics.

---

![](screenshots/1.png)

---

## 📖 Project Overview

TaskFlow Pro is built to bridge the gap between planning and execution. Designed with the MERN Stack (MongoDB, Express, React, Node.js), it offers a highly responsive, real-time environment where teams can map out workspaces, organize projects, schedule milestones, manage sprints, and collaborate instantly. By utilising a modern decoupled architecture and real-time state synchronization, TaskFlow Pro ensures data consistency across all connected users.

---

![](screenshots/2.png)

---

## ✨ Features

- **Enterprise Authentication & RBAC:** Secure JWT-based authentication system with Role-Based Access Control (Admin, Project Manager, Member, and Viewer) to regulate workspace and project permissions.
- **Dynamic Workspace & Project Management:** Create isolated workspaces with custom themes, icons, and descriptions to keep multiple teams or departments structured.
- **Robust Task Management:** Define, assign, prioritize, and track tasks. Add due dates, estimation hours, custom labels, and description notes.
- **Interactive Kanban Board:** Fully customizable drag-and-drop workflow tracking board with automatic column state updating.
- **Advanced Visual Timelines & Gantt Charts:** Interactive timeline views and Gantt charts to visualize milestones, task dependencies, and project schedules.
- **Upcoming Milestones & Sprint Management:** Track milestones, bundle tasks into active Sprints, set sprint durations, and monitor sprint progress.
- **Real-Time Synchronization:** Socket.IO event transport layer instantly propagates task status changes, comment creation, and milestone updates to all active members.
- **Email Invitations:** Integrated Nodemailer email service sending secure invitation links to new workspace/project collaborators.
- **Rich Analytics Engine & Executive Reports:** Aggregated charts showcasing burndown velocity, task completion rates, workload distribution, and downloadable PDF/CSV reports.
- **Premium Responsive Design:** Responsive, accessible, and high-performance editorial-inspired interface tailored for all desktop and mobile devices.

---

![](screenshots/3.png)

---

## 🛠 Tech Stack

### Frontend
- **React (v19)** – Functional UI component framework
- **TypeScript** – Strict static type-safety
- **Vite** – Hyper-fast build tooling and hot module replacement
- **TailwindCSS** – Premium utility-first styling design system
- **Framer Motion** – Smooth UI micro-animations and page transitions
- **React Query** – Client-side cache synchronization for server state
- **Zustand** – Ultra-lightweight UI state management

### Backend
- **Node.js** – Server runtime environment
- **Express.js** – RESTful web service API routing framework

### Database
- **MongoDB** – Scalable NoSQL document database
- **Mongoose** – Object Data Modeling (ODM) layer for schema validation

### Authentication
- **JSON Web Tokens (JWT)** – Encrypted stateless sessions
- **Bcrypt.js** – High-entropy password hashing

### Real-Time
- **Socket.IO** – Bidirectional, low-latency event transport layer

### Charts
- **Recharts** – Modern declarative interactive charting library

### Deployment
- **Render** – Automated backend API hosting service
- **Vercel** – Global static frontend CDN delivery

---

![](screenshots/4.png)

---

## 📂 Folder Structure

```text
TaskFlowPro/
├── backend/                  # Node.js Express API service
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Auth validation and error utilities
│   ├── models/               # MongoDB Mongoose schemas
│   ├── routes/               # REST API endpoints
│   ├── services/             # Email, cloud storage, analytics services
│   ├── index.js              # Entry point of the backend server
│   ├── socket.js             # Socket.io connection controller
│   └── seed.js               # Initial database seeder script
├── frontend/                 # React client application
│   ├── src/
│   │   ├── assets/           # Static images and icons
│   │   ├── components/       # Reusable components (UI, dashboard, projects)
│   │   ├── context/          # Global React contexts
│   │   ├── layouts/          # Layout wrappers (Sidebar, Headers)
│   │   ├── lib/              # API connections and custom hook utilities
│   │   ├── pages/            # View pages (Login, Dashboard, Projects)
│   │   └── App.tsx           # Application route definitions
│   └── package.json          # Dependency configurations
└── README.md                 # Project documentation
```

---

![](screenshots/5.png)

---

## 🚀 Installation Guide

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account or local MongoDB server instance

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/TaskFlowPro.git
cd TaskFlowPro
```

### 2. Configure Backend Service
```bash
cd backend
npm install
```
Configure your environment variables by creating a `.env` file in the `backend/` directory (see the environment variables section below).

To start the server in development mode:
```bash
npm run dev
```

### 3. Configure Frontend Service
```bash
cd ../frontend
npm install
```
Create a `.env` file in the `frontend/` directory (see the environment variables section below).

To start the client in development mode:
```bash
npm run dev
```

---

![](screenshots/6.png)

---

## 🔑 Environment Variables

### Backend Configuration (`backend/.env`)
Ensure you create a `.env` file in the `backend/` directory with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

### Frontend Configuration (`frontend/.env`)
Create a `.env` file in the `frontend/` directory with the following endpoints:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

![](screenshots/7.png)

---

## 💡 Usage

### Create a Workspace
1. Log in and navigate to the dashboard sidebar.
2. Click on the **+** icon beside Workspaces.
3. Give your workspace a unique name, optional description, theme color, and click **Create**.

### Create a Project
1. Open the created Workspace.
2. Click **Create Project** or the **+** button.
3. Define the project name, description, priority, and target dates.

### Invite Team Members
1. Within a project, navigate to the **Team** tab.
2. Click **Invite Member**.
3. Provide the invitee's email address and assign their role. They will receive an email invitation to join.

### Manage Tasks
1. Access the **Kanban Board** tab in your project page.
2. Click **Create Task** under any workflow column.
3. Drag and drop tasks across columns (e.g. *To Do* to *In Progress*) to update statuses in real-time.

### View Analytics
1. Navigate to the **Analytics** tab to view your project's KPIs.
2. Monitor task completion status distribution, sprint burn-down metrics, and team workload distribution.

### Generate Reports
1. Visit the **Reports** page.
2. Filter the tasks by assignee, milestone, or status.
3. Click **Export PDF** or **Export CSV** to download executive summaries.

---

![](screenshots/8.png)

---

## 🔮 Future Enhancements

- [ ] **Third-Party Integrations:** Connect Slack channels and GitHub events to workspaces.
- [ ] **Interactive Time Tracker:** Start/stop timers directly inside task cards to log billable hours.
- [ ] **Custom Workflow Automation:** Create conditional triggers (e.g. automatically assign task to QA when status changes to Review).
- [ ] **Advanced AI Forecasting:** Predict project delay risks based on team velocity and past sprint performance.

---

![](screenshots/9.png)

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

![](screenshots/10.png)

---

## 👤 Author

**Sandra Jeslena**
- GitHub: [@denilajeslena](https://github.com/denilajeslena)
- Email: taskflowpro99@gmail.com
