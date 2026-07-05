import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'founderbridge-secure-super-secret-key-2026';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
  exp: number;
}

/**
 * Creates a lightweight signed JWT-like token.
 */
export function generateToken(payload: Omit<TokenPayload, 'exp'>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  
  // Set expiration to 7 days
  const exp = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60);
  const fullPayload: TokenPayload = { ...payload, exp };
  
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
    
  return `${header}.${body}.${signature}`;
}

/**
 * Validates a signed token and returns the payload or null if invalid/expired.
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const [header, body, signature] = parts;
    
    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');
      
    if (signature !== expectedSignature) return null;
    
    // Parse payload
    const decodedPayload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    
    // Check expiry
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (decodedPayload.exp < nowInSeconds) {
      return null;
    }
    
    return decodedPayload;
  } catch (err) {
    return null;
  }
}

/**
 * Express middleware to authenticate API requests via Bearer token
 */
export function requireAuth(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token is missing' });
  }
  
  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  
  if (!payload) {
    return res.status(401).json({ error: 'Token is invalid or expired' });
  }
  
  req.user = payload;
  next();
}
