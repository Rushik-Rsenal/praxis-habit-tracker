import jwt from 'jsonwebtoken';

// It is the Express middleware that checks whether the incoming request has a valid JWT before letting it reach controller
// JWT token: HEADER.PAYLOAD.SIGNATURE
// 1. Header: Metadata has the signing algorithm
// 2. Payload: userId and expiration
// 3. Signature: This is created by the jwt.sign during login. It compbines the header and payload and passes jwt_secret into the hash function

// Why do we have expiration for tokens?
// Tokens expire to prevent permanent access to the user's account. Limits the damage if the token is ever leaked

// What happens if tokens expire?
// Looks at the exp in the payload with current time and throws a TokenExpiredError


export const authMiddleware = (req, res, next) => {
  // Reads the authorization header sent by the client
  const authHeader = req.headers.authorization;

  // if the authHeader does not exist or it does not start with Bearer, then we throw an error
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  }

  // Grabs index 1 because in index 1, we have the actual token string
  const token = authHeader.split(' ')[1];

  try {
    // Checks if the recomputed token for the payload matches the signature
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.userId };

    // Calling next without any arguments means everything went well
    // Increments index and calls the next middleware/route in the stack
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};