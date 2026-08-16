import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Vehicle } from '../../core/models/vehicle.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { BrlPipe, KmPipe } from '../../shared/pipes/format.pipe';

@Component({
  selector: 'app-veiculos-lista',
  standalone: true,
  imports: [RouterLink, BrlPipe, KmPipe],
  templateUrl: './veiculos-lista.component.html',
  styleUrl: './veiculos-lista.component.scss',
})
export class VeiculosListaComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);

  vehicles: Vehicle[] = [];
  loading = true;

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading = true;
    this.vehicleService.list().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  async remove(vehicle: Vehicle): Promise<void> {
    if (!vehicle.id) return;
    const ok = confirm(`Excluir ${vehicle.marca} ${vehicle.modelo}?`);
    if (!ok) return;
    await this.vehicleService.remove(vehicle.id);
    this.reload();
  }

  async toggleStatus(vehicle: Vehicle): Promise<void> {
    if (!vehicle.id) return;
    const status = vehicle.status === 'disponivel' ? 'vendido' : 'disponivel';
    await this.vehicleService.update(vehicle.id, { status });
    this.reload();
  }
}
