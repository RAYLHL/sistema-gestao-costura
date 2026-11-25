import type { AuthSession, LoginCredentials } from '@/types';

const AUTH_SESSION_KEY = 'ateliefact_auth_session_v1';

// Credenciais iniciais para o MVP local.
// Estrutura isolada via interface IAuthService para futura substituição por API REST + JWT.
const MVP_DEFAULT_USER = 'admin';
const MVP_DEFAULT_PASS = 'admin123';

export interface IAuthService {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  logout(): Promise<void>;
  getSession(): AuthSession | null;
  isAuthenticated(): boolean;
}

class LocalAuthService implements IAuthService {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    // Simula latência mínima de verificação assíncrona para feedback visual na UI
    await new Promise((resolve) => setTimeout(resolve, 350));

    const user = credentials.username.trim();
    const pass = credentials.password;

    if (user !== MVP_DEFAULT_USER || pass !== MVP_DEFAULT_PASS) {
      throw new Error('Usuário ou senha inválidos.');
    }

    const session: AuthSession = {
      username: user,
      token: `mvp-session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      loggedInAt: new Date().toISOString()
    };

    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async logout(): Promise<void> {
    localStorage.removeItem(AUTH_SESSION_KEY);
  }

  getSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed || !parsed.token || !parsed.username) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  }
}

export const authService: IAuthService = new LocalAuthService();
