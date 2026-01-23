import { Component, input, ChangeDetectorRef, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData } from 'chart.js';
import { BudgetApiService } from '../services/budget-api.service';

@Component({
  selector: 'app-stats-view',
  imports: [BaseChartDirective],
  templateUrl: './stats-view.html',
  styleUrl: './stats-view.css',
})
export class StatsView {

  month = input.required<number>();
  year = input.required<number>();

  chartData: any;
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
    this.api.getChartData(this.month(), this.year()).subscribe(data => {
      this.chartData = Array.isArray(data) ? data : {};
      this.totalExpenses = this.chartData.reduce((sum: number, cat: { total: number; }) => sum + cat.total, 0);
      console.log('Chart Data:', this.chartData);
      this.cdr.detectChanges();
    });
  };

  getBarChartData(): ChartData<'bar'> {
  return {
    labels: this.chartData.map((cat: { name: any; }) => cat.name),
    datasets: [
      {
        label: 'Wydatki',
        data: this.chartData.map((cat: { total: any; }) => cat.total)
      }
    ]
  };
}

getDoughnutChartData(): ChartData<'doughnut'> { {
    return {
      labels: this.chartData.map((cat: { name: any; }) => cat.name),
      datasets: [
        {
          label: 'Wydatki',
          data: this.chartData.map((cat: { percentage: any; }) => cat.percentage)
        }
      ]
    };
  }
};

  getCategoryNames(): any {
    let data = {datasets: [{data: []}]};
    data.datasets[0].data = this.chartData.map((cat: { categoryName: any; }) => cat.categoryName);
    return data;
  };

}
