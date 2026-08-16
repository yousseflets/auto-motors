import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';

type LoginMode = 'login' | 'register' | 'forgot';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class AdminLoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  mode: LoginMode = 'login';
  email = '';
  password = '';
  name = '';
  confirmPassword = '';
  error = '';
  success = '';
  loading = false;
  readonly demoMode = !environment.firebaseEnabled;

  get title(): string {
    if (this.mode === 'register') return 'Criar conta';
    if (this.mode === 'forgot') return 'Recuperar senha';
    return 'Acesso administrativo';
  }

  get hint(): string {
    if (this.mode === 'register') return 'Cadastre um novo acesso ao painel';
    if (this.mode === 'forgot') return 'Enviaremos um link de redefinição para o seu e-mail';
    return 'Gerencie o estoque da Auto Prime Motors';
  }

  setMode(mode: LoginMode): void {
    this.mode = mode;
    this.error = '';
    this.success = '';
  }

  async submit(): Promise<void> {
    this.error = '';
    this.success = '';
    this.loading = true;
    try {
      if (this.mode === 'login') {
        await this.auth.login(this.email, this.password);
        await this.router.navigateByUrl('/admin');
        return;
      }

      if (this.mode === 'register') {
        if (this.password.length < 6) {
          throw new Error('A senha deve ter pelo menos 6 caracteres');
        }
        if (this.password !== this.confirmPassword) {
          throw new Error('As senhas não coincidem');
        }
        await this.auth.register(this.email, this.password, this.name);
        await this.router.navigateByUrl('/admin');
        return;
      }

      await this.auth.resetPassword(this.email);
      this.success =
        'Se o e-mail existir, você receberá um link para redefinir a senha. Verifique tambem a caixa de spam.';
      this.mode = 'login';
    } catch (err) {
      this.error = this.mapError(err);
    } finally {
      this.loading = false;
    }
  }

  private mapError(err: unknown): string {
    const code = (err as { code?: string })?.code || '';
    const message = (err as { message?: string })?.message || '';

    if (code === 'auth/email-already-in-use' || message.includes('já cadastrado')) {
      return 'Este e-mail já está cadastrado.';
    }
    if (code === 'auth/weak-password') {
      return 'Senha fraca. Use pelo menos 6 caracteres.';
    }
    if (code === 'auth/invalid-email') {
      return 'E-mail inválido.';
    }
    if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return 'Não foi possível entrar. Verifique e-mail e senha.';
    }
    if (message.includes('coincidem') || message.includes('6 caracteres')) {
      return message;
    }
    if (this.mode === 'forgot') {
      return 'Não foi possível enviar o e-mail de recuperação.';
    }
    if (this.mode === 'register') {
      return 'Não foi possível criar a conta. Tente novamente.';
    }
    return 'Não foi possível entrar. Verifique e-mail e senha.';
  }
}
