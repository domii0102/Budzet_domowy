import { App } from './app';
import { Routes } from '@angular/router';
import { MainView } from './main-view/main-view';
import { LimitsView } from './limits-view/limits-view';
import { CategoriesView } from './categories-view/categories-view';
import { StatsView } from './stats-view/stats-view';
import { PageNotFound } from './page-not-found/page-not-found';

export const routes: Routes = [
    {
        path: '',
        component: App,
        children: [
            {
                path: '',
                component: MainView,
                children: [
                    {
                        path: 'limits',
                        component: LimitsView
                    },
                    {
                        path: 'categories',
                        component: CategoriesView
                    }
                ]
            },
            {
                path: 'stats',
                component: StatsView
            },
        ]
    },
    {
        path: '**',
        component: PageNotFound
    }

];
