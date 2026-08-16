import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Vehicle, VehicleFilters } from '../../core/models/vehicle.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { SearchFiltersComponent } from '../../shared/components/search-filters/search-filters.component';
import { VehicleCardComponent } from '../../shared/components/vehicle-card/vehicle-card.component';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [SearchFiltersComponent, VehicleCardComponent],
  templateUrl: './estoque.component.html',
  styleUrl: './estoque.component.scss',
})
export class EstoqueComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  vehicles: Vehicle[] = [];
  filters: VehicleFilters = { status: 'disponivel' };
  loading = true;

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.filters = {
        status: 'disponivel',
        marca: params.get('marca') || '',
        modelo: params.get('modelo') || '',
        cor: params.get('cor') || '',
        anoDe: params.get('anoDe') ? Number(params.get('anoDe')) : null,
        anoAte: params.get('anoAte') ? Number(params.get('anoAte')) : null,
        precoAte: params.get('precoAte') ? Number(params.get('precoAte')) : null,
        kmAte: params.get('kmAte') ? Number(params.get('kmAte')) : null,
      };
      this.load();
    });
  }

  onSearch(filters: VehicleFilters): void {
    const queryParams: Record<string, string | number> = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        queryParams[key] = value as string | number;
      }
    });
    this.router.navigate([], { relativeTo: this.route, queryParams });
  }

  private load(): void {
    this.loading = true;
    this.vehicleService.list(this.filters).subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
