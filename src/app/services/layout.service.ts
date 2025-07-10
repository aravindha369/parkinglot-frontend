import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LayoutService {
  constructor() { }

  private registerToggleSubject = new Subject<void>();

  // Observable to listen for toggle events
  registerToggle = this.registerToggleSubject.asObservable();

  // Method to notify listeners to open register sidenav
  openRegisterSidenav() {
    this.registerToggleSubject.next();
  }
  
}
