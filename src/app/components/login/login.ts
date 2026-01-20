import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { VotingService } from '../../services/voting';
import { Apartment, Owner } from '../../models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterOutlet],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent implements OnInit {

  apartments: Apartment[] = [];
  availableOwners: Owner[] = [];

  selectedApartmentId = '';
  selectedOwnerId = '';

  constructor(
    private votingService: VotingService,
    private router: Router
  ) {
    this.apartments = this.votingService.getApartments();
  }

  ngOnInit(): void {}

  onApartmentChange(): void {
    const apt = this.apartments.find(a => a.id === this.selectedApartmentId);
    this.availableOwners = apt ? apt.owners : [];
    this.selectedOwnerId = '';
  }

  onLogin(): void {
    if (this.selectedApartmentId && this.selectedOwnerId) {
      this.votingService.login(this.selectedApartmentId, this.selectedOwnerId);
      this.router.navigate(['/voter']);
    }
  }

  goToAdmin(): void {
    this.router.navigate(['/admin']);
  }
}
