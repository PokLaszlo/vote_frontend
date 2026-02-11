import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VotingService } from '../../services/voting';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit {
  // Egyszerűsítjük a logint az API-hoz
  email = '';
  password = '';
  errorMessage = '';
  loggedIn = false;

  constructor(private votingService: VotingService, private router: Router) {}

  ngOnInit(): void {}

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Kérjük, töltse ki az összes mezőt!';
      return;
    }
    this.votingService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        // Ha admin, az admin dashboardra küldjük, egyébként a voterre
        console.log(res);
        this.loggedIn = true;
        if (res.user.role.name === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/voter-dashboard']);
        }
      },
      error: (err) => {
        this.errorMessage = 'Hibás email vagy jelszó!';
      }
    });
  }
}