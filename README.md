# CyberPass Audit

A full-stack password audit and compliance platform built with Node.js, Express, TypeScript, React, and SQLite.

## Features

- **Password Strength Analysis** - Real-time entropy calculation, pattern detection, and scoring (0-100)
- **Breach Detection** - Check passwords against a database of 500+ common/breached passwords
- **Bulk Auditing** - Upload and audit multiple passwords at once
- **Compliance Checking** - Validate passwords against NIST SP 800-63, CIS, and PCI DSS standards
- **User Management** - Full CRUD for audit targets
- **Audit History** - Track all password audits with detailed results
- **Statistics Dashboard** - Visualize password strength distribution across your organization
- **Dark Security Theme** - Professional dark UI throughout

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- SQLite (better-sqlite3)
- JWT Authentication (jsonwebtoken)
- Zod Validation
- bcryptjs for password hashing
- Helmet for security headers
- CORS enabled

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Axios
- Recharts for data visualization
- React Hot Toast for notifications

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/cyberpass-audit.git
cd cyberpass-audit

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Configuration

Create a `.env` file in the backend directory:

```env
PORT=3001
JWT_SECRET=your-secret-key-change-in-production
```

### Running the Application

```bash
# Start the backend (from backend directory)
npm run dev

# Start the frontend (from frontend directory)
npm run dev
```

The backend runs on `http://localhost:3001` and the frontend on `http://localhost:5173`.

### Seeding a Default Admin User

```bash
# From the backend directory
curl -X POST http://localhost:3001/api/auth/seed-admin
```

Default credentials: `admin@cyberpass.local` / `Admin123!`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Password Audit
- `POST /api/audit/check` - Analyze a single password
- `POST /api/audit/bulk` - Bulk password analysis
- `GET /api/audit/history` - Get audit history
- `GET /api/audit/history/:id` - Get audit details
- `DELETE /api/audit/history/:id` - Delete audit record
- `GET /api/audit/stats` - Get audit statistics

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create a user
- `PUT /api/users/:id` - Update a user
- `DELETE /api/users/:id` - Delete a user

### Compliance
- `POST /api/compliance/check` - Check compliance standards
- `POST /api/compliance/check-all` - Check all compliance standards
- `POST /api/compliance/report` - Generate compliance report for a password

## Scoring Methodology

Scores range from 0-100 based on:
- **Length (up to 25 pts)** - Longer passwords score higher
- **Character Variety (up to 25 pts)** - Use of uppercase, lowercase, digits, and special characters
- **Entropy (up to 30 pts)** - Information entropy calculation
- **Pattern Penalties (up to -20 pts)** - Penalties for common patterns, repeated characters, sequential characters, and common passwords

### Score Tiers
- **0-20** - Very Weak
- **21-40** - Weak
- **41-60** - Moderate
- **61-80** - Strong
- **81-100** - Very Strong

## License

MIT
