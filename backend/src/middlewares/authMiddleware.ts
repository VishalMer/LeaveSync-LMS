import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

// Extend the Express Request interface to include our User object
export interface AuthRequest extends Request {
  user?: IUser;
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  let token;

  // 1. Check if the JWT token exists in the secure HTTP-only cookies
  if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  // 2. If there is no token, reject the request immediately
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token provided' });
    return;
  }

  try {
    // 3. Decode the token using our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string, role: string };

    // 4. Fetch the user from the database (excluding the password) and attach it to the request
    const user = await User.findById(decoded.id).select('-passwordHash');
    
    if (!user) {
      res.status(401).json({ message: 'Not authorized, user not found in database' });
      return;
    }

    req.user = user;
    
    // 5. Move on to the actual controller function
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed or expired' });
  }
};

// Middleware to restrict access to specific roles
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: `User role '${req.user?.role}' is not authorized to access this route` });
      return;
    }
    next();
  };
};