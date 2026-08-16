import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VehicleFilters } from '../../../core/models/vehicle.model';
import { VehicleService } from '../../../core/services/vehicle.service';

@Component({
  selector: 'app-search-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-filters.component.html',
  styleUrl: './search-filters.component.scss',
})
export class SearchFiltersComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);

  @Input() elevated = false;
  @Input() initial: VehicleFilters = {};
  @Output() search = new EventEmitter<VehicleFilters>();

  marcas: string[] = [];
  modelos: string[] = [];
  cores: string[] = [];
  years = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

  filters: VehicleFilters = {
    marca: '',
    modelo: '',
    anoDe: null,
    anoAte: null,
    precoAte: null,
    cor: '',
    kmAte: null,
  };

  ngOnInit(): void {
    this.filters = { ...this.filters, ...this.initial };
    this.vehicleService.uniqueValues('marca').subscribe((v) => (this.marcas = v));
    this.vehicleService.uniqueValues('modelo').subscribe((v) => (this.modelos = v));
    this.vehicleService.uniqueValues('cor').subscribe((v) => (this.cores = v));
  }

  submit(): void {
    this.search.emit({ ...this.filters });
  }

  clear(): void {
    this.filters = {
      marca: '',
      modelo: '',
      anoDe: null,
      anoAte: null,
      precoAte: null,
      cor: '',
      kmAte: null,
    };
    this.search.emit({ ...this.filters });
  }
}
