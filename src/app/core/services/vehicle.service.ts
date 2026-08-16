import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from '@angular/fire/firestore';
import { Observable, from, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MOCK_VEHICLES } from '../constants/mock-vehicles';
import {
  Vehicle,
  VehicleFilters,
  VehicleFormData,
} from '../models/vehicle.model';

const LOCAL_KEY = 'apm_vehicles';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly firestore = environment.firebaseEnabled
    ? inject(Firestore)
    : null;

  list(filters?: VehicleFilters): Observable<Vehicle[]> {
    return from(this.fetchAll()).pipe(
      map((vehicles) => this.applyFilters(vehicles, filters))
    );
  }

  getById(id: string): Observable<Vehicle | undefined> {
    return from(this.fetchById(id));
  }

  featured(limit = 6): Observable<Vehicle[]> {
    return this.list({ status: 'disponivel' }).pipe(
      map((items) => {
        const highlighted = items.filter((v) => v.destaque);
        const others = items.filter((v) => !v.destaque);
        return [...highlighted, ...others].slice(0, limit);
      })
    );
  }

  async create(data: VehicleFormData): Promise<string> {
    const now = Date.now();
    const payload = { ...data, createdAt: now, updatedAt: now };

    if (environment.firebaseEnabled && this.firestore) {
      const ref = await addDoc(collection(this.firestore, 'vehicles'), payload);
      return ref.id;
    }

    const vehicles = this.readLocal();
    const id = crypto.randomUUID();
    vehicles.unshift({ ...payload, id });
    this.writeLocal(vehicles);
    return id;
  }

  async update(id: string, data: Partial<VehicleFormData>): Promise<void> {
    const payload = { ...data, updatedAt: Date.now() };

    if (environment.firebaseEnabled && this.firestore) {
      await updateDoc(doc(this.firestore, 'vehicles', id), payload);
      return;
    }

    const vehicles = this.readLocal();
    const index = vehicles.findIndex((v) => v.id === id);
    if (index === -1) throw new Error('Veículo não encontrado');
    vehicles[index] = { ...vehicles[index], ...payload };
    this.writeLocal(vehicles);
  }

  async remove(id: string): Promise<void> {
    if (environment.firebaseEnabled && this.firestore) {
      await deleteDoc(doc(this.firestore, 'vehicles', id));
      return;
    }

    this.writeLocal(this.readLocal().filter((v) => v.id !== id));
  }

  uniqueValues(field: 'marca' | 'modelo' | 'cor'): Observable<string[]> {
    return from(this.fetchAll()).pipe(
      map((vehicles) =>
        [...new Set(vehicles.map((v) => v[field]).filter(Boolean))].sort()
      )
    );
  }

  private async fetchAll(): Promise<Vehicle[]> {
    if (environment.firebaseEnabled && this.firestore) {
      const q = query(
        collection(this.firestore, 'vehicles'),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Vehicle) }));
    }
    return this.readLocal();
  }

  private async fetchById(id: string): Promise<Vehicle | undefined> {
    if (environment.firebaseEnabled && this.firestore) {
      const snap = await getDoc(doc(this.firestore, 'vehicles', id));
      if (!snap.exists()) return undefined;
      return { id: snap.id, ...(snap.data() as Vehicle) };
    }
    return this.readLocal().find((v) => v.id === id);
  }

  private applyFilters(
    vehicles: Vehicle[],
    filters?: VehicleFilters
  ): Vehicle[] {
    if (!filters) return vehicles;

    return vehicles.filter((v) => {
      if (filters.status && v.status !== filters.status) return false;
      if (filters.marca && v.marca !== filters.marca) return false;
      if (filters.modelo && v.modelo !== filters.modelo) return false;
      if (filters.cor && v.cor !== filters.cor) return false;
      if (filters.anoDe != null && v.ano < filters.anoDe) return false;
      if (filters.anoAte != null && v.ano > filters.anoAte) return false;
      if (filters.precoAte != null && v.preco > filters.precoAte) return false;
      if (filters.kmAte != null && v.km > filters.kmAte) return false;
      if (filters.busca) {
        const q = filters.busca.toLowerCase();
        const hay = `${v.marca} ${v.modelo} ${v.versao}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  private readLocal(): Vehicle[] {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) return JSON.parse(raw) as Vehicle[];
    } catch {
      // continua com mock
    }
    const seed = structuredClone(MOCK_VEHICLES);
    this.writeLocal(seed);
    return seed;
  }

  private writeLocal(vehicles: Vehicle[]): void {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(vehicles));
  }
}
