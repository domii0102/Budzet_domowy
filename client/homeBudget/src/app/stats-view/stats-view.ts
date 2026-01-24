import { Component, input, ChangeDetectorRef, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData } from 'chart.js';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs/operators';
import { BudgetApiService } from '../services/budget-api.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-stats-view',
  imports: [BaseChartDirective],
  templateUrl: './stats-view.html',
  styleUrl: './stats-view.css',
})
export class StatsView {

  route = inject(ActivatedRoute);
  today = new Date();
  month = this.today.getMonth();
  year = this.today.getFullYear();

  chartData: any = [];
  totalExpenses: number = 0;

  api: BudgetApiService = inject(BudgetApiService);
  cdr: ChangeDetectorRef = inject(ChangeDetectorRef);



  ngOnInit(): void {
    this.reload();
  };

  ngOnChanges(): void {
    this.reload();
  };


  reload(): void {
    this.route.queryParamMap.subscribe(params => {
      this.month = Number(params.get('month') ?? this.today.getMonth());
      this.year  = Number(params.get('year')  ?? this.today.getFullYear());

    this.api.getChartData(this.month, this.year).subscribe(data => {
      this.chartData = Array.isArray(data) ? data : {};
      this.totalExpenses = this.chartData.reduce((sum: number, cat: { total: number; }) => sum + cat.total, 0);
      console.log('Chart Data:', this.chartData);
      this.cdr.detectChanges();
    });
    });
  };

  getBarChartData(): ChartData<'bar'> {
    return {
      labels: this.chartData.map((cat: { name: any; }) => cat.name),
      datasets: [
        {
          label: 'Expenses',
          data: this.chartData.map((cat: { total: any; }) => cat.total)
        }
      ]
    };
  }

  getDoughnutChartData(): ChartData<'doughnut'> {
    {
      return {
        labels: this.chartData.map((cat: { name: any; }) => cat.name),
        datasets: [
          {
            label: 'Expenses',
            data: this.chartData.map((cat: any) => {
                if (this.totalExpenses === 0) return 0;
                return (cat.total / this.totalExpenses) * 100;
            })
          }
        ]
      };
    }
  };

  getCategoryNames(): any {
    let data = { datasets: [{ data: [] }] };
    data.datasets[0].data = this.chartData.map((cat: { categoryName: any; }) => cat.categoryName);
    return data;
  };
  public doughnutChartOptions: any = {
  plugins: {
    tooltip: {
      callbacks: {
        label: (context: any) => {
          let label = context.label || '';
          let value = context.raw || 0;
          return `${label}: ${value.toFixed(2)}%`;
        }
      }
    }
  }
};
  public barChartOptions: any = {
    plugins: {
    tooltip: {
      callbacks: {
        label: (context: any) => {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null) {
            label += context.parsed.y + ' PLN';
          }
          return label;
        }
      }
    }
  }
};
}
