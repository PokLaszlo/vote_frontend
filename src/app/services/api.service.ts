import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getMeeting(id: number): Observable<any> {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    return this.http.get(`${this.baseUrl}/meetings/${id}`,{headers}
  );
  }

  sendVote(resolutionId: number, vote: string): Observable<any> {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    return this.http.post(`${this.baseUrl}/votes`, {
      resolution_id: resolutionId,
      vote: vote
    }, { headers });
  }

  // Admin funkció: Napirendi pont aktiválása
  updateAgendaStatus(id: number, status: string): Observable<any> {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    return this.http.put(`${this.baseUrl}/agenda-items/${id}`, { status }, {headers});
  }
  requestToSpeak(agendaItemId: number): Observable<any> {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    return this.http.post(`${this.baseUrl}/agenda-items/${agendaItemId}/speak`, {headers});
  }
  createMeeting(meetingData: any): Observable<any> {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    return this.http.post(`${this.baseUrl}/meetings`, meetingData, { headers });
  }
  getAgendaItems(meetingId: number): Observable<any> {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
  
  return this.http.get<any[]>(`${this.baseUrl}/agenda-items`, { headers });
  }
}
