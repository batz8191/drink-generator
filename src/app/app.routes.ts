import { Routes } from '@angular/router';
import { MyBarComponent } from './pages/my-bar/my-bar.component';
import { CocktailsComponent } from './pages/cocktails/cocktails.component';
import { NextBottleComponent } from './pages/next-bottle/next-bottle.component';
import { DealersChoiceComponent } from './pages/dealers-choice/dealers-choice.component';
import { CloudSyncComponent } from './pages/cloud-sync/cloud-sync.component';

export const routes: Routes = [
  { path: '', redirectTo: 'my-bar', pathMatch: 'full' },
  { path: 'my-bar', component: MyBarComponent, title: 'My Bar · Home Bar' },
  { path: 'cocktails', component: CocktailsComponent, title: 'Cocktails · Home Bar' },
  { path: 'next-bottle', component: NextBottleComponent, title: 'Next Bottle · Home Bar' },
  {
    path: 'dealers-choice',
    component: DealersChoiceComponent,
    title: "Dealer's Choice · Home Bar",
  },
  { path: 'sync', component: CloudSyncComponent, title: 'Cloud Sync · Home Bar' },
  { path: '**', redirectTo: 'my-bar' },
];
