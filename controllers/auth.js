const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const User = require("../models/user.js");

router.get("/sign-up", (req, res) => {
    res.render("auth/sign-up.ejs");
});

router.post("/sign-up", async (req, res) => {

    // Enforcing unique usernames
    const userInDatabase = await User.findOne({ username: req.body.username });
    if (userInDatabase) {
        return res.send("Username already taken.");
    }

    // Checking password and confirmPassword
    if (req.body.password !== req.body.confirmPassword) {
        return res.send("Password and Confirm Password must match");
    }

    // Encrypting the password
    const hashedPassword = bcrypt.hashSync(req.body.password, 10);
    req.body.password = hashedPassword;

    // validation logic
    const user = await User.create(req.body);
    //res.send(`Thanks for signing up ${user.username}`);

    req.session.user = {
        username: user.username,
    };

    req.session.save(() => {
        res.redirect("/");
    });


});

router.get("/sign-in", (req, res) => {
    res.render("auth/sign-in.ejs");
});

//*********************************************************************************
function sanitizeReturnTo(url) {
  if (!url) return null;
  // allow only same-site relative paths like "/x", disallow "//host", "http://..."
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  return null;
}
//*********************************************************************************

router.post("/sign-in", async (req, res) => {

    // Confirm User exists
    const userInDatabase = await User.findOne({ username: req.body.username });
    if (!userInDatabase) {
        return res.send("Login failed. Please try again.");
    }

    // Bcrypt comparison check
    const validPassword = bcrypt.compareSync(
        req.body.password,
        userInDatabase.password
    );
    if (!validPassword) {
        return res.send("Login failed. Please try again.");
    }

    // Create session for signed-in user
    // Avoid storing the password, even in hashed format, in the session
    // If there is other data you want to save to `req.session.user`, do so here!
    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id // _id is optional
    };

    req.session.save(() => {
        // res.redirect("/");
        //*************************************************************************
        const returnTo = sanitizeReturnTo(req.session.returnTo) || '/';
        delete req.session.returnTo;
        res.redirect(returnTo);
        //*************************************************************************
    });
});

router.get("/sign-out", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
});


/*

In most applications, a common practice is to store the username 
in the database in all lowercase. This approach ensures consistency 
and avoids issues with case-sensitive login processes.

There’s also the concept of using emails to validate accounts before 
permitting them to do certain things in the app. This email field 
would also have to be unique to each user model, and it could be used 
to send a special link through email to new users requiring them to 
validate before continuing in the app. 

We would also rely on this email 
when implementing functionality for resetting a forgotten password, 
which brings with it even further programming challenges.

username validations, email verification, and resetting passwords 
are all well beyond the scope of our introduction to authentication

passport.js is a common authentication solution that’s relatively 
easy to plug in, and allows you to add social authentication such as 
signing in with Google accounts.

*/

module.exports = router;
