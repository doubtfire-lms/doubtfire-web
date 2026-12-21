import moment from 'moment';
import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
  name: 'humanizedDate',
  standalone: false,
})
export class HumanizedDatePipe implements PipeTransform {
  transform(value: unknown, timeOnlyToday = false): string {
    if (value == null) {
      return '';
    }
    return moment(value).calendar(null, {
      sameDay: timeOnlyToday ? 'LT' : '',
      nextDay: '[tomorrow]',
      nextWeek: '[this] dddd',
      lastDay: '[yesterday]',
      lastWeek: '[last] dddd',
      sameElse: 'DD/MM/YYYY',
    });
  }
}
