import { Component} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { WeatherForecastComponent } from './pages/weather-forecast/weather-forecast.component';
import { AdminPageComponent } from './pages/admin-page.component/admin-page.component';
import { StaffPageComponent } from './pages/staff-page.component/staff-page.component';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

}
