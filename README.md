# TicketMind – AI-Powered Customer Support Platform

TicketMind is a full-stack customer support and ticket management platform designed to help organizations manage customer issues, track support requests, and streamline communication between customers, support agents, and administrators.

The platform provides role-based access control, ticket assignment, status tracking, comments, and activity history. AI-powered support capabilities using Amazon Bedrock are planned for a future development phase.

## Key Features

### Authentication & Security
- User registration and login.
- JWT-based stateless authentication.
- Short-lived access tokens and refresh tokens.
- Refresh-token rotation and revocation.
- HttpOnly cookies for refresh-token storage.
- Role-based access control.

### Ticket Management
- Create, view, update, and delete tickets.
- Soft deletion of tickets.
- Ticket priority management.
- Ticket status management with controlled status transitions.
- Assign tickets to support agents.
- View tickets based on user roles and ownership.

### Comments & Activity History
- Add comments to tickets.
- View ticket conversations.
- Track ticket activities and changes.
- Record actions such as ticket creation, assignment, status changes, and comments.

### Role-Based Access

| Role | Capabilities |
|---|---|
| USER | Create tickets, view their own tickets, comment, and reopen resolved tickets |
| SUPPORT_AGENT | View assigned and created tickets, manage support requests, assign tickets, and update ticket statuses |
| ADMIN | Manage and oversee tickets, assign support agents, and manage ticket priorities |

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 21, TypeScript, Angular Material |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| API Documentation | Springdoc OpenAPI / Swagger |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |

## Architecture

TicketMind follows a layered backend architecture:

- **Controller Layer:** Handles HTTP requests and API responses.
- **Service Layer:** Contains business logic and authorization-related checks.
- **Repository Layer:** Handles database operations using Spring Data JPA.
- **Entity Layer:** Represents database entities.
- **DTO Layer:** Controls the data exchanged between the frontend and backend.

The Angular frontend uses services to communicate with the REST API and standalone components for the user interface.

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Log out and revoke refresh token |
| GET | `/tickets/my` | Retrieve the current user's tickets |
| GET | `/tickets/all` | Retrieve all active tickets available to administrators and support agents |
| GET | `/tickets/assigned` | Retrieve tickets assigned to the current support agent |
| GET | `/tickets/{id}` | Retrieve ticket details |
| POST | `/tickets` | Create a ticket |
| PUT | `/tickets/{id}` | Update ticket details |
| DELETE | `/tickets/{id}` | Soft-delete a ticket |
| PATCH | `/tickets/{id}/status` | Update ticket status |
| PATCH | `/tickets/{id}/assign` | Assign a support agent |
| GET | `/tickets/{id}/comments` | Retrieve ticket comments |
| POST | `/tickets/{id}/comments` | Add a comment |
| GET | `/tickets/{id}/history` | Retrieve ticket activity history |
| GET | `/users/support-agents` | Retrieve available support agents |

## Running the Project Locally

### Prerequisites

- Java 21
- Maven
- Node.js and npm
- PostgreSQL
- Angular CLI

### Backend

1. Clone the repository.
2. Create a PostgreSQL database named `TicketMind`.
3. Configure the database connection and JWT settings in your backend configuration.
4. Run the Spring Boot application:

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

### Frontend

Navigate to the Angular project directory:

```bash
cd ticketmind-frontend
npm install
ng serve
```

Open:

```text
http://localhost:4200
```

### API Documentation

Once the backend is running, access Swagger UI at:

```text
http://localhost:8080/swagger
```

## Future Enhancements

- AI-powered customer support using Amazon Bedrock and Spring AI.
- AI-generated ticket summaries and suggested responses.
- Automatic ticket categorization and priority recommendations.
- AWS cloud deployment.
- Automated testing and CI/CD pipelines.
- Monitoring and production logging.

## Project Status

Core authentication, ticket management, role-based access, ticket assignment, comments, and activity history have been implemented. AI integration, AWS deployment, and further production-readiness improvements are planned.

---

**TicketMind** – Making customer support more organized, efficient, and intelligent.