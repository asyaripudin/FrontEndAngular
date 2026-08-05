import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { WeatherService } from '../../services/services/weather-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-weather-forecast',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './weather-forecast.component.html',
  styleUrls: ['./weather-forecast.component.scss']
})
export class WeatherForecastComponent implements OnInit {
    weatherData: any[] = [];

    currentPage = 1;
    pageSize = 5;
    pageSizeOptions = [3, 5, 10, 50];
    searchText = '';

  constructor(private weatherService: WeatherService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.weatherService.getWeatherData().subscribe((data: any[]) => {
     
      console.log(data);
      this.weatherData = data;
      this.cdr.detectChanges();
    });
  }
   get totalPages(): number {
    
     let filteredData = this.weatherData;

  if (this.searchText.trim() !== '') {

    filteredData = this.weatherData.filter(w =>

      w.summary?.toLowerCase()
        .includes(this.searchText.toLowerCase())

      ||

      w.temperatureC?.toString()
        .includes(this.searchText)

      ||

      w.temperatureF?.toString()
        .includes(this.searchText)

      ||

      w.date?.toString()
        .toLowerCase()
        .includes(this.searchText.toLowerCase())
    );
  }

    return Math.ceil(
      filteredData.length / this.pageSize
    );    
  }
  get paginatedData(): any[] {
    let filteredData = this.weatherData;

    if (this.searchText.trim() !== '') {

     filteredData = this.weatherData.filter(w =>

        w.summary?.toLowerCase()
          .includes(this.searchText.toLowerCase())

        ||

        w.temperatureC?.toString()
          .includes(this.searchText)

        ||

        w.temperatureF?.toString()
          .includes(this.searchText)

        ||

        w.date?.toString()
          .toLowerCase()
          .includes(this.searchText.toLowerCase())
      );
    }

    const start =
      (this.currentPage - 1) * this.pageSize;
    
    const end = start + this.pageSize;

    return filteredData.slice(start, end);
  }

  firstPage(): void {
    this.currentPage = 1;
  }
  prevPage(): void {

    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
  nextPage(): void {

    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
  lastPage(): void {
    this.currentPage = this.totalPages;
  }
  onPageSizeChange(): void {
    this.currentPage = 1;
  }
}
