import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Vehicle } from '../../core/models/vehicle.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { PhotoGalleryComponent } from '../../shared/components/photo-gallery/photo-gallery.component';
import { BrlPipe, KmPipe } from '../../shared/pipes/format.pipe';

@Component({
  selector: 'app-veiculo-detalhe',
  standalone: true,
  imports: [RouterLink, PhotoGalleryComponent, BrlPipe, KmPipe],
  templateUrl: './veiculo-detalhe.component.html',
  styleUrl: './veiculo-detalhe.component.scss',
})
export class VeiculoDetalheComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly vehicleService = inject(VehicleService);

  vehicle?: Vehicle;
  loading = true;
  notFound = false;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.notFound = true;
      this.loading = false;
      return;
    }

    this.vehicleService.getById(id).subscribe({
      next: (vehicle) => {
        this.vehicle = vehicle;
        this.notFound = !vehicle;
        this.loading = false;
      },
      error: () => {
        this.notFound = true;
        this.loading = false;
      },
    });
  }

  whatsappHref(): string {
    if (!this.vehicle) return `https://wa.me/${environment.site.whatsapp}`;
    const msg = `Olá! Tenho interesse no ${this.vehicle.marca} ${this.vehicle.modelo} ${this.vehicle.versao} (${this.vehicle.ano}).`;
    return `https://wa.me/${environment.site.whatsapp}?text=${encodeURIComponent(msg)}`;
  }
}
