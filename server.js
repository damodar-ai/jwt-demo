const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json());
app.use(express.static("public"));
const SECRET_KEY = "mysecretkey";
// Temporary users
const users = [
    {id: 1,username: "student",password: "123",role: "student"},
    {id: 2,username: "admin",password: "123",role: "admin"}
];
// LOGIN - Authentication
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const user = users.find(
        u => u.username === username && u.password === password
    );
    if (!user) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }
    const token = jwt.sign(
        {
            id: user.id,
            username: user.username,
            role: user.role
        },
        SECRET_KEY,
        { expiresIn: "1h" }
    );
    res.json({
        message: "Login Successful",
        token: token
    });
});

// AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).send("Access Denied. No Token");
    }
    try {
        const user = jwt.verify(token, SECRET_KEY);
        req.user = user;
        next();
    } catch (error) {
        res.status(403).send("Invalid or Expired Token");
    }
}
// AUTHORIZATION MIDDLEWARE
function checkAdmin(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).send("You are not allowed!");
    }
    next();
}
// PROTECTED DASHBOARD
app.get("/dashboard", authenticateToken, (req, res) => {

    res.json({
        message: "Welcome to Dashboard",
        username: req.user.username,
        role: req.user.role
    });
});
// ADMIN DASHBOARD
app.get("/admin", authenticateToken, checkAdmin, (req, res) => {
    res.send("Welcome Admin! You have full access.");
});
// START SERVER
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
