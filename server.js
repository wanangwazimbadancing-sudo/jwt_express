const express = require("express");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");


const app = express();
dotenv.config();

const posts = [
  { id: 1, name: "wanangwa", content: "This is the content of post 1" },
  { id: 2, name: "maxwel", content: "This is the content of post 2" },
  { id: 3, name: "yuoo", content: "This is the content of post 3" },
];

// middlewares 

app.use(express.json());  
app.use(express.urlencoded({ extended: true }));




// authentication route

app.post("/login", (req, res) => {

const username = req.body.username;

const user = { name: username };

const accessToken = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET);

  res.json({ accessToken });
  res.send("Login successful");
});


//function to authenticate token

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) {
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  },{"algorithms": [process.env.ALGORITHM]});
};


//posts route with authentication middleware
app.get("/posts", authenticateToken, (req, res) => {

  res.json(posts.name === req.user.name ? posts : posts.filter(post => post.name === req.user.name));
});



app.listen(3000, () => {
  console.log("Server is running on port 3000");
});