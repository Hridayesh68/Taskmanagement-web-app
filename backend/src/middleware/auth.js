import jwt from "jsonwebtoken";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET || "cmFqX3NlY3JldF9rZXlfZm9yX3Rhc2tfbWFuYWdlbWVudF9hcHBsaWNhdGlvbl8yMDI1", (err, user) => {
    if (err) return res.sendStatus(403);
    
    // In Spring, we had username in the token, let's assume the token payload has { username, role }
    req.user = user;
    next();
  });
};

export const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === "ADMIN") {
    next();
  } else {
    res.status(403).json({ error: "Access Denied: Admins Only" });
  }
};
