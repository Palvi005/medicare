// server.js - sessional in-memory backend
const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const cors = require("cors");
app.use(cors());

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));


app.use(session({
  secret: "temporary_secret_key_change_if_you-like",
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 } // 1 hour (you can change)
}));

// In-memory storage (sessional)
const sessionUsers = [];        // all registered users in this server run
const sessionAppointments = []; // all appointments in this server run

// Serve index.html by default
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Register endpoint
app.post("/register", (req, res) => {
  const { name, email, password, gender } = req.body;
  if (!name || !email || !password) {
    return res.status(400).send("Please provide name, email and password.");
  }

  // Check duplicate email (in-session)
  const existing = sessionUsers.find(u => u.email === email);
  if (existing) return res.status(400).send("User with this email already registered in this session.");

  const user = { id: Date.now(), name, email, gender };
  // Save to session storage and global session array
  req.session.user = { id: user.id, name: user.name, email: user.email };
  sessionUsers.push(user);

  res.send("✅ Registration successful (sessional).");
});

// Appointment endpoint
app.post("/appointment", (req, res) => {
  const { name, email, phone, department, date } = req.body;
  if (!name || !email || !phone || !department || !date) {
    return res.status(400).send("Please fill all appointment fields.");
  }
  const appointment = { id: Date.now(), name, email, phone, department, date, createdAt: new Date() };
  // Optionally attach to session as last appointment
  if (!req.session.appointments) req.session.appointments = [];
  req.session.appointments.push(appointment);

  sessionAppointments.push(appointment);

  res.send("✅ Appointment booked successfully (sessional).");
});

// Endpoint to view session user (browser)
app.get("/me", (req, res) => {
  if (req.session.user) return res.json({ loggedIn: true, user: req.session.user });
  return res.json({ loggedIn: false });
});

// Endpoint to view all sessional users (for debugging/admin)
app.get("/session-users", (req, res) => {
  res.json(sessionUsers);
});

// Endpoint to view all sessional appointments (for debugging/admin)
app.get("/session-appointments", (req, res) => {
  res.json(sessionAppointments);
});

// Simple logout (destroy session)
app.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.send("Error logging out.");
    res.redirect("/");
  });
});

app.listen(PORT, () => console.log(`🚀 Server running: http://localhost:${PORT}`));
