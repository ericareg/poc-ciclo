import { Routes } from '@angular/router';
import { TabsPage } from './tabs/tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'hoje', loadComponent: () => import('./hoje/hoje.page').then((m) => m.HojePage) },
      { path: 'historico', loadComponent: () => import('./historico/historico.page').then((m) => m.HistoricoPage) },
      { path: 'itens', loadComponent: () => import('./itens/itens.page').then((m) => m.ItensPage) },
      { path: '', redirectTo: 'hoje', pathMatch: 'full' },
    ],
  },
];
