/*

    An extreme bonus challenge for you might 
    be to use session, or query parameters, 
    to store the URL they were trying to get 
    to, and changing the sign-in flow to 
    redirect them back to that route once 
    they’ve finished signing in. You may have 
    seen this in URL bar of many real world 
    applications: ?redirectURL=profile, for 
    example.

*/
// const isSignedIn = (req, res, next) => {

//     if (req.session.user) return next();
//     res.redirect('/auth/sign-in');

// };

//*********************************************************************************
function isSafeMethod(req) {
  return req.method === 'GET' || req.method === 'HEAD';
}

/* 

MOVED THIS TO AUTH.JS CONTROLLER...

function sanitizeReturnTo(url) {
  if (!url) return null;
  // allow only same-site relative paths like "/x", disallow "//host", "http://..."
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  return null;
}*/

const isSignedIn = (req, res, next) => {
  if (req.session.user) return next();

  // avoid loops on auth/static routes
  const path = req.path;
  const isAuthRoute = path.startsWith('/auth/');
  if (isSafeMethod(req) && !isAuthRoute) {
    // store in session (prefer this over query to prevent tampering)
    req.session.returnTo = req.originalUrl; // no need to encode here
  }

  return res.redirect('/auth/sign-in');
};
//*********************************************************************************

module.exports = isSignedIn;
