import { Component } from '@angular/core';
import { WorldComponent } from './world/world.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WorldComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isRunning = false;
  speed = 1;
  selectedSection = 'Overview';

  toggleSimulation(): void {
    this.isRunning = !this.isRunning;
  }

  changeSpeed(): void {
    if (this.speed === 1) {
      this.speed = 2;
    } else if (this.speed === 2) {
      this.speed = 4;
    } else {
      this.speed = 1;
    }
  }

  selectSection(section: string): void {
    this.selectedSection = section;
  }
}