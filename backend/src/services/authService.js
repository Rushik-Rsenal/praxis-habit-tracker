import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as userRepo from '../repositories/userRepository.js';


const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const register = async (email, password) => {
  // Business logic for registering a user
  // If no email is provided or no password is provided or password length is less than 6, then we don't accept
  if (!email || !password || password.length < 6) {
    const error = new Error('Valid email and password (min 6 chars) are required');
    error.statusCode = 400;
    throw error;
  }

  // We remove the trailing spaces and the turn the email lowercase
  const normalizedEmail = email.trim().toLowerCase();

  // Check if a user already exists with the email
  const existingUser = await userRepo.findUserByEmail(normalizedEmail);
  if (existingUser) {
    const error = new Error('An account with this email already exists');
    error.statusCode = 409;
    throw error;
  }

  // hash the password - Runs a one-way algorithm on password. 10 is number of internal rounds.
  // bcrypt generates a random string (salt) and mixes it with the password.
  // This ensures that even two users with the same password get completely different hashes
  const passwordHash = await bcrypt.hash(password, 10);

  // Stores the hashed password and email of the user
  const user = await userRepo.createUser({ email: normalizedEmail, passwordHash });

  // Generates a token with user.id
  const token = generateToken(user.id);

  // returns the token
  return { token, user: { id: user.id, email: user.email } };
};

export const login = async (email, password) => {
  // If there is no email provided or if there is no password provided, we cause an Error
  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.statusCode = 400;
    throw error;
  }

  // trim spaces from email and turn it lowercase
  const normalizedEmail = email.trim().toLowerCase(); 

  // find the user via email
  const user = await userRepo.findUserByEmail(normalizedEmail);

  // if there is no user with a given email, return an Error
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // if a user with the matching email is found, then compare the passwords
  const isMatch = await bcrypt.compare(password, user.passwordHash);

  // if the passwords don't match, throw an error
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // if login is successful, generate  a token using the user.id
  const token = generateToken(user.id);
  
  // return the token and user's id and email {token, user: {}}
  return { token, user: { id: user.id, email: user.email } };
};