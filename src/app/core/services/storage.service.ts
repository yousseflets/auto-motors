import { Injectable, inject } from '@angular/core';
import {
  Storage,
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from '@angular/fire/storage';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly storage = environment.firebaseEnabled ? inject(Storage) : null;

  async uploadVehicleImage(file: File, vehicleId: string): Promise<string> {
    if (!environment.firebaseEnabled || !this.storage) {
      return this.toDataUrl(file);
    }

    const path = `vehicles/${vehicleId}/${Date.now()}-${file.name}`;
    const storageRef = ref(this.storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  }

  async deleteImage(url: string): Promise<void> {
    if (!environment.firebaseEnabled || !this.storage) return;
    if (!url.includes('firebasestorage')) return;

    try {
      const storageRef = ref(this.storage, url);
      await deleteObject(storageRef);
    } catch {
      // Ignora falhas de limpeza (URL antiga / já removida)
    }
  }

  private toDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
}
