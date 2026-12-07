import { Component, ChangeDetectorRef, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet, RouterLink, Router, ActivatedRoute, Event, NavigationEnd } from '@angular/router';
import { MainView } from './main-view/main-view';
import { StatsView } from './stats-view/stats-view';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


@Component({
  selector: 'app-root',
  imports: [FormsModule, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {
  protected readonly title = signal('BudgetApp');

  router: Router = inject(Router);
  route: ActivatedRoute = inject(ActivatedRoute);

  content: string = 'main';
  today = new Date();
  month: number = this.today.getMonth();
  year: number = this.today.getFullYear();
  months: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  years: number[] = Array.from(
    { length: 10 },
    (_, i) => this.today.getFullYear() - 5 + i
  );

  transactionsButtonIsDisabled: boolean = true;
  statisticsButtonIsDisabled: boolean = false;

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event: Event) => {
      if (event instanceof NavigationEnd) {
        if (event.url.includes('stats')) {
          this.content = 'stats';
          this.transactionsButtonIsDisabled = false;
          this.statisticsButtonIsDisabled = true;
        } else {
          this.content = 'main';
          this.transactionsButtonIsDisabled = true;
          this.statisticsButtonIsDisabled = false;
        }
        console.log('Navigation ending url:', event.url);
      }
    });
  }
  ngOnInit(): void {

    this.route.queryParamMap.subscribe(params => {
      this.month = Number(params.get('month') ?? this.today.getMonth());
      this.year = Number(params.get('year') ?? this.today.getFullYear());
    });

  }


  prevMonth(): void {
    if (this.month > 0) {
      this.month = this.month - 1;
    } else {
      this.month = 11;
      this.year = this.year - 1;
    }
    this.updateRoute();
  }

  nextMonth(): void {
    if (this.month < 11) {
      this.month = this.month + 1;
    } else {
      this.month = 0;
      this.year = this.year + 1;
    }
    this.updateRoute();
  }

  updateRoute(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        month: this.month,
        year: this.year
      },
      queryParamsHandling: 'merge',
      onSameUrlNavigation: 'reload'
    }
    )
  }

  debug(): void {
    console.log("Route: ", this.router.url);
  }

  changeContent(): void {
    if (this.content === 'main') {
      this.content = "stats";
      this.transactionsButtonIsDisabled = false;
      this.statisticsButtonIsDisabled = true;
    }
    else {
      this.content = "main";
      this.transactionsButtonIsDisabled = true;
      this.statisticsButtonIsDisabled = false;
    }
  }
}
