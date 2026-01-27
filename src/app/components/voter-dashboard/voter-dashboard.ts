import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, take } from 'rxjs';
import { Router } from '@angular/router';
import { VotingService } from '../../services/voting';
import { AgendaItem, AppState } from '../../models';
import Swal from 'sweetalert2';
import { NavbarComponent } from '../navbar/navbar.component'; // <--- ide kell importálni

@Component({
  selector: 'app-voter-dashboard',
  standalone: true,
  imports: [CommonModule, NavbarComponent], // <--- itt hozzáadva!
  templateUrl: './voter-dashboard.html',
  styleUrls: ['./voter-dashboard.css']
})
export class VoterDashboardComponent implements OnInit {
  state$: Observable<AppState>;

  constructor(private votingService: VotingService, private router: Router) {
    this.state$ = this.votingService.state$;
  }

  ngOnInit() {
    this.state$.pipe(take(1)).subscribe(state => {
      if (!state.currentUser) {
        this.router.navigate(['/']);
      }
    });
  }

  vote(itemId: number, choice: 'IGEN' | 'NEM' | 'TARTÓZKODIK') {
    this.votingService.castVote(itemId, choice);
    Swal.fire({
      title: "Szavazatát sikeresen rögzítettük!",
      icon: "success",
    });
  }

  speak(itemId: number) {
    this.votingService.requestToSpeak(itemId);
    Swal.fire({
      title: 'Felszólalási igényét jeleztük az elnöknek!',
      icon: "info",
    });
  }

  hasVoted(item: AgendaItem, userId: string): boolean {
    return item.votes.some(v => v.ownerId === userId);
  }

  logout() {
    this.votingService.logout();
    this.router.navigate(['/']);
  }
}
