export type VehicleStatus = 'disponivel' | 'vendido';

export type FuelType = 'Flex' | 'Gasolina' | 'Etanol' | 'Diesel' | 'Híbrido' | 'Elétrico';
export type TransmissionType = 'Manual' | 'Automático' | 'CVT';

export interface Vehicle {
  id?: string;
  marca: string;
  modelo: string;
  versao: string;
  ano: number;
  km: number;
  cor: string;
  combustivel: FuelType;
  cambio: TransmissionType;
  preco: number;
  descricao: string;
  equipamentos: string[];
  fotos: string[];
  status: VehicleStatus;
  portas: number;
  finalPlaca: string;
  ipvaPago: boolean;
  licenciado: boolean;
  destaque: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface VehicleFilters {
  marca?: string;
  modelo?: string;
  anoDe?: number | null;
  anoAte?: number | null;
  precoAte?: number | null;
  cor?: string;
  kmAte?: number | null;
  status?: VehicleStatus;
  busca?: string;
}

export type VehicleFormData = Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>;
