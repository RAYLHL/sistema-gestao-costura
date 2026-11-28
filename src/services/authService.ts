import type { AuthSession, LoginCredentials } from '@/types';

const AUTH_SESSION_KEY = 'ateliefact_auth_session_v1';

/**
 * Credenciais definidas pelo administrador no arquivo .env.
 * Variáveis VITE_* são incorporadas ao bundle: este login é apenas um bloqueio
 * visual provisório, não um mecanismo de segurança real.
 * A sessão persistida NUNCA armazena a senha.
 */
export const AUTH_DEFAULT_USERNAME =
  (import.meta.env.VITE_APP_USERNAME || '').trim() || 'admin';

const CONFIGURED_USERNAME = AUTH_DEFAULT_USERNAME;
const CONFIGURED_PASSWORD = import.meta.env.VITE_APP_PASSWORD || 'admin123';

export interface IAuthService {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  logout(): Promise<void>;
  getSession(): AuthSession | null;
  isAuthenticated(): boolean;
}

class LocalAuthService implements IAuthService {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    // Pequena latência para feedback visual na UI
    await new Promise((resolve) => setTimeout(resolve, 300));

    const user = credentials.username.trim();
    const pass = credentials.password;

    if (user !== CONFIGURED_USERNAME || pass !== CONFIGURED_PASSWORD) {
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
      // Se o usuário configurado no .env mudar, a sessão antiga deixa de valer.
      if (parsed.username !== CONFIGURED_USERNAME) return null;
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
