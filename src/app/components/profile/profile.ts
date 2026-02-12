import { Component, OnInit } from '@angular/core';
import { VotingService } from '../../services/voting';
import { Apartment, Owner } from '../../models/meeting.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class ProfileComponent implements OnInit {
  currentApartment: Apartment | null = null;
  currentOwner: Owner | null = null;

  constructor(private votingService: VotingService) {}

  ngOnInit(): void {
    this.votingService.meetingState$.subscribe(state => {
      this.currentApartment = state.currentApartment;
      this.currentOwner = state.currentUser;
    });
  }
}
