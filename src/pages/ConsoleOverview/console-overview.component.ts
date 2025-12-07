import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-console-overview',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule
  ],
  templateUrl: './console-overview.component.html',
  styleUrl: './console-overview.component.scss',
})
export class ConsoleOverview implements OnInit {
  currentUser: any = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
  }
}