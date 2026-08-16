import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Vehicle } from '../../core/models/vehicle.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { SearchFiltersComponent } from '../../shared/components/search-filters/search-filters.component';
import { VehicleCardComponent } from '../../shared/components/vehicle-card/vehicle-card.component';
import { VehicleFilters } from '../../core/models/vehicle.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, SearchFiltersComponent, VehicleCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly router = inject(Router);

  featured: Vehicle[] = [];
  loading = true;

  ngOnInit(): void {
    this.vehicleService.featured(6).subscribe({
      next: (vehicles) => {
        this.featured = vehicles;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  onSearch(filters: VehicleFilters): void {
    this.router.navigate(['/estoque'], { queryParams: this.toQuery(filters) });
  }

  private toQuery(filters: VehicleFilters): Record<string, string | number> {
    const q: Record<string, string | number> = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        q[key] = value as string | number;
      }
    });
    return q;
  }
}
