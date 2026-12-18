# Flask Backend

This is a Flask backend for a blog application. It provides a REST API for the frontend to consume.

The API is available at `http://localhost:5050`.

**Minimum requirements:**

- Python 3.x

## Setup & Installation (in local environment)

1.  **Navigate to the backend directory:**

    ```bash
    cd backend
    ```

2.  **Create a virtual environment:**

    ```bash
    python -m venv .venv
    ```

3.  **Activate the virtual environment:**

    - **Mac/Linux:**

      ```bash
      source .venv/bin/activate
      ```

    - **Windows:**

      ```bash
      # on cmd prompt
      .venv\Scripts\activate

      # or on Git Bash
      .venv/Scripts/activate

      # or on PowerShell
      .venv/Scripts/Activate.ps1
      ```

4.  **Install dependencies:**

    ```bash
    pip install -r requirements.txt
    ```

5.  **Configure environment variables:**

    Copy the example file and configure your environment:

    ```bash
    cp .env.example .env
    ```

    Edit `.env` with your values:

    | Variable       | Description                   | Example                 |
    | -------------- | ----------------------------- | ----------------------- |
    | `SECRET_KEY`   | Secret key for Flask sessions | `your_secret_key_here`  |
    | `DATABASE_URI` | Database connection string    | `sqlite:///blog.db`     |
    | `CORS_ORIGINS` | Allowed origins for CORS      | `http://localhost:5173` |

    > Be careful with the `CORS_ORIGINS` value. It should be the same as the URL of your running frontend.

    **Generate a SECRET_KEY** (works on Windows PowerShell, Git Bash, Mac/Linux):

    ```bash
    python -c "import secrets; print(secrets.token_hex(32))"
    ```

6.  **Initialize the Database:**
    The database should be initialized with migrations.

    ```bash
    python -m flask db upgrade
    ```

    _(If you need to reset: `rm instance/blog.db`, then `python -m flask db upgrade`)_

7.  **Create an Admin User (Optional):**
    First register a user via the frontend, then run:

    ```bash
    python make_admin.py <username>
    ```

    The admin user will be able to edit and delete posts and comments of any user.

## Running the Application

1.  **Start the Flask development server:**
    ```bash
    python -m flask run -p 5050
    ```
    The API will be available at `http://localhost:5050`.

## Testing

Run the test suite with pytest:

```bash
python -m pytest tests/ -v
```

This runs 45 unit tests covering models, authentication, posts, comments, and tags.

### Test Coverage

- **Models** (5 tests): Password hashing, post/comment serialization
- **Auth** (9 tests): Register, login, logout, current user
- **Posts** (13 tests): CRUD with auth/permission checks
- **Comments** (3 tests): Add comment with auth check
- **Tags** (15 tests): Tag CRUD, post tagging, tag normalization, filtering by tag

**Total: 45 tests**

## Linting

Check Python syntax errors with:

```bash
python -m py_compile app.py models.py routes.py make_admin.py
```

This uses Python's built-in `py_compile` module to verify that all files have valid Python syntax. If there are no errors, the command produces no output. If there's a syntax error, it will display the file, line number, and error message.

### Flake8

For more comprehensive linting, use flake8:

```bash
python -m flake8 --select=E,W,F app.py models.py routes.py make_admin.py
```

The `--select` option specifies which error codes to check:

- **E**: PEP 8 errors (style violations)
- **W**: PEP 8 warnings (style suggestions)
- **F**: PyFlakes errors (undefined names, unused imports, etc.)

## Makefile

A `Makefile` is provided to simplify common tasks. To use it, run commands with `make <target>`:

| Command        | Description                                       |
| -------------- | ------------------------------------------------- |
| `make install` | Install all dependencies from `requirements.txt`  |
| `make test`    | Run the test suite with pytest                    |
| `make lint`    | Check Python files for syntax errors              |
| `make flake8`  | Run flake8 linter with common error codes (E,W,F) |

**Tip**: `.PHONY` in the Makefile ensures your commands always run, regardless of whether files with those names exist.

**Windows Users**: The `make` command is not available by default on Windows. You can either:

- Use [Git Bash](https://git-scm.com/downloads) which includes `make`
- Install `make` via [Chocolatey](https://chocolatey.org/): `choco install make`
- Run the commands directly (e.g., `pip install -r requirements.txt` instead of `make install`)
