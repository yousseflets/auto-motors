import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Vehicle } from '../../core/models/vehicle.model';
import { AuthService } from '../../core/services/auth.service';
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
  private readonly auth = inject(AuthService);

  userName = 'Admin';
  vehicles: Vehicle[] = [];
  disponiveis = 0;
  vendidos = 0;
  valorEstoque = 0;
  valorVendido = 0;

  ngOnInit(): void {
    this.userName = this.auth.currentDisplayName();

    const email = this.auth.currentEmail()?.toLowerCase();
    this.auth.listUsers().subscribe((users) => {
      const match = users.find((u) => u.email.toLowerCase() === email);
      if (match?.name?.trim()) {
        this.userName = match.name.trim();
      }
    });

    this.vehicleService.list().subscribe((vehicles) => {
      this.vehicles = vehicles;
      this.disponiveis = vehicles.filter((v) => v.status === 'disponivel').length;
      this.vendidos = vehicles.filter((v) => v.status === 'vendido').length;
      this.valorEstoque = vehicles
        .filter((v) => v.status === 'disponivel')
        .reduce((sum, v) => sum + v.preco, 0);
      this.valorVendido = vehicles
        .filter((v) => v.status === 'vendido')
        .reduce((sum, v) => sum + v.preco, 0);
    });
  }
}
