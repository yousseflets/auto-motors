import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-photo-gallery',
  standalone: true,
  templateUrl: './photo-gallery.component.html',
  styleUrl: './photo-gallery.component.scss',
})
export class PhotoGalleryComponent {
  @Input() photos: string[] = [];
  active = 0;

  select(index: number): void {
    this.active = index;
  }

  prev(): void {
    if (!this.photos.length) return;
    this.active = (this.active - 1 + this.photos.length) % this.photos.length;
  }

  next(): void {
    if (!this.photos.length) return;
    this.active = (this.active + 1) % this.photos.length;
  }
}
