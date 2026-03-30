const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from the client directory
app.use(express.static(path.join(__dirname, '../client')));

// ===== TEMP DATA =====
let users = [];
let scores = [];

// ===== HOME =====
app.get("/", (req, res) => {
  res.send("Server Running");
});

// ===== REGISTER =====
app.post("/register", (req, res) => {
  const { email, password } = req.body;

  users.push({
    id: Date.now(),
    email,
    password
  });

  res.send("Registered successfully");
});

// ===== LOGIN =====
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (user) {
    res.json({ userId: user.id });
  } else {
    res.status(400).send("Invalid credentials");
  }
});

// ===== ADD SCORE (ONLY LAST 5) =====
app.post("/add-score", (req, res) => {
  const { userId, score } = req.body;

  if (score < 1 || score > 45) {
    return res.status(400).send("Score must be between 1 and 45");
  }

  let userScores = scores.filter(s => s.userId === userId);

  if (userScores.length >= 5) {
    const oldest = userScores[0];
    scores = scores.filter(s => s !== oldest);
  }

  scores.push({
    userId,
    score,
    date: new Date()
  });

  res.send("Score added");
});

// ===== GET SCORES =====
app.get("/scores/:userId", (req, res) => {
  const userId = Number(req.params.userId);

  const userScores = scores
    .filter(s => s.userId === userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(userScores);
});

// ===== DRAW SYSTEM =====
app.get("/draw", (req, res) => {
  const winningNumber = Math.floor(Math.random() * 45) + 1;

  const winners = scores.filter(s => s.score === winningNumber);

  res.json({
    winningNumber,
    winners
  });
});

// ===== START SERVER =====
app.listen(5000, () => {
  console.log("Server running on port 5000");
});