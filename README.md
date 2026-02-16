# 🎓 AchieveHub

**School Achievement Management System** - A modern platform for managing student achievements, certificates, and academic records.

![Java](https://img.shields.io/badge/Java-17-orange?style=flat-square&logo=java)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.0-brightgreen?style=flat-square&logo=spring)
![React](https://img.shields.io/badge/React-19.2.0-blue?style=flat-square&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue?style=flat-square&logo=postgresql)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## 🌟 Overview

AchieveHub is a comprehensive school achievement management system that allows students and teachers to:
- Upload and manage academic achievements
- Store and organize certificates and documents
- Track student progress and milestones
- Secure authentication with JWT
- Role-based access control (Students, Teachers, Admin)

Think of it as **Google Drive + Microsoft Teams** specifically designed for schools!

---

## ✨ Features

### 🎯 Core Features
- **User Authentication & Authorization**
  - JWT-based secure authentication
  - Role-based access (Student, Teacher, Admin)
  - Password encryption with BCrypt

- **Achievement Management**
  - Upload achievements with titles, descriptions, and categories
  - Attach documents and certificates (PDF, images)
  - View, edit, and delete achievements
  - Search and filter capabilities

- **File Management**
  - Secure file upload with validation
  - Support for multiple file types (PDF, JPG, PNG, DOCX)
  - File size limits and security checks
  - Cloud storage integration ready (AWS S3)

- **User Dashboards**
  - Student Dashboard: View personal achievements, upload new ones
  - Teacher Dashboard: Manage student achievements, send queries
  - Modern, responsive UI with Tailwind CSS

### 🎨 UI/UX Features
- Modern glassmorphism design
- Animated backgrounds and transitions
- Responsive layout (mobile-friendly)
- Real-time form validation
- Toast notifications for user feedback
- Confetti animations on achievements

---

## 🛠️ Tech Stack

### Backend
- **Java 17** - Programming language
- **Spring Boot 3.2.0** - Application framework
- **Spring Security** - Authentication & authorization
- **Spring Data JPA** - Database ORM
- **PostgreSQL** - Primary database
- **JWT (JSON Web Tokens)** - Stateless authentication
- **Maven** - Build tool & dependency management
- **Lombok** - Reduce boilerplate code
- **Hibernate** - ORM implementation

### Frontend
- **React 19.2.0** - UI library
- **Vite 7.2.2** - Build tool & dev server
- **React Router 7.9.6** - Client-side routing
- **Tailwind CSS 4.1.17** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Axios 1.13.2** - HTTP client

### Tools & DevOps
- **Docker** - Containerization
- **Git** - Version control
- **GitHub Actions** - CI/CD (optional)

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Java Development Kit (JDK) 17** or higher
  ```bash
  java -version
  ```

- **Apache Maven 3.6+**
  ```bash
  mvn -version
  ```

- **Node.js 18+** and **npm**
  ```bash
  node -version
  npm -version
  ```

- **PostgreSQL 12+**
  ```bash
  psql --version
  ```

- **Git**
  ```bash
  git --version
  ```

---

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/achievehub.git
cd achievehub
```

### 2. Database Setup

#### Create PostgreSQL Database
```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE achievehub;

-- Create user (optional but recommended)
CREATE USER achievehub_user WITH PASSWORD 'achievehub123';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE achievehub TO achievehub_user;

-- Exit
\q
```

The application will automatically create tables on first run (using `spring.jpa.hibernate.ddl-auto=update`).

### 3. Backend Setup

```bash
# Navigate to project root
cd achievehub

# Install dependencies and build
mvn clean install

# Skip tests if needed
mvn clean install -DskipTests
```

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

---

## ⚙️ Configuration

### Backend Configuration

**IMPORTANT:** The repository includes `application.properties.example` but NOT the actual `application.properties` (for security).

**First-time setup:**

1. Copy the example file:
   ```bash
   cd src/main/resources
   cp application.properties.example application.properties
   ```

2. Edit `application.properties` with your actual credentials:

```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/achievehub
spring.datasource.username=YOUR_DB_USERNAME
spring.datasource.password=YOUR_DB_PASSWORD

# JWT Secret - Generate with: openssl rand -base64 32
app.jwt.secret=YOUR_SECURE_JWT_SECRET_KEY_HERE
app.jwt.expiration=86400000

# File Upload Settings
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB

# Server Port
server.port=8080
```

⚠️ **Security Note:** Never commit `application.properties` with real credentials to Git!

### Frontend Configuration

The API base URL is configured in `frontend/src/services/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```


## 🏃 Running the Application

### Using Maven (Recommended for Development)

#### Option 1: Run Backend and Frontend Separately

**Terminal 1 - Backend:**
```bash
cd achievehub
mvn spring-boot:run
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

#### Option 2: Run with Specific Java Version
If you have multiple Java versions:

**Windows PowerShell:**
```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
$env:PATH="C:\Program Files\Java\jdk-17\bin;$env:PATH"
mvn spring-boot:run
```

**Linux/Mac:**
```bash
export JAVA_HOME=/path/to/jdk-17
mvn spring-boot:run
```

### Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8080
- **API Test Endpoint:** http://localhost:8080/api/auth/test

### Default Port Configuration

| Service  | Port | URL |
|----------|------|-----|
| Frontend | 5173 | http://localhost:5173 |
| Backend  | 8080 | http://localhost:8080 |
| PostgreSQL | 5432 | localhost:5432 |

---

## 🔌 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/test` | API health check | ❌ |

**Register Request Body:**
```json
{
  "username": "student1",
  "email": "student1@school.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "STUDENT",
  "phoneNumber": "1234567890",
  "classOrDepartment": "Computer Science"
}
```

**Login Request Body:**
```json
{
  "usernameOrEmail": "student1",
  "password": "password123"
}
```

### Achievement Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/achievements` | Create achievement | ✅ |
| GET | `/api/achievements/my` | Get user's achievements | ✅ |
| GET | `/api/achievements/{id}` | Get achievement by ID | ✅ |
| PUT | `/api/achievements/{id}` | Update achievement | ✅ |
| DELETE | `/api/achievements/{id}` | Delete achievement | ✅ |
| GET | `/api/achievements/user/{userId}` | Get user's achievements (Teachers) | ✅ |

**Create Achievement Request:**
```json
{
  "title": "First Prize in Science Fair",
  "description": "Won first prize in the inter-school science fair",
  "category": "Academic",
  "dateAchieved": "2024-01-15"
}
```

### File Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/files/upload` | Upload file | ✅ |
| GET | `/api/files/{fileId}` | Download file | ✅ |
| GET | `/api/files/achievement/{achievementId}` | Get achievement files | ✅ |
| DELETE | `/api/files/{fileId}` | Delete file | ✅ |

### Query/Messaging Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/queries` | Send query | ✅ |
| GET | `/api/queries/my` | Get user queries | ✅ |
| PATCH | `/api/queries/{id}/status` | Update query status | ✅ |

---

## 📁 Project Structure

```
achievehub/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── achievehub/
│       │           ├── AchieveHubApplication.java
│       │           ├── config/
│       │           │   └── SecurityConfig.java
│       │           ├── controller/
│       │           │   ├── AchievementController.java
│       │           │   ├── AuthController.java
│       │           │   ├── FileController.java
│       │           │   └── QueryController.java
│       │           ├── dto/
│       │           │   ├── AchievementRequest.java
│       │           │   ├── LoginRequest.java
│       │           │   └── RegisterRequest.java
│       │           ├── entity/
│       │           │   ├── Achievement.java
│       │           │   ├── User.java
│       │           │   └── FileMetadata.java
│       │           ├── repository/
│       │           │   ├── AchievementRepository.java
│       │           │   ├── UserRepository.java
│       │           │   └── FileMetadataRepository.java
│       │           ├── security/
│       │           │   ├── CustomUserDetailsService.java
│       │           │   ├── JwtAuthenticationFilter.java
│       │           │   └── JwtTokenProvider.java
│       │           └── service/
│       │               ├── AchievementService.java
│       │               ├── FileService.java
│       │               └── UserService.java
│       └── resources/
│           ├── application.properties
│           └── db/
│               └── schema.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ModernLandingPage.jsx
│   │   │   ├── ModernStudentDashboard.jsx
│   │   │   ├── ModernTeacherDashboard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── TeacherDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── pom.xml
├── Dockerfile
├── .gitignore
└── README.md
```

---

## 🎨 Screenshots

### Landing Page
Modern, animated landing page with role selection for Students and Teachers.

### Student Dashboard
- View all achievements
- Upload new achievements with files
- Track progress and milestones
- Search and filter achievements

### Teacher Dashboard
- View all student achievements
- Send queries/feedback to students
- Manage student records
- Analytics dashboard

---

## 🔒 Security Features

- **Password Encryption:** BCrypt hashing with salt
- **JWT Authentication:** Stateless token-based auth
- **CORS Configuration:** Secure cross-origin requests
- **SQL Injection Protection:** JPA/Hibernate parameterized queries
- **File Upload Validation:** Type and size restrictions
- **Role-Based Access Control:** Student/Teacher/Admin roles

---

## 🐳 Docker Deployment (Optional)

### Build Docker Image
```bash
docker build -t achievehub:latest .
```

### Run with Docker Compose
```bash
docker-compose up -d
```

---

## 🧪 Testing

### Backend Tests
```bash
mvn test
```

### Frontend Tests
```bash
cd frontend
npm run test
```

---


## 🙏 Acknowledgments

- Spring Boot Documentation
- React Documentation
- Tailwind CSS Framework
- PostgreSQL Community
- Stack Overflow Community

---


## 🚀 Future Enhancements

- [ ] Real-time notifications with WebSocket
- [ ] Email verification system
- [ ] Advanced analytics dashboard
- [ ] Mobile application (React Native)
- [ ] Bulk file upload
- [ ] Certificate generator
- [ ] Integration with Google Classroom
- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] Export achievements as PDF


