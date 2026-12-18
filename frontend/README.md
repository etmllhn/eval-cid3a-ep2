# React Frontend

This is a React frontend for a blog application. It consumes a REST API provided by the backend.

The API is available at `http://localhost:5173`.

**Minimum requirements:**

- Node.js 20.x
- npm 10.x

## Setup & Installation

1.  **Navigate to the frontend directory:**

    ```bash
    cd frontend
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configure environment variables:**

    Copy the example file and configure your environment:

    ```bash
    cp .env.example .env
    ```

    Edit `.env` with your values:

    | Variable       | Description     | Example                 |
    | -------------- | --------------- | ----------------------- |
    | `VITE_API_URL` | Backend API URL | `http://localhost:5050` |

## Running the Application

1.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

## Configuration

The API URL is configured via the `VITE_API_URL` environment variable in the `.env` file. This variable is used in `src/contexts/AuthContext.jsx` to connect to the backend API.

## Testing

Run the test suite with Vitest on development mode (hot reloading):

```bash
npm run test
```

To run the tests in CI mode (headless), use:

```bash
npm run test:ci
```

> The backend not need to be running before running the unit tests, because the tests mocked the API calls.

### Test Coverage

- **Login** (4 tests): Form rendering, login submission, error handling
- **Register** (4 tests): Form rendering, registration, error handling
- **Home** (12 tests): Post list, empty state, edit button visibility, tag display, tag filtering, clear filter, HTML stripping for previews
- **PostDetail** (8 tests): Post rendering, HTML content display, image handling, comments display, comment form authentication
- **ProtectedRoute** (5 tests): Auth redirect, admin access control

**Total: 33 tests**
