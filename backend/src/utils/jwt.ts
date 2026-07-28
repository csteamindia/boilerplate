import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-change-me';

interface TokenPayload {
  userId: number;
  email: string;
}

/**
 * Generates a JWT token for a user.
 * @param payload The payload to sign (userId, email)
 * @param expiresIn Token expiration time (e.g. '1d')
 * @returns Signed JWT string
 */
export function generateToken(payload: TokenPayload, expiresIn: any = '24h'): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verifies a JWT token.
 * @param token JWT token string
 * @returns Verified TokenPayload or null if invalid
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}
