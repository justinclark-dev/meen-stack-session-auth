const dotenv = require("dotenv");
dotenv.config();
const express = require("express");

// Needed for Authentication/Authorization
const session = require('express-session');
const MongoStore = require("connect-mongo");

const app = express();

const mongoose = require("mongoose");
const methodOverride = require("method-override");
const morgan = require("morgan");
const passUserToView = require("./middleware/pass-user-to-view.js");


// Set the port from environment variable or default to 3000
const port = process.env.PORT ? process.env.PORT : "3000";

const authController = require("./controllers/auth.js");

mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on("connected", () => {
    console.log(`Connected to MongoDB ${mongoose.connection.name}.`);
});

// Middleware to parse URL-encoded data from forms
app.use(express.urlencoded({ extended: false }));

// Middleware for using HTTP verbs such as PUT or DELETE
app.use(methodOverride("_method"));

// Morgan for logging HTTP requests
app.use(morgan('dev'));

app.use(methodOverride("_method"));
app.use(morgan('dev'));

// Manage sessions
app.use(
    session({
        // securely manage user sessions with a secret key
        secret: process.env.SESSION_SECRET,
        // specifies not to resave sessions that haven’t changed
        resave: false,
        // allows for storing new, uninitialized sessions
        saveUninitialized: true,
        store: MongoStore.create({
            mongoUrl: process.env.MONGODB_URI,
        }),
    })
);
// Add our custom middleware right after the session middleware
app.use(passUserToView);


// Get the ***isSignedIn*** middleware:
const isSignedIn = require("./middleware/is-signed-in.js");

// // Middleware to decode encoded slashes
// app.use((req, res, next) => {
//   req.url = decodeURIComponent(req.url);
//   next();
// });


// GET /
app.get("/", (req, res) => {
    res.render("index.ejs");
});

// Use the ***isSignedIn*** middleware:
app.get("/vip-lounge", /* ==> */ isSignedIn /* <== */, (req, res) => {
  res.send(`Welcome to the party ${req.session.user.username}.`);
});

// Auth routes
app.use("/auth", authController);

app.listen(port, () => {
    console.log(`The express app is ready on port ${port}!`);
});
