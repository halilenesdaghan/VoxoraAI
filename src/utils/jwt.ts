import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JWTPayload } from '../types';

export class JWTUtil {
  static sign(payload: JWTPayload): string {
    return jwt.sign(payload, env.jwt.secret, {
      expiresIn: env.jwt.expiresIn,
    });
  }

  static verify(token: string): JWTPayload {
    return jwt.verify(token, env.jwt.secret) as JWTPayload;
  }

  static decode(token: string): JWTPayload | null {
    const decoded = jwt.decode(token);
    return decoded as JWTPayload | null;
  }
}
