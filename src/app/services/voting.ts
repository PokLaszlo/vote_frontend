import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VotingService {
  private apiUrl = '/api';

  private state = new BehaviorSubject<any>({
    currentUser: JSON.parse(
      (localStorage.getItem('user') !== null && localStorage.getItem('user') !== 'undefined')
        ? localStorage.getItem('user')!
        : 'null'
    ),
    currentMeeting: null,
    agendaItems: [],
    apartments: [] // Visszatesszük a kompatibilitás miatt
  });

  state$ = this.state.asObservable();

  constructor(private http: HttpClient) { }

  // JAVÍTOTT LOGIN: Most már objektumot vár (email, password)
  // ... a többi rész változatlan
  login(credentials: any): Observable<any> {
    // Átírtuk /api/login-ra, hogy a Laravel api.php-je megtalálja
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(

      tap((res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.state.next({ ...this.state.value, currentUser: res.user });
      })
    );
  }
  // ...

  // ÚJ: Kell a login oldalnak
  getApartments() {
    // Itt valójában a usereket kérjük le a backendről
    return this.http.get(`${this.apiUrl}/users`);
  }

  // ÚJ: Kell az admin oldalnak
  setAgendaStatus(itemId: number, status: string) {
    return this.http.put(`${this.apiUrl}/agenda-items/${itemId}`, { status }).subscribe(() => {
      if (this.state.value.currentMeeting) {
        this.loadMeeting(this.state.value.currentMeeting.id);
      }
    });
  }

  loadMeeting(id: number) {
    this.http.get(`${this.apiUrl}/meetings/${id}`).subscribe({
      next: (meeting: any) => {
        this.state.next({
          ...this.state.value,
          currentMeeting: meeting,
          agendaItems: meeting.agenda_items || []
        });
      }
    });
  }

  castVote(resolutionId: number, choice: string) {
    return this.http.post(`${this.apiUrl}/resolutions/${resolutionId}/vote`, { vote: choice }).pipe(
      tap(() => {
        const meetingId = this.state.value.currentMeeting.id;
        this.loadMeeting(meetingId);
      })
    );
  }

  logout() {
    localStorage.clear();
    this.state.next({ currentUser: null, currentMeeting: null, agendaItems: [] });
  }
}