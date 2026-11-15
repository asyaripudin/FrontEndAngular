import { Component } from '@angular/core';

@Component({
  selector: 'app-about.component',
  standalone: true,
  imports: [],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss'],
})
export class AboutComponent {
   currentYear = new Date().getFullYear();
}
