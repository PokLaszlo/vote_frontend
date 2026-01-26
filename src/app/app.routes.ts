import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { VoterDashboardComponent } from './components/voter-dashboard/voter-dashboard';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard';
import { ProfileComponent } from './components/profile/profile';
import { HelpComponent } from './components/help/help';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'voter', component: VoterDashboardComponent },
  { path: 'admin', component: AdminDashboardComponent },

  // 👉 PROFIL OLDAL
  { path: 'profile', component: ProfileComponent },
  {path: 'help', component: HelpComponent},
  

  { path: '**', redirectTo: '' },
];
