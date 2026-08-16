import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Vehicle } from '../../../core/models/vehicle.model';
import { BrlPipe, KmPipe } from '../../pipes/format.pipe';

@Component({
  selector: 'app-vehicle-card',
  standalone: true,
  imports: [RouterLink, BrlPipe, KmPipe],
  templateUrl: './vehicle-card.component.html',
  styleUrl: './vehicle-card.component.scss',
})
export class VehicleCardComponent {
  @Input({ required: true }) vehicle!: Vehicle;
}
