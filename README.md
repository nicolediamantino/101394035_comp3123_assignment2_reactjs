# EmployeeHub — Employee Management System

**Course:** COMP 3123 — Full Stack Development I  
**Assignment:** Assignment 2 — React Frontend  
**Student:** Nicole Diamantino  
**Student ID:** 101394035

## 1. Project Overview

EmployeeHub is a full-stack employee management application developed using the MERN stack. It extends the Assignment 1 backend by introducing a React frontend, enhanced security, employee ownership, search functionality, profile picture management, and Docker deployment.

Users can register, log in, and securely manage their own employee records.

## 2. Technologies Used

### Frontend

- React
- Vite
- React Router DOM
- Axios
- Context API
- Custom CSS
- Nginx

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Helmet
- Express Validator
- Express Rate Limit
- Multer
- Morgan
- CORS
- dotenv

### Development and Deployment

- Docker
- Docker Compose
- Mongo Express
- Postman
- Git and GitHub

## 3. Application Architecture

The application follows a three-tier architecture:

React Frontend → Express REST API → MongoDB Database

The frontend communicates with the backend using Axios HTTP requests. The backend validates requests, authenticates users, enforces employee ownership, and communicates with MongoDB.

MongoDB is not accessed directly by the frontend.

## 4. Project Structure

```text
101394035_comp3123_assignment2_reactjs/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── screenshots/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 5. Application Features

- User registration and login
- JWT-based authentication
- Protected frontend routes
- Employee creation, viewing, updating, and deletion
- Per-user employee ownership
- Search by department and position
- Profile picture upload and preview
- Client-side and server-side validation
- Responsive user interface
- Logout and automatic redirection
- API error handling
- Local request logging
- Backend health monitoring

## 6. Installation and Setup

### Prerequisites

- Git
- Docker Desktop
- Docker Compose

### Clone the repository

```bash
git clone https://github.com/nicolediamantino/101394035_comp3123_assignment2_reactjs.git

cd 101394035_comp3123_assignment2_reactjs
```

### Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Generate a secure JWT secret:

```bash
openssl rand -hex 32
```

Replace the placeholder JWT secret in `backend/.env` with the generated value.

### Start the application

```bash
docker compose up --build -d
```

Check the running containers:

```bash
docker compose ps
```

### Application URLs

| Service | URL |
|---|---|
| React frontend | http://localhost:5173 |
| Express backend | http://localhost:3000 |
| Mongo Express | http://localhost:8085 |
| Backend health check | http://localhost:3000/health |

The application uses four Docker services: frontend, backend, MongoDB, and Mongo Express.

MongoDB data, uploaded profile pictures, and backend logs are stored in persistent Docker volumes.

### Stop the application

```bash
docker compose down
```

## 7. Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGODB_URI | MongoDB connection URI |
| JWT_SECRET | Secret used to sign JWT tokens |
| CORS_ORIGIN | Allowed frontend origin |

Example configuration:

```env
PORT=3000
MONGODB_URI=mongodb://mongo:27017/comp3123_assignment2
JWT_SECRET=replace_with_a_secure_random_secret
CORS_ORIGIN=http://localhost:5173
```

### Frontend

```env
VITE_API_URL=http://localhost:3000
```

Actual environment files and secrets are excluded from version control.

## 8. REST API Endpoints

| Method | Endpoint | Authentication | Success Status |
|---|---|---|---|
| POST | /api/v1/user/signup | No | 201 |
| POST | /api/v1/user/login | No | 200 |
| GET | /api/v1/emp/employees | Yes | 200 |
| POST | /api/v1/emp/employees | Yes | 201 |
| GET | /api/v1/emp/employees/:eid | Yes | 200 |
| PUT | /api/v1/emp/employees/:eid | Yes | 200 |
| DELETE | /api/v1/emp/employees?eid=:eid | Yes | 204 |
| GET | /api/v1/emp/employees/search | Yes | 200 |
| GET | /health | No | 200 |

### Employee Search

Employees can be searched by department, position, or both.

```text
GET /api/v1/emp/employees/search?department=Engineering

GET /api/v1/emp/employees/search?position=Developer

GET /api/v1/emp/employees/search?department=Engineering&position=Developer
```

Search is case-insensitive, supports partial matching, and returns only employees belonging to the authenticated user.

### Profile Picture Upload

Employee creation and update requests support multipart/form-data.

Supported fields:

- first_name
- last_name
- email
- position
- salary
- date_of_joining
- department
- profile_picture

Supported image formats are JPEG, PNG, and WebP, with a maximum file size of 2 MB.

Uploaded images receive unique filenames and are served through the backend uploads directory.

## 9. Authentication and Security

Users register with a username, email, and password. Passwords are hashed using bcrypt before being stored in MongoDB.

After successful login, the backend generates a JWT with a one-hour expiration time.

The frontend stores the token in localStorage and uses an Axios interceptor to include it in authenticated requests:

```text
Authorization: Bearer JWT_TOKEN
```

Security measures include:

- Password hashing with bcrypt
- JWT authentication middleware
- Per-user employee ownership using user_id
- Helmet security headers
- API rate limiting
- Restricted CORS configuration
- Backend input validation
- Profile picture type, signature, and size validation
- Unique uploaded filenames
- Environment-based secret management
- Sanitized error responses

Employee retrieval, search, update, and deletion operations are restricted to records owned by the authenticated user.

Invalid or expired authentication tokens cause the frontend to clear the stored token and redirect to the login page.

## 10. Frontend Routes

| Route | Description | Access |
|---|---|---|
| /login | User login | Public |
| /signup | User registration | Public |
| /employees | Employee dashboard | Protected |
| /employees/add | Add employee | Protected |
| /employees/:id | Employee details | Protected |
| /employees/:id/edit | Edit employee | Protected |
| Other routes | Not Found page | Public |

The frontend uses React Context API for authentication state, React Router for navigation, reusable components for employee forms and profile pictures, and a shared Axios instance for API communication.

## 11. Error Handling

The application handles the following HTTP response codes:

| Status | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid request or validation error |
| 401 | Unauthorized or invalid authentication |
| 403 | Forbidden access |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 429 | Too many requests |
| 500 | Internal server error |

The frontend displays user-friendly error messages, loading states, empty states, and operation feedback.

## 12. Postman Testing

An updated Postman collection is provided for testing the backend API.

To test the API:

1. Start the Docker containers.
2. Import or open the provided Postman collection.
3. Run the health-check request.
4. Register a test account.
5. Log in to obtain a JWT.
6. Create an employee with a profile picture.
7. Retrieve all employees.
8. Retrieve an employee by ID.
9. Update employee information.
10. Search by department and position.
11. Delete the test employee.
12. Send an unauthenticated request to verify authentication enforcement.

The collection includes scripts to store the JWT and employee ID automatically.

### Two-User Authorization Test Procedure

1. Register two different test accounts.
2. Log in as User A and create an employee.
3. Log in as User B and create a different employee.
4. Verify that each account only displays its own employees.
5. Search using the same department under both accounts.
6. Attempt to access or edit another user's employee using its direct URL.
7. Attempt unauthorized deletion through the API.
8. Verify that unauthorized operations are rejected.

These steps describe the intended security verification procedure.

## 13. Logging and Health Check

The backend uses Morgan and local logging middleware to record HTTP requests and application events.

Logs are stored in the backend logs directory and persisted using a Docker volume.

View backend logs:

```bash
docker compose logs backend
```

Inspect local log files:

```bash
docker compose exec backend ls -l /app/logs
```

Passwords, JWT tokens, and sensitive request bodies should not be included in logs.

The health-check endpoint is available at:

```text
http://localhost:3000/health
```

It reports backend availability and MongoDB connection health.

## 14. Sample Test Credentials

For marking purposes, the following fictional accounts can be registered using the signup page.

| Account | Username | Email | Password |
|---|---|---|---|
| User A | nicole_test | nicole@example.com | Test123456! |
| User B | second_test | second@example.com | Test123456! |

A fresh Docker installation may require registering these accounts before logging in.

These credentials are intended exclusively for local assignment testing.

## 15. Screenshots

### Docker Containers

![Docker Containers](screenshots/docker-containers.png)

### Backend Health Check

![Backend Health](screenshots/backend-health.png)

### React Frontend

![React Frontend](screenshots/docker-frontend.png)

### Mongo Express

![Mongo Express](screenshots/mongo-express.png)

## 16. Known Limitations

- JWT tokens are stored in localStorage, which simplifies authentication but introduces potential exposure to cross-site scripting attacks. Secure HttpOnly cookies would be preferable for a production application.
- Profile pictures are stored locally using a Docker volume rather than a cloud storage service.
- Uploaded images are served through a static backend directory.
- The application is configured for local Docker deployment.
- Mongo Express is intended for local development and database inspection only.
- A production deployment would require HTTPS, additional infrastructure security, and database access controls.

## 17. AI Usage Acknowledgment

ChatGPT was used as an AI-assisted development tool for implementation guidance, code generation, debugging, Docker configuration, API testing preparation, and documentation.

AI assistance is acknowledged in accordance with the assignment's AI usage requirements.

## 18. Author

Nicole Diamantino  
George Brown College  
Computer Programming and Analysis  
COMP 3123 — Full Stack Development I