class AuthState {
  private static instance: AuthState;
  private _isAuthenticated: boolean;

  private constructor() {
    this._isAuthenticated = Boolean(localStorage.getItem('familyCode'));
  }

  public static getInstance(): AuthState {
    if (!AuthState.instance) {
      AuthState.instance = new AuthState();
    }
    return AuthState.instance;
  }

  public get isAuthenticated(): boolean {
    return this._isAuthenticated;
  }

  public setAuthenticated(value: boolean): void {
    this._isAuthenticated = value;
  }
}

const authStateInstance = AuthState.getInstance();

export const globalAuthState = authStateInstance.isAuthenticated;

export function setGlobalAuthState(value: boolean): void {
  authStateInstance.setAuthenticated(value);
}

export function getGlobalAuthState(): boolean {
  return authStateInstance.isAuthenticated;
}
