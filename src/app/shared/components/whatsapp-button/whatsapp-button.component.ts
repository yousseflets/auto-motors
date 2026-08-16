import { Component } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-whatsapp-button',
  standalone: true,
  templateUrl: './whatsapp-button.component.html',
  styleUrl: './whatsapp-button.component.scss',
})
export class WhatsappButtonComponent {
  readonly href = `https://wa.me/${environment.site.whatsapp}?text=${encodeURIComponent(
    'Olá! Vim pelo site da Auto Prime Motors e gostaria de mais informações.'
  )}`;
}
