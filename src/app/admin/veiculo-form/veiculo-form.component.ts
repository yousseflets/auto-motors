import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { VEHICLE_EQUIPMENT } from '../../core/constants/equipment.constants';
import {
  FuelType,
  TransmissionType,
  VehicleFormData,
  VehicleStatus,
} from '../../core/models/vehicle.model';
import { StorageService } from '../../core/services/storage.service';
import { VehicleService } from '../../core/services/vehicle.service';
import { BrlPipe, KmPipe } from '../../shared/pipes/format.pipe';

@Component({
  selector: 'app-veiculo-form',
  standalone: true,
  imports: [FormsModule, RouterLink, BrlPipe, KmPipe],
  templateUrl: './veiculo-form.component.html',
  styleUrl: './veiculo-form.component.scss',
})
export class VeiculoFormComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehicleService = inject(VehicleService);
  private readonly storageService = inject(StorageService);

  readonly equipmentOptions = VEHICLE_EQUIPMENT;
  readonly fuels: FuelType[] = ['Flex', 'Gasolina', 'Etanol', 'Diesel', 'Híbrido', 'Elétrico'];
  readonly transmissions: TransmissionType[] = ['Manual', 'Automático', 'CVT'];
  readonly statuses: VehicleStatus[] = ['disponivel', 'vendido'];

  id: string | null = null;
  saving = false;
  uploading = false;
  error = '';

  form: VehicleFormData = this.emptyForm();

  get isEdit(): boolean {
    return !!this.id;
  }

  get title(): string {
    return this.isEdit ? 'Editar Veículo' : 'Adicionar Veículo';
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (!this.id) return;

    this.vehicleService.getById(this.id).subscribe((vehicle) => {
      if (!vehicle) {
        this.error = 'Veículo não encontrado.';
        return;
      }
      const { id: _id, createdAt: _c, updatedAt: _u, ...data } = vehicle;
      this.form = { ...data };
    });
  }

  toggleEquipment(item: string): void {
    const set = new Set(this.form.equipamentos);
    if (set.has(item)) set.delete(item);
    else set.add(item);
    this.form.equipamentos = [...set];
  }

  hasEquipment(item: string): boolean {
    return this.form.equipamentos.includes(item);
  }

  async onFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    if (!files.length) return;

    const remaining = 10 - this.form.fotos.length;
    if (remaining <= 0) {
      this.error = 'Máximo de 10 fotos.';
      return;
    }

    this.uploading = true;
    this.error = '';
    try {
      const selected = files.slice(0, remaining);
      const vehicleKey = this.id || 'temp';
      const urls = await Promise.all(
        selected.map((file) => this.storageService.uploadVehicleImage(file, vehicleKey))
      );
      this.form.fotos = [...this.form.fotos, ...urls];
    } catch {
      this.error = 'Falha no upload de imagens.';
    } finally {
      this.uploading = false;
      input.value = '';
    }
  }

  removePhoto(index: number): void {
    this.form.fotos = this.form.fotos.filter((_, i) => i !== index);
  }

  /** A primeira foto do array e a capa no site. */
  setCoverPhoto(index: number): void {
    if (index <= 0 || index >= this.form.fotos.length) return;
    const selected = this.form.fotos[index];
    this.form.fotos = [selected, ...this.form.fotos.filter((_, i) => i !== index)];
  }

  isCover(index: number): boolean {
    return index === 0 && this.form.fotos.length > 0;
  }

  async save(): Promise<void> {
    this.saving = true;
    this.error = '';
    try {
      if (this.id) {
        await this.vehicleService.update(this.id, this.form);
      } else {
        const newId = await this.vehicleService.create(this.form);
        this.id = newId;
      }
      await this.router.navigateByUrl('/admin/veiculos');
    } catch {
      this.error = 'Não foi possível salvar o veículo.';
    } finally {
      this.saving = false;
    }
  }

  private emptyForm(): VehicleFormData {
    return {
      marca: '',
      modelo: '',
      versao: '',
      ano: new Date().getFullYear(),
      km: 0,
      cor: '',
      combustivel: 'Flex',
      cambio: 'Automático',
      preco: 0,
      descricao: '',
      equipamentos: [],
      fotos: [],
      status: 'disponivel',
      portas: 4,
      finalPlaca: '',
      ipvaPago: true,
      licenciado: true,
      destaque: false,
    };
  }
}
