import { Injectable, inject, signal } from '@angular/core';
import {
  Auth,
  User,
  authState,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@angular/fire/auth';
import {
  Firestore,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from '@angular/fire/firestore';
import { deleteApp, initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword as createUserSecondary,
  signOut as signOutSecondary,
  updateProfile as updateProfileSecondary,
} from 'firebase/auth';
import { Observable, from, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminUserProfile {
  uid: string;
  email: string;
  name: string;
  birthDate?: string;
  cpf?: string;
  createdAt: number;
  updatedAt?: number;
  createdBy?: string | null;
}

export type AdminUserInput = {
  name: string;
  email: string;
  password?: string;
  birthDate?: string;
  cpf?: string;
};

const DEMO_ADMIN = { email: 'admin@autoprime.com.br', password: 'admin123', name: 'Admin' };
const DEMO_SESSION_KEY = 'apm_demo_admin';
const DEMO_USERS_KEY = 'apm_demo_users';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = environment.firebaseEnabled ? inject(Auth) : null;
  private readonly firestore = environment.firebaseEnabled ? inject(Firestore) : null;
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

  currentDisplayName(): string {
    if (environment.firebaseEnabled && this.auth?.currentUser) {
      const user = this.auth.currentUser;
      const fromProfile = user.displayName?.trim();
      if (fromProfile) return fromProfile;
      const email = user.email || '';
      return email.split('@')[0] || 'Admin';
    }

    const email = this.demoUser()?.email || DEMO_ADMIN.email;
    const match = this.readDemoUsers().find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    return match?.name || email.split('@')[0] || 'Admin';
  }

  async login(email: string, password: string): Promise<void> {
    if (environment.firebaseEnabled && this.auth) {
      await signInWithEmailAndPassword(this.auth, email, password);
      return;
    }

    const users = this.readDemoUsers();
    const match = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        (u as AdminUserProfile & { password?: string }).password === password
    );
    if (!match && email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      const fake = { email: DEMO_ADMIN.email, uid: 'demo-admin' } as User;
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ email: fake.email }));
      this.demoUser.set(fake);
      return;
    }
    if (match) {
      const fake = { email: match.email, uid: match.uid } as User;
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ email: fake.email }));
      this.demoUser.set(fake);
      return;
    }

    throw new Error('Credenciais inválidas');
  }

  async register(email: string, password: string, name = ''): Promise<void> {
    if (environment.firebaseEnabled && this.auth) {
      const cred = await createUserWithEmailAndPassword(this.auth, email, password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      await this.saveUserProfile({
        uid: cred.user.uid,
        email: cred.user.email || email,
        name: name.trim() || email.split('@')[0],
        createdAt: Date.now(),
        createdBy: null,
      });
      return;
    }

    const users = this.readDemoUsers();
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new Error('E-mail já cadastrado');
    }
    const profile: AdminUserProfile & { password: string } = {
      uid: crypto.randomUUID(),
      email: email.trim().toLowerCase(),
      name: name.trim() || email.split('@')[0],
      createdAt: Date.now(),
      createdBy: null,
      password,
    };
    users.push(profile);
    this.writeDemoUsers(users);
    await this.login(email, password);
  }

  async resetPassword(email: string): Promise<void> {
    if (environment.firebaseEnabled && this.auth) {
      await sendPasswordResetEmail(this.auth, email.trim());
      return;
    }
    // Demo: apenas simula sucesso
    return;
  }

  /**
   * Cria usuario sem deslogar o admin atual (usa Auth secundario).
   */
  async createUser(data: AdminUserInput): Promise<void> {
    const email = data.email.trim().toLowerCase();
    const password = data.password || '';
    const name = data.name.trim();
    const birthDate = (data.birthDate || '').trim();
    const cpf = (data.cpf || '').trim();
    const createdBy = this.currentEmail();

    if (!password || password.length < 6) {
      throw new Error('A senha deve ter pelo menos 6 caracteres');
    }

    if (environment.firebaseEnabled && this.firestore) {
      const secondary = initializeApp(environment.firebase, `secondary-${Date.now()}`);
      try {
        const secondaryAuth = getAuth(secondary);
        const cred = await createUserSecondary(secondaryAuth, email, password);
        if (name) {
          await updateProfileSecondary(cred.user, { displayName: name });
        }
        await this.saveUserProfile({
          uid: cred.user.uid,
          email: cred.user.email || email,
          name: name || email.split('@')[0],
          birthDate,
          cpf,
          createdAt: Date.now(),
          createdBy,
        });
        await signOutSecondary(secondaryAuth);
      } finally {
        await deleteApp(secondary);
      }
      return;
    }

    const users = this.readDemoUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('E-mail ja cadastrado');
    }
    users.push({
      uid: crypto.randomUUID(),
      email,
      name: name || email.split('@')[0],
      birthDate,
      cpf,
      createdAt: Date.now(),
      createdBy,
      password,
    } as AdminUserProfile & { password: string });
    this.writeDemoUsers(users);
  }

  async updateUser(uid: string, data: AdminUserInput): Promise<void> {
    const payload = {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      birthDate: (data.birthDate || '').trim(),
      cpf: (data.cpf || '').trim(),
      updatedAt: Date.now(),
    };

    if (environment.firebaseEnabled && this.firestore) {
      await setDoc(doc(this.firestore, 'adminUsers', uid), payload, { merge: true });
      return;
    }

    const users = this.readDemoUsers();
    const index = users.findIndex((u) => u.uid === uid);
    if (index === -1) throw new Error('Usuario nao encontrado');
    users[index] = {
      ...users[index],
      ...payload,
      password: data.password?.trim() || users[index].password,
    };
    this.writeDemoUsers(users);
  }

  async deleteUser(uid: string): Promise<void> {
    if (environment.firebaseEnabled && this.firestore) {
      await deleteDoc(doc(this.firestore, 'adminUsers', uid));
      return;
    }
    this.writeDemoUsers(this.readDemoUsers().filter((u) => u.uid !== uid));
  }

  listUsers(): Observable<AdminUserProfile[]> {
    if (environment.firebaseEnabled && this.firestore) {
      return from(getDocs(collection(this.firestore, 'adminUsers'))).pipe(
        map((snap) =>
          snap.docs
            .map((d) => ({ uid: d.id, ...(d.data() as Omit<AdminUserProfile, 'uid'>) }))
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        )
      );
    }
    return of(
      this.readDemoUsers().map(({ password: _p, ...rest }) => rest as AdminUserProfile)
    );
  }

  /**
   * Usuarios criados so no Authentication nao aparecem sozinhos.
   * Isso grava o usuario logado na colecao adminUsers para listagem.
   */
  async syncCurrentUserToDirectory(name = ''): Promise<AdminUserProfile | null> {
    if (environment.firebaseEnabled && this.auth?.currentUser && this.firestore) {
      const user = this.auth.currentUser;
      const profile: AdminUserProfile = {
        uid: user.uid,
        email: user.email || '',
        name: name.trim() || user.displayName || user.email?.split('@')[0] || 'Admin',
        birthDate: '',
        cpf: '',
        createdAt: Date.now(),
        createdBy: 'sync',
      };
      await this.saveUserProfile(profile);
      return profile;
    }

    const email = this.currentEmail();
    if (!email) return null;
    const users = this.readDemoUsers();
    let existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!existing) {
      existing = {
        uid: 'demo-admin',
        email,
        name: name || 'Admin',
        createdAt: Date.now(),
        createdBy: 'sync',
      };
      users.push(existing);
      this.writeDemoUsers(users);
    }
    const { password: _p, ...rest } = existing;
    return rest as AdminUserProfile;
  }

  async logout(): Promise<void> {
    if (environment.firebaseEnabled && this.auth) {
      await signOut(this.auth);
      return;
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    this.demoUser.set(null);
  }

  private async saveUserProfile(profile: AdminUserProfile): Promise<void> {
    if (!this.firestore) return;
    await setDoc(doc(this.firestore, 'adminUsers', profile.uid), profile, { merge: true });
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

  private readDemoUsers(): Array<AdminUserProfile & { password?: string }> {
    try {
      const raw = localStorage.getItem(DEMO_USERS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    const seed: Array<AdminUserProfile & { password: string }> = [
      {
        uid: 'demo-admin',
        email: DEMO_ADMIN.email,
        name: DEMO_ADMIN.name,
        createdAt: Date.now(),
        password: DEMO_ADMIN.password,
      },
    ];
    this.writeDemoUsers(seed);
    return seed;
  }

  private writeDemoUsers(users: Array<AdminUserProfile & { password?: string }>): void {
    localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
  }
}
