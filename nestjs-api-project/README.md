# NestJS REST API Application

This is a simple REST API application built with NestJS, TypeScript, TypeORM (SQLite), JWT authentication, Redis for token/session management, and e2e testing.

## Features

- **User Authentication**: Register and login users with JWT tokens.
- **Product Management**: CRUD operations for products, associated with users.
- **SQL Database**: Data persistence using SQLite via TypeORM.
- **JWT Authentication**: Secure API endpoints using JWT tokens.
- **Redis for Session Management**: Store tokens and manage sessions using Redis.
- **Clean Architecture**: Organized project structure with clear separation of concerns.
- **E2E Testing**: Comprehensive end-to-end tests for authentication and protected routes.

## Project Pattern: Clean Architecture with Modular Design

This project follows a clean architecture approach, emphasizing separation of concerns and maintainability. The application is divided into distinct modules, each responsible for a specific domain (e.g., `Auth`, `Users`, `Products`).

### Why this pattern?

1.  **Separation of Concerns**: Each module and layer (controllers, services, entities) has a single responsibility, making the codebase easier to understand, develop, and test.
2.  **Maintainability**: Changes in one part of the application (e.g., database technology) have minimal impact on other parts, as dependencies flow inwards.
3.  **Testability**: Business logic in services can be tested independently of controllers and database interactions.
4.  **Scalability**: The modular structure allows for easier scaling and distribution of development efforts across teams.
5.  **Flexibility**: The core business logic is independent of frameworks and external tools, allowing for easier migration or adaptation to new technologies.

### Folder Structure

-   `src/auth`: Handles user authentication, JWT generation, and validation.
-   `src/users`: Manages user-related operations and data.
-   `src/products`: Manages product-related operations and data.
-   `src/common`: Contains shared utilities like guards and decorators.
-   `src/config`: Stores application configuration.

## Getting Started

### Prerequisites

-   Node.js (LTS version)
-   npm
-   Redis server running (e.g., via Docker or local installation)

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd nestjs-api-project
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

### Environment Variables

Create a `.env` file in the project root with the following content:

```env
JWT_SECRET=supersecretkey
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Running the Application

```bash
# development mode
npm run start:dev
```

The API will be available at `http://localhost:3000` (or your specified PORT).

### Running Tests

```bash
# e2e tests
npm run test:e2e
```

## API Endpoints

### Authentication

-   `POST /users/register`: Register a new user.
    -   Body: `{ "username": "string", "password": "string" }`
-   `POST /auth/login`: Login a user and receive a JWT cookie.
    -   Body: `{ "username": "string", "password": "string" }`

### Products (Protected Routes - requires JWT cookie)

-   `POST /products`: Create a new product.
    -   Body: `{ "name": "string", "description": "string", "price": "number" }`
-   `GET /products`: Get all products for the authenticated user.
-   `GET /products/:id`: Get a single product by ID for the authenticated user.
-   `PUT /products/:id`: Update a product by ID for the authenticated user.
    -   Body: `{ "name"?: "string", "description"?: "string", "price"?: "number" }`
-   `DELETE /products/:id`: Delete a product by ID for the authenticated user.