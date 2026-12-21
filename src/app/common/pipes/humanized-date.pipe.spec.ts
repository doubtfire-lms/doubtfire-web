import moment from 'moment';
import {describe, expect, it} from 'vitest';
import {HumanizedDatePipe} from './humanized-date.pipe';

describe('HumanizedDatePipe', () => {
  it('can show just the time today without changing older dates', () => {
    const pipe = new HumanizedDatePipe();
    const today = moment().startOf('day').add(12, 'hours');
    const yesterday = today.clone().subtract(1, 'day');

    expect(pipe.transform(today, true)).toBe(today.format('LT'));
    expect(pipe.transform(today)).toBe(today.calendar());
    expect(pipe.transform(yesterday, true)).toBe(pipe.transform(yesterday));
  });

  it('create an instance', () => {
    const pipe = new HumanizedDatePipe();
    expect(pipe).toBeTruthy();
  });
});
