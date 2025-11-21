import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VehicleService } from '../services/vehicle.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { LayoutService } from '../services/layout.service';
import { Subscription } from 'rxjs';
import { DialogComponent } from '../dialog/dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface Vehicle {
  id?: number;
  vehicleNumber: string;
  driverName: string;
  driverCategory: string;
  timeOfEntry: Date;
  timeOfExit?: Date | null;
  status: 'Parked' | 'Left';
}

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {

  private subscription!: Subscription;

  isAdmin: boolean = false;
  isRegisterOpen = false;

  vehicleEntryForm!: FormGroup;
  vehicles: Vehicle[] = [];
  filteredVehicles: Vehicle[] = [];
  searchTerm: string = '';
  queuedVehicles: Vehicle[] = [];

  newVehicle: Partial<Vehicle> = {
    vehicleNumber: '',
    driverName: '',
    driverCategory: '',
  };

  errorMessage: string = '';
  successMessage: string = '';
  
  constructor(
    private fb: FormBuilder,
    private vehicleService: VehicleService,
    public authService: AuthService,
    private router: Router,
    private layoutService: LayoutService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
    }
    this.buildForm();
    this.isAdmin = this.authService.isAdmin();
    this.getVehicles();
    this.subscription = this.layoutService.registerToggle.subscribe(() => {
      this.isRegisterOpen = true; // open the sidenav
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  openRegisterSidenav() {
    this.isRegisterOpen = true;
  }

  closeRegisterSidenav() {
    this.isRegisterOpen = false;
  }

  private buildForm():void {
    this.vehicleEntryForm = this.fb.group({
      vehicleNumber: ['', [Validators.required, Validators.pattern('^[A-Z]{2}[0-9]{2}\\s[A-Z]{2}[0-9]{4}$')]],
      driverName: ['', [Validators.required, Validators.pattern('^[A-Z][a-z]*(\\s[A-Z][a-z]*)*$')]],
      driverCategory: ['', Validators.required],
    });
  }

  queueVehicle(): void {
    console.log("queue added");
    const num = this.vehicleEntryForm.get('vehicleNumber')?.value;
    const name = this.vehicleEntryForm.get('driverName')?.value;
    const category = this.vehicleEntryForm.get('driverCategory')?.value;

    if (!num || !name || !category) {
      this.errorMessage = 'All fields are required.';
      return;
    }
    const entry: Vehicle = {
      vehicleNumber: num,
      driverName: name,
      driverCategory: category ?? '',
      timeOfEntry: new Date(),
      timeOfExit: null,
      status: 'Parked',
    };

    this.queuedVehicles.push(entry);
    
    this.vehicleEntryForm.reset();
    Object.keys(this.vehicleEntryForm.controls).forEach(key => {
      const control = this.vehicleEntryForm.get(key);
      control?.setErrors(null);
      control?.markAsPristine();
      control?.markAsUntouched();
    });

    this.newVehicle = { vehicleNumber: '', driverName: '', driverCategory: '' };
    this.successMessage = 'Vehicle added to queue.';
    this.errorMessage = '';
  }

  submitQueuedVehicles(): void {
    if (!this.queuedVehicles.length) {
      return;
    }

    this.vehicleService.addMultipleVehicles(this.queuedVehicles).subscribe({
      next: (response) => {
        this.vehicles.push(...response);
        this.queuedVehicles = [];
        this.filterVehicles();
        this.snackBar.open('Vehicles submitted successfully!', 'Close', {
          duration: 3000,
          panelClass: ['snack-success'],
        });
      },
      error: () => {
        this.snackBar.open('Failed to submit vehicles.', 'Close', {
          duration: 3000,
          panelClass: ['snack-error'],
        });
      },
    });
  }

  filterVehicles(): void {
    const term = this.searchTerm.toLowerCase();

    if (!this.isAdmin) {
      this.vehicles = this.vehicles.filter(
        (vehicle) => vehicle.status !== 'Left'
      );
    }

    let filteredList = this.vehicles;

    if (term) {
      filteredList = filteredList.filter(
        (v) =>
          v.vehicleNumber.toLowerCase().includes(term) ||
          v.driverName.toLowerCase().includes(term)
      );
    }

    filteredList.sort((firstVehicle, secondVehicle) => {
      if (firstVehicle.status !== secondVehicle.status) {
        return firstVehicle.status === 'Parked' ? -1 : 1;
      }
      if (
        firstVehicle.status !== 'Parked' &&
        secondVehicle.status !== 'Parked'
      ) {
        return (
          new Date(secondVehicle.timeOfExit || Date.now()).getTime() -
          new Date(firstVehicle.timeOfExit || Date.now()).getTime()
        );
      }

      return (
        new Date(secondVehicle.timeOfEntry).getTime() -
        new Date(firstVehicle.timeOfEntry).getTime()
      );
    });

    this.filteredVehicles = filteredList;
  }

  private getVehicles(): void {
    this.vehicleService.getVehicles().subscribe({
      next: (data) => {
        this.vehicles = data;
        this.filterVehicles();
      },
      error: (err) => console.error(err),
    });
  }

  markAsExited(vehicle: Vehicle) {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: {
        message: `Do you really want to exit vehicle - ${vehicle.vehicleNumber} ?`,
        title: 'Exit Confirmation',
      },
      width: '450px',
      disableClose: true,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed && vehicle) {
        const updateData: Partial<Vehicle> = {
          status: 'Left',
          timeOfExit: new Date(),
        };
        this.vehicleService.updateVehicle(vehicle.id!, updateData).subscribe({
          next: (updatedVehicle) => {
            vehicle.status = updatedVehicle.status;
            vehicle.timeOfExit = updatedVehicle.timeOfExit;
            this.filterVehicles();
          },
          error: (err) => {
            console.error('Failed to update vehicle', err);
          },
        });
      }
    });
  }

  requestDelete(vehicle: Vehicle): void {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: {
        message: `Do you really want to delete vehicle - ${vehicle.vehicleNumber} ?`,
        title: 'Delete Confirmation',
      },
      width: '450px',
      disableClose: true,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed && vehicle) {
        this.vehicleService.deleteVehicle(vehicle.id!).subscribe({
          next: () => {
            this.vehicles = this.vehicles.filter((v) => v.id !== vehicle.id);
            this.filterVehicles();
          },
          error: (err) => {
            console.error('Failed to delete vehicle', err);
          },
        });
      }
    });
  }

  clearSearch() {
    this.searchTerm = '';
    this.filterVehicles();
  }
}
