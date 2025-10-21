# Online Magazine App - Plan & Instructions

This document outlines the architecture, schemas, endpoints, validations, file structure, and setup instructions for the Online Magazine App. The app allows users to register, confirm their email, log in, upload an optional avatar, and create/edit/delete articles linked to their account.

## Goals

- Implement secure user registration with optional avatar upload and email confirmation.
- Allow confirmed users to create and manage articles (CRUD).
- Use MongoDB, Joi, Multer, Nodemailer, and JWT.
- Provide clean, organized file structure and setup instructions.

## High-level Architecture

- Node.js + Express server
- MongoDB for data persistence (Mongoose ODM)
- Joi for request validation
- Multer for handling avatar file uploads (local storage by default)
- Nodemailer for sending confirmation emails
- JWT for authentication and authorization

## File structure (recommended)

- src/
  - app.js
  - server.js
  - config/
    - db.js
    - mailer.js
    - jwt.js
  - models/
    - User.js
    - Article.js
  - controllers/
    - authController.js
    - userController.js
    - articleController.js
  - routes/
    - auth.js
    - users.js
    - articles.js
  - middleware/
    - auth.js
    - upload.js
    - validate.js
  - validations/
    - auth.js
    - article.js
  - utils/
    - emailTemplates.js
  - uploads/
- .env.example
- package.json
- PLAN.md
- README.md

## Data models (Mongoose)

User

- name: String (required, min 2)
- email: String (required, unique, validated)
- password: String (hashed)
- avatar: String (path or URL, optional)
- isConfirmed: Boolean (default: false)
- confirmationToken: String (for email verification)
- timestamps

Article

- title: String (required)
- content: String (required)
- author: ObjectId (ref: 'User', required)
- published: Boolean (default: false)
- timestamps

## Validation (Joi)

- Registration: name (min 2), email (email), password (min 8 recommended), avatar (optional file handled by Multer)
- Login: email, password
- Article: title (min 3), content (min 10), published (boolean)

## Authentication & Authorization

- Passwords hashed with bcrypt (recommended 10-12 rounds)
- JWT signed with strong secret stored in env
- On login, return access token (and optionally refresh token)
- Protected routes: article creation, edit, delete — require valid JWT and ownership check for edits/deletes

## Email Confirmation Flow

1. User registers. Server creates user with isConfirmed=false and generates a confirmationToken (secure random string or JWT).
2. Send email via Nodemailer with a confirmation link: https://yourapp.com/auth/confirm?token=... or /auth/confirm/:token
3. When user clicks, server verifies token, sets isConfirmed=true, clears confirmationToken, and optionally issues JWT and/or redirects with welcome message.
4. Email content: includes personalized welcome using user's name.

## File upload (Multer)

- Use Multer middleware for avatar uploads.
- Validate file type (image/jpeg, image/png) and size (e.g., max 2-5MB).
- Store locally under `/uploads/avatars` by default and save relative path to `user.avatar`.

## Endpoints

Auth

- POST /api/auth/register
  - Body: { name, email, password }
  - Form-data for avatar upload: avatar (optional file)
  - Validations: Joi
  - Action: create user, hash password, create confirmationToken, send confirmation email
- GET /api/auth/confirm?token=...
  - Validates token, set user.isConfirmed=true
- POST /api/auth/login
  - Body: { email, password }
  - Action: validate credentials, check isConfirmed, return JWT

Users

- GET /api/users/me
  - Auth required
  - Returns user profile
- PUT /api/users/me
  - Auth required
  - Allow update of name, avatar (via multipart form-data), other profile fields

Articles

- POST /api/articles
  - Auth required, user must be confirmed
  - Body: { title, content, published }
  - Action: create article with author = req.user.id
- GET /api/articles
  - Public: list articles
- GET /api/articles/:id
  - Public: get article
- PUT /api/articles/:id
  - Auth required: only author can update
- DELETE /api/articles/:id
  - Auth required: only author can delete

## Security considerations

- Hash passwords with bcrypt and never store plaintext.
- Use HTTPS for all endpoints (especially for email links and token exchange).
- Protect against mass assignment: only allow whitelisted fields to be set.
- Validate file uploads and sanitize filenames.
- Use environment variables for secrets, DB URI, and SMTP credentials.

## Environment variables (.env)

- PORT=3000
- MONGODB_URI=
- JWT_SECRET=
- JWT_EXPIRES_IN=1h
- SMTP_HOST=
- SMTP_PORT=
- SMTP_USER=
- SMTP_PASS=
- BASE_URL=http://localhost:3000

Create `.env.example` with the keys above but empty values.

## Setup & Quickstart

1. Install dependencies (npm example)

```powershell
cd c:\Users\ahmad\Documents\projects\backend
npm init -y
npm install express mongoose joi multer nodemailer jsonwebtoken bcrypt dotenv
npm install --save-dev nodemon eslint
```

2. Create `.env` file (use `.env.example` as template)
3. Start the server

```powershell
npm run dev
```

4. Testing flows

- Register with POST /api/auth/register (multipart/form-data if uploading avatar)
- Check inbox for confirmation email and visit confirmation link
- Login with POST /api/auth/login to receive JWT
- Use Authorization: Bearer <token> for protected article endpoints

## Minimal sample code snippets

- Joi registration schema (in `src/validations/auth.js`):

```js
const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

module.exports = { registerSchema };
```

- Mongoose User model (in `src/models/User.js`) - outline

```js
const mongoose = require("mongoose");
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, minlength: 2 },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatar: String,
    isConfirmed: { type: Boolean, default: false },
    confirmationToken: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
```

## Next steps (implementation plan)

1. Implement models (`User`, `Article`) and DB connection.
2. Implement auth routes and controllers with Joi validation, bcrypt hashing, JWT issuance.
3. Wire up Multer for avatar uploads and add avatar handling in registration and profile updates.
4. Configure Nodemailer and create confirmation email flow.
5. Implement article routes and ownership checks.

---

### This plan assumes a Node.js + Express backend.
