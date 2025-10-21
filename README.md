# Online Magazine API

A Node.js/Express API for an online magazine platform with user authentication and article management.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with required variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

## API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "User Name",
  "email": "user@example.com",
  "password": "password123"
}
```
- Returns: Message to check email for confirmation

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```
- Returns: JWT token

#### Confirm Email
```http
GET /api/auth/confirm?token=confirmation_token
```
- Returns: Confirmation success message

#### Resend Confirmation
```http
POST /api/auth/resend-confirmation
Content-Type: application/json

{
  "email": "user@example.com"
}
```
- Returns: Message that confirmation email was sent

### Articles

#### List Articles
```http
GET /api/articles
Authorization: Bearer your_jwt_token
```
- Without auth: Returns only published articles
- With auth: Returns published articles + user's private articles
- Each article includes `isOwner` flag

#### Get Single Article
```http
GET /api/articles/:id
Authorization: Bearer your_jwt_token
```
- Returns: Article details with `isOwner` flag

#### Create Article
```http
POST /api/articles
Authorization: Bearer your_jwt_token
Content-Type: application/json

{
  "title": "Article Title",
  "content": "Article content here...",
  "published": false
}
```
- Requires: Confirmed email
- Returns: Created article

#### Update Article
```http
PUT /api/articles/:id
Authorization: Bearer your_jwt_token
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content...",
  "published": true
}
```
- Requires: Article ownership
- Returns: Updated article

#### Delete Article
```http
DELETE /api/articles/:id
Authorization: Bearer your_jwt_token
```
- Requires: Article ownership
- Returns: Success message

### User Profile

#### Get Profile
```http
GET /api/users/me
Authorization: Bearer your_jwt_token
```
- Returns: User profile without sensitive data

#### Update Profile
```http
PUT /api/users/me
Authorization: Bearer your_jwt_token
Content-Type: multipart/form-data

name: "Updated Name"
avatar: [file]
```
- Supports: Name update and avatar upload
- Returns: Updated user profile

## Authentication

- Include JWT token in Authorization header: `Bearer your_token`
- Token expires based on JWT_EXPIRES_IN env variable
- Email confirmation required for article creation

## File Upload

- Avatars are stored in `/uploads/avatars`
- Supported formats: JPEG, PNG
- Max file size: 5MB

## Security Features

- Password hashing with bcrypt
- JWT for authentication
- Email domain validation
- File upload validation
- Owner-only article modifications