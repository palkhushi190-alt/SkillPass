# SkillPass

### A workspace for skills, evidence, and career readiness.

SkillPass helps users organize their professional profiles, document their skills, and explore their readiness for target roles. The project combines a web interface with a Node.js backend and a MySQL database.

## Overview

Building a professional profile involves more than listing qualifications. SkillPass brings skill tracking, supporting evidence, role requirements, and project recommendations into one workspace.

The application includes dedicated pages for:

- **Dashboard** — an overview of the user's workspace.
- **Profile** — personal and professional information.
- **Skills** — a central area for managing skills.
- **Evidence** — supporting documents and records.
- **Role Readiness** — alignment with target role requirements.
- **Skill Gaps** — areas for further development.
- **Recommendations** — suggested learning and project directions.
- **Digital Passport** — a consolidated professional profile.
- **Portfolio** — presentation of professional work.
- **Resume Analyzer** — a dedicated resume review interface.
- **Interview Preparation** — a dedicated preparation interface.
- **Account Settings** — user preferences and account management.

These pages represent the application's current scope. Individual workflows may continue to evolve during development.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express |
| Database | MySQL |
| Database Driver | mysql2 |
| Password Hashing | bcryptjs |
| Environment Configuration | dotenv |
| Development | nodemon |

## Getting Started

### Prerequisites

Before running SkillPass, install:

- A supported Node.js LTS release and npm.
- MySQL.
- Git.
- A local static server for the frontend, such as the Live Server extension in Visual Studio Code.

Ensure MySQL is running before initializing the database.

### 1. Clone the Repository

```bash
git clone https://github.com/palkhushi190-alt/SkillPass.git
cd SkillPass
```

### 2. Install Dependencies

Run the following command from the project root:

```bash
npm install
```

### 3. Configure Environment Variables

Create a local `.env` file using the supplied example.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS or Linux:**

```bash
cp .env.example .env
```

Update `.env` with your local MySQL configuration:

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=skillpass_db
PORT=3000
```

Replace the example password with your own MySQL password. The configured database user must have the permissions needed to initialize the database.

### 4. Initialize the Database

```bash
npm run db:init
```

The database initialization code is located in `server/init-db.js`, with the schema and seed data in `server/schema.sql`.

### 5. Start the Backend

```bash
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

The backend uses the port configured in `.env`, with `3000` provided in the example configuration.

### 6. Open the Frontend

Open the project in Visual Studio Code and serve `index.html` using Live Server or another local static server.

Keep the backend running while using features that require database access. If your backend runs on a different host or port, check the API URL configuration in `js/app.js`.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Start the backend server. |
| `npm run dev` | Start the backend with nodemon. |
| `npm run db:init` | Run the database initialization script. |

## Project Structure

- `index.html` — application entry page.
- `pages/` — dashboard, account, skills, evidence, and career readiness pages.
- `css/` — application stylesheets.
- `js/app.js` — frontend application logic.
- `server/index.js` — backend server entry point.
- `server/db.js` — MySQL connection configuration.
- `server/init-db.js` — database initialization script.
- `server/schema.sql` — database schema and seed data.
- `.env.example` — example environment configuration.
- `.gitignore` — files and directories excluded from version control.
- `package.json` — project dependencies and npm scripts.
- `package-lock.json` — dependency lockfile.

## Troubleshooting

### Database connection fails

Confirm that MySQL is running and that the host, port, username, and password in `.env` are correct.

### Required database tables are missing

Check the database configuration, then run:

```bash
npm run db:init
```

### The frontend cannot reach the backend

Confirm that the backend is running and that the API URL used by the frontend matches the configured backend host and port.

## Contributing

Contributions are welcome.

1. Create a branch for your change.
2. Keep changes focused and clearly documented.
3. Verify the affected functionality locally.
4. Open a pull request describing the change and how it was checked.

## Local Configuration

Keep machine-specific settings in `.env`. The repository excludes `.env` and `node_modules/` through `.gitignore`.

Use `.env.example` to document configuration variables without publishing credentials.