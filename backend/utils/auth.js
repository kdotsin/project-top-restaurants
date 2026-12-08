import jwt from 'jsonwebtoken'

const secret = process.env.JWT_SECRET;
const expiration = '2h';

export function authMiddleware(req, res, next) {
  // only read the token from the header, a token in the URL ends up in logs and history
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'You must be logged in to do that.' });
  }

  const token = header.split(' ')[1];

  try {
    const { data } = jwt.verify(token, secret, { maxAge: expiration });
    req.user = data;
  } catch {
    console.log('Invalid token');
    return res.status(401).json({ message: 'Invalid token.' });
  }

  next();
}

export function signToken({ username, email, _id }) {
  const payload = { username, email, _id };

  return jwt.sign({ data: payload }, secret, { expiresIn: expiration });
}
