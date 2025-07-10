import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Vehicle } from '../dashboard/dashboard.component';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {

  private apiUrl = 'http://localhost:8080/parking';
  private apiGetAllVehicleList = 'http://localhost:8080/parking/vehiclesList';
  private apiGetParkedList = 'http://localhost:8080/parking/getParkedList';
  private apiAddNewVehicle = 'http://localhost:8080/parking/newVehicleDetails';
  private apiUpdateStatus = 'http://localhost:8080/parking/put';
  private apiUDeleteStatus = 'http://localhost:8080/parking/delete';


  constructor(private http: HttpClient, public authService:AuthService) {}

  getVehicles(): Observable<Vehicle[]> {
    if(this.authService.isAdmin()) {
      return this.http.get<Vehicle[]>(this.apiGetAllVehicleList);
    } else {
      return this.http.get<Vehicle[]>(this.apiGetParkedList);
    }
  }

  addMultipleVehicles(v: Vehicle[]): Observable<Vehicle[]> {
    return this.http.post<any[]>(this.apiAddNewVehicle, v);
  }

  updateVehicle(id: number, data: Partial<Vehicle>): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.apiUpdateStatus}/${id}`, data);
  }

  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUDeleteStatus}/${id}`);
  }

  /*
  addVehicle(vehicle: any): Observable<any> {
    const headers = new HttpHeaders({ user: 'admin' });
    return this.http.post(this.apiUrl, vehicle, { headers });
  }
    */

}
