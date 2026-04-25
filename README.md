# Secure Login Page

A modern full-stack login app built with:

- React 19 + TypeScript
- Express 5 + TypeScript
- SQLite database
- Bcrypt password hashing

## Features

- User registration with basic details
- Secure login
- Passwords stored as one-way hashes, never plain text
- Protected welcome page
- Error handling for invalid email, wrong password, duplicate account, and missing session

## Run locally

```bash
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and backend API runs on `http://localhost:4000`.

## Production build

```bash
npm run build
npm start
```

## Security note

Passwords are hashed using bcrypt before being stored in SQLite. That means even if someone opens the database directly, they still cannot see the original password.
