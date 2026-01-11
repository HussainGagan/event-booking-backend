import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { serverConfig } from "../config";

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (
  input: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(input, hash);
};

export const generateToken = (payload: object): string => {
  return jwt.sign(payload, serverConfig.JWT_SECRET, {
    expiresIn: serverConfig.JWT_EXPIRES_IN as any,
  });
};

export const verifyToken = (token: string): any => {
  return jwt.verify(token, serverConfig.JWT_SECRET);
};
