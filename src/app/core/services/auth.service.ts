import { Injectable, inject, signal } from '@angular/core';
import {
  Auth,
  User,
  authState,
  signInWithEmailAndPassword,
  signOut,
} from '@angular/fire/auth';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';

const DEMO_ADMIN = { email: 'admin@autoprime.com.br', password: 'admin123' };
const DEMO_SESSION_KEY = 'apm_demo_admin';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = environment.firebaseEnabled ? inject(Auth) : null;
  private readonly demoUser = signal<User | null>(this.readDemoSession());

  readonly user$: Observable<User | null> = this.auth
    ? authState(this.auth)
    : of(null);

  isLoggedIn(): boolean {
    if (environment.firebaseEnabled && this.auth) {
      return !!this.auth.currentUser;
    }
    return !!this.demoUser();
  }

  currentEmail(): string | null {
    if (environment.firebaseEnabled && this.auth?.currentUser) {
      return this.auth.currentUser.email;
    }
    return this.demoUser()?.email ?? null;
  }

  async login(email: string, password: string): Promise<void> {
    if (environment.firebaseEnabled && this.auth) {
      await signInWithEmailAndPassword(this.auth, email, password);
      return;
    }

    if (
      email.trim().toLowerCase() === DEMO_ADMIN.email &&
      password === DEMO_ADMIN.password
    ) {
      const fake = { email: DEMO_ADMIN.email, uid: 'demo-admin' } as User;
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ email: fake.email }));
      this.demoUser.set(fake);
      return;
    }

    throw new Error('Credenciais inválidas');
  }

  async logout(): Promise<void> {
    if (environment.firebaseEnabled && this.auth) {
      await signOut(this.auth);
      return;
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    this.demoUser.set(null);
  }

  private readDemoSession(): User | null {
    try {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as { email: string };
      return { email: data.email, uid: 'demo-admin' } as User;
    } catch {
      return null;
    }
  }
}
