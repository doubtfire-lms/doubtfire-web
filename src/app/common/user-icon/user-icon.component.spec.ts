import {describe, expect, it} from 'vitest';
import {User} from 'src/app/api/models/user/user';
import {UserIconComponent} from './user-icon.component';

describe('UserIconComponent initials', () => {
  it.each([
    {firstName: '-', lastName: 'Avery Morgan Taylor', nickname: '-Sam', expected: 'SA'},
    {firstName: '-', lastName: 'Avery Morgan Taylor', nickname: '-', expected: 'AM'},
    {firstName: '-', lastName: 'Avery Morgan Taylor', nickname: '', expected: 'AM'},
    {firstName: 'Avery Morgan Taylor', lastName: '', nickname: undefined, expected: 'AM'},
    {firstName: 'Avery Morgan Taylor', lastName: '-', nickname: '-Sam', expected: 'SA'},
    {firstName: 'Anne-Marie', lastName: 'Smith', nickname: 'Annie', expected: 'AS'},
    {firstName: 'Mary Jane', lastName: 'Smith', nickname: '', expected: 'MJ'},
    {firstName: '\u2011', lastName: 'Avery \u2010 Morgan', nickname: null, expected: 'AM'},
    {firstName: 'Avery', lastName: '-', nickname: '-', expected: 'A'},
    {firstName: '-', lastName: '-', nickname: 'Sam Avery', expected: 'S'},
    {firstName: '-', lastName: '-', nickname: '-', expected: ''},
  ])('renders "$expected" for "$firstName" / "$lastName" / "$nickname"', (names) => {
    const component = new UserIconComponent(null);
    component.user = Object.assign(new User(), {
      firstName: names.firstName,
      lastName: names.lastName,
      nickname: names.nickname,
    });

    expect(component.initials).toBe(names.expected);
  });
});
