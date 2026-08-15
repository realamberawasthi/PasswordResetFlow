# Password Reset Flow — Full Stack Web Application

A complete, production-ready full-stack application implementing a secure **Password Reset Flow** with email verification, token expiration, cryptographic hashing, and database updating, built for the GUVI assignment.

---

## 🌟 Features

- **User Registration & Authentication**: User sign-up with client-side & server-side validation, duplicate email prevention, and `bcryptjs` password hashing.
- **Secure Password Reset Request**: Generates 32-byte cryptographic random tokens using Node.js `crypto.randomBytes()`.
- **Token Hashing & Expiration**: Stores SHA-256 hashed reset tokens with a 15-minute expiration timestamp (`resetPasswordExpires`) in MongoDB. Sends raw unhashed tokens in email links for maximum security compliance.
- **Automated Email Service (Nodemailer)**: Sends responsive HTML password reset emails with clickable links. Supports live SMTP (Gmail, SendGrid, etc.) with automatic fallback to Ethereal Test SMTP for seamless local development out of the box.
- **Token Verification & State Handling**: Validates reset links before rendering the reset form. Handles invalid tokens and expired tokens with distinct Bootstrap alert UI messages ("Password reset link has expired...").
- **One-time Token Consumption**: Clears `resetPasswordToken` and `resetPasswordExpires` from MongoDB upon successful reset to prevent link reuse.
- **Responsive Bootstrap 5 UI**: Fully mobile-responsive interface with loading indicators, clear feedback alerts, and clean navigation.
- **GitHub & Render Ready**: Includes `.gitignore`, `.env.example` templates, Render 0.0.0.0 host binding, and zero hardcoded secrets.

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), Bootstrap 5, Bootstrap Icons, Axios, React Router DOM.
- **Backend**: Node.js, Express.js, MongoDB, Mongoose.
- **Security**: Node.js `crypto` module (random token generation & SHA-256 hashing), `bcryptjs` (password hashing).
- **Email**: Nodemailer (SMTP / Ethereal Test Account).
- **Deployment & Tooling**: Git, GitHub, Render, Postman.

---

## 📁 Project Structure

```
PasswordResetFlow/
├── client/                                  # React.js (Vite) Frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── AlertMessage.jsx            # Reusable Bootstrap alert component
│   │   │   ├── LoadingSpinner.jsx          # Reusable loading indicator
│   │   │   └── Navbar.jsx                  # Navigation bar
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx           # Authenticated user landing page
│   │   │   ├── ForgotPasswordPage.jsx      # Email submission page
│   │   │   ├── LoginPage.jsx               # User login page
│   │   │   ├── RegisterPage.jsx            # User registration page
│   │   │   └── ResetPasswordPage.jsx       # Reset token verification & new password form
│   │   ├── services/
│   │   │   └── api.js                      # Axios API service module
│   │   ├── App.jsx                         # Main app routing & layout
│   │   ├── index.css                       # Custom CSS & theme styling
│   │   └── main.jsx                        # React entry point with Bootstrap imports
│   ├── .env.example                        # Client environment variable template
│   ├── index.html                          # HTML template
│   ├── package.json                        # Client dependencies & scripts
│   └── vite.config.js                      # Vite configuration
│
├── server/                                  # Express.js & Node.js Backend
│   ├── config/
│   │   └── db.js                           # MongoDB Mongoose connection
│   ├── controllers/
│   │   └── authController.js               # Auth & Password Reset business logic
│   ├── middleware/
│   │   └── errorMiddleware.js              # Centralized 404 & error handlers
│   ├── models/
│   │   └── User.js                         # Mongoose User schema model
│   ├── routes/
│   │   └── authRoutes.js                   # Express auth route definitions
│   ├── tests/
│   │   └── verify_flow.js                  # Automated integration verification test
│   ├── utils/
│   │   ├── sendEmail.js                    # Nodemailer email sender
│   │   └── tokenUtils.js                   # Crypto random byte token generator & hash utility
│   ├── .env.example                        # Server environment variable template
│   ├── package.json                        # Server dependencies & scripts
│   └── server.js                           # Server entry point
│
├── Postman/
│   └── Password_Reset_Flow.postman_collection.json  # Exported Postman Collection
│
├── .gitignore                              # Git ignore rules protecting secrets & node_modules
└── README.md                               # Project documentation
```

---

## ⚡ Quick Start & Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) installed locally or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster connection string.

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/password-reset.git
cd password-reset
```

### 2. Configure Environment Variables

#### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and update values if needed:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/password_reset_db
FRONTEND_URL=http://localhost:5173

# Nodemailer Email Configuration
# Leave EMAIL_USER blank or as 'ethereal' to automatically use Ethereal Test SMTP in local development
EMAIL_USER=
EMAIL_PASS=
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
EMAIL_FROM=Password Reset App <no-reply@passwordreset.com>
```

#### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Running the Application

### Option A: Run Backend Server
```bash
cd server
npm install
npm run dev
```
*Backend will start on `http://localhost:5000`.*

### Option B: Run Frontend Client
In a new terminal window:
```bash
cd client
npm install
npm run dev
```
*Frontend will start on `http://localhost:5173`.*

---

## 🧪 Testing the Complete Password Reset Flow

### Automated Integration Test Script
Run the automated integration test script which programmatically tests user registration, token generation, valid verification, invalid tokens, expired tokens (15-min expiration check), password resetting, token deletion, and new password verification:
```bash
cd server
npm test
```

### Manual Step-by-Step Walkthrough

1. **Register User**:
   - Open `http://localhost:5173/register`.
   - Register a user with name, email, and password.

2. **Login**:
   - Navigate to `http://localhost:5173/login` and log in with your credentials.

3. **Request Password Reset**:
   - Go to `http://localhost:5173/forgot-password`.
   - Enter your registered email and click **Send Reset Link**.
   - If using Ethereal Test SMTP (default local mode), an interactive **Ethereal Email Preview Link** box will appear in the UI and log to the server console. Click it to view the email.

4. **Click Email Reset Link**:
   - Click the reset password link in the email (`http://localhost:5173/reset-password/<RAW_TOKEN>`).

5. **Token Verification**:
   - The React frontend calls `GET /api/auth/reset-password/:token`.
   - The backend hashes the raw token and verifies it against `resetPasswordToken` and `resetPasswordExpires` in MongoDB.

6. **Reset Password**:
   - If valid, the reset form renders. Enter your new password and confirm it.
   - Click **Reset Password**.
   - The backend hashes the new password with `bcryptjs`, updates MongoDB, and clears `resetPasswordToken` and `resetPasswordExpires`.

7. **Token Prevention & Reuse Check**:
   - Try clicking or opening the same reset link again.
   - The server rejects it with `"Invalid password reset link."` because the reset token was cleared after use.

8. **Expired Link Check**:
   - Links accessed after 15 minutes trigger the warning alert: `"Password reset link has expired. Please request a new password reset link."`

---

## 📡 API Endpoints Specification

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user | `{ "name", "email", "password" }` | `201 Created` |
| `POST` | `/api/auth/login` | Authenticate user | `{ "email", "password" }` | `200 OK` |
| `POST` | `/api/auth/forgot-password` | Request password reset email | `{ "email" }` | `200 OK` |
| `GET` | `/api/auth/reset-password/:token` | Verify reset token & expiry | None | `200 OK` (Valid) / `400` (Invalid/Expired) |
| `POST` | `/api/auth/reset-password/:token` | Set new password & clear token | `{ "password" }` | `200 OK` |

---

## 📬 Testing with Postman

Import the included collection into Postman:
`Postman/Password_Reset_Flow.postman_collection.json`

Set the collection variable `baseUrl` to `http://localhost:5000/api`.

---

## 🔒 Security Best Practices Implemented

- **No Plaintext Passwords**: Passwords are continuously hashed using `bcryptjs` before DB insertion.
- **Cryptographic Random Tokens**: Tokens are generated via `crypto.randomBytes(32)` instead of `Math.random()`.
- **Hashed Token Storage**: Raw tokens sent via email are hashed with SHA-256 before storing in MongoDB.
- **Strict Expiration Enforcement**: Database query enforces `resetPasswordExpires > Date.now()`.
- **Token Cleanup**: `resetPasswordToken` and `resetPasswordExpires` fields are unset upon password reset completion.
- **Environment Isolation**: `.gitignore` blocks `.env`, `.env.local`, and `node_modules` from Git commits.

---

## ☁️ Deploying Backend to Render

1. Push your repository to GitHub (ensure `.env` is NOT committed).
2. Log in to [Render](https://render.com) and create a **New Web Service**.
3. Connect your GitHub repository and select the `server` directory as Root Directory (or set root directory to `server`).
4. Configure Build and Start commands:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables in Render Dashboard:
   - `PORT`: `5000`
   - `MONGO_URI`: Your MongoDB Atlas Connection String
   - `FRONTEND_URL`: Your Deployed Frontend URL (e.g., `https://password-reset.onrender.com` or Vercel/Netlify URL)
   - `EMAIL_USER`: Your SMTP Email Address
   - `EMAIL_PASS`: Your SMTP App Password
   - `SMTP_HOST`: `smtp.gmail.com`
   - `SMTP_PORT`: `587`
