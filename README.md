# 🚗 RoadAssist - Roadside Assistance & Emergency Support

RoadAssist is a full-stack web application designed to help users request emergency roadside assistance during vehicle breakdowns. The system connects users with nearby mechanics and roadside support providers using location-based services, request tracking, mechanic dashboards, and service status updates.

---

## 📌 Project Overview

Vehicle breakdowns in remote areas, highways, or unfamiliar locations can leave people stranded without quick access to mechanics or roadside assistance. RoadAssist solves this problem by allowing users to request help online and enabling mechanics to accept and manage service jobs.

The platform supports user registration, mechanic registration, emergency request creation, request status tracking, mechanic assignment, service ratings, and location-based service availability.

---

## 🚀 Features

### 👤 User Features

- User registration and login
- Request roadside assistance
- Select service type:
  - Tyre Puncture Assistance
  - Battery Jump Start
  - Towing Service
  - Fuel Shortage Help
  - Engine Issue Support
  - Emergency Support
- Share current GPS location
- View personal request history
- Track request status:
  - Pending
  - Accepted
  - On the Way
  - Completed
  - Cancelled
- View assigned mechanic details
- View mechanic rating and service type
- Access India service coverage map

---

### 🔧 Mechanic Features

- Mechanic registration and login
- View pending assistance requests
- Accept user requests
- Update request status
- View accepted and completed jobs
- Access user contact and location details
- Open user location in Google Maps
- Manage availability status
- View service statistics

---

### 🗺️ Map Features

- India service availability map
- Search city/location
- Smooth zoom-in and zoom-out map animation
- Service city markers
- Detect current user/mechanic location
- Open request location in Google Maps

---

## 🛠️ Tech Stack

### Frontend

- HTML5
- CSS3
- JavaScript
- Font Awesome Icons
- Google Fonts
- Leaflet.js Map

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- CORS
- dotenv

---

## 📁 Folder Structure

```txt
roadside-assistance/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── user-dashboard.html
│   ├── mechanic-dashboard.html
│   ├── request-help.html
│   ├── quick-help.html
│   │
│   ├── css/
│   │   ├── style.css
│   │   ├── login.css
│   │   ├── register.css
│   │   ├── user-dashboard.css
│   │   ├── mechanic-dashboard.css
│   │   ├── request-help.css
│   │   └── quick-help.css
│   │
│   ├── js/
│   │   ├── script.js
│   │   ├── user-dashboard.js
│   │   ├── mechanic-dashboard.js
│   │   ├── request-help.js
│   │   └── quick-help.js
│   │
│   └── images/
│       ├── hero-bg.png
│       ├── slide-1.png
│       ├── slide-2.png
│       ├── slide-3.png
│       ├── service-1.png
│       ├── service-2.png
│       └── service-3.png
│
└── backend/
    ├── server.js
    ├── package.json
    ├── .env
    │
    ├── config/
    │   └── db.js
    │
    ├── models/
    │   ├── User.js
    │   ├── Mechanic.js
    │   └── Request.js
    │
    └── routes/
        ├── authRoutes.js
        └── requestRoutes.js
