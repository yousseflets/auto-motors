import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminUserProfile, AuthService } from '../../core/services/auth.service';
import { formatCpf, isValidCpf, onlyDigits } from '../../shared/utils/cpf.util';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss',
})
export class UsuariosComponent implements OnInit {
  private readonly auth = inject(AuthService);

  users: AdminUserProfile[] = [];
  loading = true;
  saving = false;
  syncing = false;
  editingUid: string | null = null;
  error = '';
  success = '';
  cpfError = '';

  form = this.emptyForm();

  ngOnInit(): void {
    this.reload();
  }

  get isEditing(): boolean {
    return !!this.editingUid;
  }

  get formTitle(): string {
    return this.isEditing ? 'Editar usuário' : 'Criar usuário';
  }

  get submitLabel(): string {
    if (this.saving) return 'Salvando...';
    return this.isEditing ? 'Salvar alterações' : 'Criar usuário';
  }

  emptyForm() {
    return {
      name: '',
      email: '',
      password: '',
      birthDate: '',
      cpf: '',
    };
  }

  reload(): void {
    this.loading = true;
    this.error = '';
    this.auth.listUsers().subscribe({
      next: (users: AdminUserProfile[]) => {
        this.users = users;
        this.loading = false;
      },
      error: (err: unknown) => {
        this.users = [];
        this.error = this.friendlyError(err, 'carregar a lista');
        this.loading = false;
      },
    });
  }

  edit(user: AdminUserProfile): void {
    this.editingUid = user.uid;
    this.error = '';
    this.success = '';
    this.cpfError = '';
    this.form = {
      name: user.name || '',
      email: user.email || '',
      password: '',
      birthDate: user.birthDate || '',
      cpf: user.cpf ? formatCpf(user.cpf) : '',
    };
  }

  cancelEdit(): void {
    this.editingUid = null;
    this.form = this.emptyForm();
    this.error = '';
    this.success = '';
    this.cpfError = '';
  }

  onCpfInput(value: string): void {
    this.form.cpf = formatCpf(value);
    this.validateCpfField(false);
  }

  onCpfBlur(): void {
    this.validateCpfField(true);
  }

  private validateCpfField(showEmptyError: boolean): boolean {
    const digits = onlyDigits(this.form.cpf);

    if (!digits) {
      this.cpfError = showEmptyError ? 'Informe o CPF.' : '';
      return false;
    }

    if (digits.length < 11) {
      this.cpfError = showEmptyError ? 'CPF incompleto.' : '';
      return false;
    }

    if (!isValidCpf(digits)) {
      this.cpfError = 'CPF inválido.';
      return false;
    }

    this.cpfError = '';
    return true;
  }

  async syncCurrent(): Promise<void> {
    this.error = '';
    this.success = '';
    this.syncing = true;
    try {
      const profile = await this.auth.syncCurrentUserToDirectory(this.form.name);
      if (!profile) {
        this.error = 'Nenhum usuário logado encontrado. Faça login novamente.';
        return;
      }
      this.success = 'Usuário logado incluído na lista.';
      this.reload();
    } catch (err) {
      this.error = this.friendlyError(err, 'sincronizar');
    } finally {
      this.syncing = false;
    }
  }

  async save(): Promise<void> {
    this.error = '';
    this.success = '';

    if (!this.form.name.trim() || !this.form.email.trim()) {
      this.error = 'Preencha nome e e-mail.';
      return;
    }

    if (!this.validateCpfField(true)) {
      this.error = this.cpfError || 'CPF inválido.';
      return;
    }

    if (!this.isEditing && this.form.password.length < 6) {
      this.error = 'A senha deve ter pelo menos 6 caracteres.';
      return;
    }

    this.saving = true;
    try {
      const payload = {
        ...this.form,
        cpf: formatCpf(this.form.cpf),
      };

      if (this.isEditing && this.editingUid) {
        await this.auth.updateUser(this.editingUid, payload);
        this.success = 'Usuário atualizado com sucesso.';
        this.cancelEdit();
      } else {
        await this.auth.createUser(payload);
        this.success = 'Usuário criado com sucesso.';
        this.form = this.emptyForm();
        this.cpfError = '';
      }
      this.reload();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const message = (err as { message?: string })?.message || '';
      if (code === 'auth/email-already-in-use') {
        this.error =
          'Este e-mail já existe no Authentication. Use outro e-mail ou "Incluir usuário logado".';
      } else if (message.includes('6 caracteres')) {
        this.error = message;
      } else {
        this.error = this.friendlyError(
          err,
          this.isEditing ? 'atualizar o usuário' : 'criar o usuário'
        );
      }
    } finally {
      this.saving = false;
    }
  }

  async remove(user: AdminUserProfile): Promise<void> {
    const ok = confirm(`Excluir ${user.name || user.email} da lista?`);
    if (!ok) return;

    this.error = '';
    this.success = '';
    try {
      await this.auth.deleteUser(user.uid);
      if (this.editingUid === user.uid) this.cancelEdit();
      this.success =
        'Usuário removido da lista. Se existir no Authentication, remova também no console do Firebase.';
      this.reload();
    } catch (err) {
      this.error = this.friendlyError(err, 'excluir o usuário');
    }
  }

  private friendlyError(err: unknown, action: string): string {
    const code = (err as { code?: string })?.code || '';
    const message = (err as { message?: string })?.message || '';

    if (code === 'permission-denied' || message.includes('Missing or insufficient permissions')) {
      return 'Permissão negada no Firestore. Publique as regras incluindo delete em adminUsers.';
    }

    return `Não foi possível ${action}. ${code || message || 'Tente novamente.'}`;
  }
}
