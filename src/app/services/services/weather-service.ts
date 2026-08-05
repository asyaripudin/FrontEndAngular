import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  apiUrl = 'http://localhost:5013/WeatherForecast';
  constructor(private http: HttpClient) {}
  
  getWeatherData() {
    return this.http.get<any[]>(this.apiUrl);
  }
}
