import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "node:path";
import { db } from "./db.js";
import { PORT } from "./config.js";
import { createToken, hashPassword, verifyPassword, verifyToken } from "./auth.js";
import { loginSchema, registerSchema } from "./validation.js";
import type { UserRecord } from "./types.js";

const app = express();
const clientDistPath = path.resolve(process.cwd(), "client-dist");

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

function sendAuthCookie(res: express.Response, token: string) {
  res.cookie("auth_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  });
}

function sanitizeUser(user: UserRecord) {
  const createdAt = user.created_at.includes("T")
    ? user.created_at
    : `${user.created_at.replace(" ", "T")}Z`;

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    createdAt
  };
}

app.post("/api/auth/register", async (req, res) => {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: result.error.issues[0]?.message ?? "Invalid registration details."
    });
  }

  const { fullName, email, phone, city, password } = result.data;
  const existingUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email) as Pick<UserRecord, "id"> | undefined;

  if (existingUser) {
    return res.status(409).json({
      message: "An account already exists with this email."
    });
  }

  const passwordHash = await hashPassword(password);
  const createdAt = new Date().toISOString();
  const insert = db.prepare(
    "INSERT INTO users (full_name, email, phone, city, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const info = insert.run(fullName, email, phone, city, passwordHash, createdAt);
  const user = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(info.lastInsertRowid) as UserRecord;

  const token = createToken({
    id: user.id,
    email: user.email,
    fullName: user.full_name
  });
  sendAuthCookie(res, token);

  return res.status(201).json({
    message: "Account created successfully.",
    user: sanitizeUser(user)
  });
});

app.post("/api/auth/login", async (req, res) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: result.error.issues[0]?.message ?? "Invalid login details."
    });
  }

  const { email, password } = result.data;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as UserRecord | undefined;

  if (!user) {
    return res.status(401).json({
      message: "No account found for this email."
    });
  }

  const passwordMatches = await verifyPassword(password, user.password_hash);

  if (!passwordMatches) {
    return res.status(401).json({
      message: "Incorrect password. Please try again."
    });
  }

  const token = createToken({
    id: user.id,
    email: user.email,
    fullName: user.full_name
  });
  sendAuthCookie(res, token);

  return res.json({
    message: `Welcome back, ${user.full_name}.`,
    user: sanitizeUser(user)
  });
});

app.get("/api/auth/me", (req, res) => {
  const token = req.cookies.auth_token;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated." });
  }

  try {
    const payload = verifyToken(token);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(payload.id) as UserRecord | undefined;

    if (!user) {
      res.clearCookie("auth_token");
      return res.status(401).json({ message: "Session expired." });
    }

    return res.json({ user: sanitizeUser(user) });
  } catch {
    res.clearCookie("auth_token");
    return res.status(401).json({ message: "Session expired." });
  }
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie("auth_token");
  return res.json({ message: "Logged out successfully." });
});

app.use(express.static(clientDistPath));

app.get("/{*rest}", (_req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
