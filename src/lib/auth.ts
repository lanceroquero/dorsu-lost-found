import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET!;

export const hashPassword = (plain: string) => bcrypt.hash(plain, 10);
export const checkPassword = (plain: string, hash: string) =>
  bcrypt.compare(plain, hash);

export function createToken(user_id: number, role: string) {
  return jwt.sign({ user_id, role }, SECRET, { expiresIn: "15m" });
}

export function readToken(token: string) {
  try {
    return jwt.verify(token, SECRET) as { user_id: number; role: string };
  } catch {
    return null;
  }
}