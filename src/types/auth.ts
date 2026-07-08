export interface AuthError {
  message: string;
  type: 'validation' | 'auth' | 'network' | 'unknown';
}
