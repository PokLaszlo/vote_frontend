import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VotingService {
  private apiUrl = '/api'; // Proxy.conf.json miatt

  private state = new BehaviorSubject<any>({
    currentUser: JSON.parse(localStorage.getItem('user') || 'null'),
    currentMeeting: null,
    agendaItems: []
  });

  state$ = this.state.asObservable();

  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<any> {
    return this.http.post('/login', credentials).pipe(
      tap((res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.state.next({ ...this.state.value, currentUser: res.user });
      })
    );
  }

  loadMeeting(id: number) {
    this.http.get(`${this.apiUrl}/meetings/${id}`).subscribe({
      next: (meeting: any) => {
        this.state.next({
          ...this.state.value,
          currentMeeting: meeting,
          agendaItems: meeting.agenda_items || []
        });
      },
      error: (err) => console.error('Hiba a közgyűlés betöltésekor', err)
    });
  }

  castVote(resolutionId: number, choice: string) {
    return this.http.post(`${this.apiUrl}/resolutions/${resolutionId}/vote`, { vote: choice }).pipe(
      tap(() => {
        // Szavazás után újratöltjük az adatokat, hogy látszódjon a változás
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