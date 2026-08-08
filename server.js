const express = require("express");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");


dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const ALGORITHM = process.env.ALGORITHM || "HS256";
if (!ACCESS_TOKEN_SECRET) {
  console.error("Missing ACCESS_TOKEN_SECRET in environment; exiting.");
  process.exit(1);
}

const posts = [
  { id: 1, name: "wanangwa", content: "This is the content of post 1" },
  { id: 2, name: "maxwel", content: "This is the content of post 2" },
  { id: 3, name: "yuoo", content: "This is the content of post 3" },
];

// Authentication route
app.post("/login", (req, res) => {
  const username = req.body && req.body.username;
  if (!username) {
    return res.status(400).json({ error: "username is required" });
  }

  const user = { name: username };

  // Sign token with algorithm and expiry
  const accessToken = jwt.sign(user, ACCESS_TOKEN_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: "1h",
  });

  return res.json({ accessToken });
});

// Middleware to authenticate token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.sendStatus(401); // Unauthorized
  }

  // Options must come before the callback
  jwt.verify(
    token,
    ACCESS_TOKEN_SECRET,
    { algorithms: [ALGORITHM] },
    (err, user) => {
      if (err) {
        return res.sendStatus(403); // Forbidden
      }
      req.user = user;
      next();
    }
  );
};

// Protected posts route
app.get("/posts", authenticateToken, (req, res) => {
  // Return only posts that belong to the authenticated user
  const userPosts = posts.filter((post) => post.name === req.user.name);
  res.json(userPosts);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
