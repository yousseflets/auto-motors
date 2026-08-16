import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Vehicle } from '../../core/models/vehicle.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { BrlPipe } from '../../shared/pipes/format.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, BrlPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);

  vehicles: Vehicle[] = [];
  disponiveis = 0;
  vendidos = 0;
  valorEstoque = 0;

  ngOnInit(): void {
    this.vehicleService.list().subscribe((vehicles) => {
      this.vehicles = vehicles;
      this.disponiveis = vehicles.filter((v) => v.status === 'disponivel').length;
      this.vendidos = vehicles.filter((v) => v.status === 'vendido').length;
      this.valorEstoque = vehicles
        .filter((v) => v.status === 'disponivel')
        .reduce((sum, v) => sum + v.preco, 0);
    });
  }
}
