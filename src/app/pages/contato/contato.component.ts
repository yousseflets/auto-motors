import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contato.component.html',
  styleUrl: './contato.component.scss',
})
export class ContatoComponent {
  readonly site = environment.site;
  sent = false;

  form = {
    nome: '',
    email: '',
    telefone: '',
    mensagem: '',
  };

  whatsappHref(): string {
    const msg = `Olá! Meu nome é ${this.form.nome || 'cliente'}. ${this.form.mensagem || 'Gostaria de mais informações.'}`;
    return `https://wa.me/${this.site.whatsapp}?text=${encodeURIComponent(msg)}`;
  }

  submit(): void {
    window.open(this.whatsappHref(), '_blank', 'noopener');
    this.sent = true;
  }
}
