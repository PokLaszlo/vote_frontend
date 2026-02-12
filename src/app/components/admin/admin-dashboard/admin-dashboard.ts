import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AgendaItem, User } from '../../../models/meeting.model';
import { Subscription, interval } from 'rxjs';
import { filter, startWith, switchMap } from 'rxjs/operators';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  today: Date = new Date();

  agendaItems: AgendaItem[] = [];
  meetingId: number = 1;
  presentUsers: User[] = [];
  totalOwnershipInHouse: number = 10000; // Összes th. a házban
  presentRatioSum: number = 0;

  private pollingSub?: Subscription;
  loading: any;

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.startPolling();
  }

  startPolling(): void {
    this.pollingSub = interval(30000)
      .pipe(
        startWith(0),
        filter(() => !this.loading),
        switchMap(() => this.apiService.getMeeting(this.meetingId))
      )
      .subscribe({
        next: (data) => {
          this.agendaItems = data.agenda_items || [];
          this.presentUsers = data.present_users || [];
          this.calculateAttendance();
        },
        error: (err) => console.error('Admin frissítési hiba:', err)
      });
  }

  calculateAttendance(): void {
    if (!this.presentUsers || !Array.isArray(this.presentUsers)) {
      this.presentRatioSum = 0;
      return;
    }
    this.presentRatioSum = this.presentUsers.reduce((sum, u) => {
      // Biztosítjuk, hogy az ownership_ratio is szám legyen (ha null lenne a DB-ben)
      const ratio = Number(u.ownership_ratio) || 0;
      return sum + ratio;
    }, 0);
  }

  // Szavazás indítása/lezárása
  updateStatus(itemId: number, newStatus: 'ACTIVE' | 'CLOSED'): void {
    this.apiService.updateAgendaStatus(itemId, newStatus).subscribe({
      next: (updatedItem) => {
        // Megkeressük a helyi listában az elemet és frissítjük az állapotát
        const index = this.agendaItems.findIndex(i => i.id === updatedItem.id);
        if (index !== -1) {
          // Ezzel kényszerítjük az Angulart, hogy ne a pollingból vegye a régi adatot
          this.agendaItems[index] = updatedItem;
        }
        console.log('Státusz sikeresen frissítve!');
        const item = this.agendaItems.find(i => i.id === itemId);
        if (item) item.status = newStatus;
      },
      error: (err) => {
        console.error('Hiba történt!', err);
      }
    });
  }

  // Kiszámolja, hányan szavaztak már az aktív pontra
  getVoteProgress(item: any) {
    const votedCount = item?.votes?.length || 0;
    return `${votedCount} / ${this.presentUsers.length}`;
  }

  // Jegyzőkönyv nyomtatása
  printReport(): void {
    window.print();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'bg-success';
      case 'CLOSED': return 'bg-secondary';
      default: return 'bg-warning text-dark';
    }
  }

  ngOnDestroy(): void {
    this.pollingSub?.unsubscribe();
  }
  countVotes(votes: any[] | undefined, choice: string): number {
  if (!votes) return 0;
  return votes
    .filter(v => v.choice === choice)
    .reduce((sum, v) => sum + (Number(v.ownership_ratio) || 0), 0);
}
}