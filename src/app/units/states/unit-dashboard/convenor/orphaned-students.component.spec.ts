import {beforeEach, describe, expect, it} from 'vitest';
import {TestbedHarnessEnvironment} from '@angular/cdk/testing/testbed';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialogHarness} from '@angular/material/dialog/testing';
import {Project, Tutorial, TutorialStream, Unit, User} from 'src/app/api/models/doubtfire-model';
import {OrphanedStudentsComponent} from './orphaned-students.component';

describe('OrphanedStudentsComponent', () => {
  const unit = new Unit();
  const main = stream(1, 'Main Feedback', 'feedback');
  const review = stream(2, 'Review', 'feedback');
  const lab = stream(3, 'Lab', 'timetable');
  const other = stream(4, 'Other', 'unclassified');
  let fixture: ComponentFixture<OrphanedStudentsComponent>;
  let page: HTMLElement;

  function stream(id: number, name: string, category: TutorialStream['category']): TutorialStream {
    return Object.assign(new TutorialStream(), {id, name, category});
  }

  function tutorial(tutorialStream: TutorialStream | null, hasTutor = true): Tutorial {
    return Object.assign(new Tutorial(unit), {
      id: tutorialStream?.id ?? 5,
      tutorialStream,
      tutor: hasTutor ? Object.assign(new User(), {id: 7}) : null,
    });
  }

  function project(id: number, firstName: string, ...tutorials: Tutorial[]): Project {
    const student = Object.assign(new User(), {firstName, username: 's' + id});
    const result = Object.assign(new Project(unit), {id, student, enrolled: true});
    tutorials.forEach((t) => result.tutorialEnrolmentsCache.add(t));
    return result;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrphanedStudentsComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(OrphanedStudentsComponent);
    page = fixture.nativeElement;
  });

  function render(
    students: Project[] | 'Unavailable' | null,
    streams = [main, review, lab, other],
  ): void {
    fixture.componentRef.setInput('streams', streams);
    fixture.componentRef.setInput('students', students);
    fixture.detectChanges();
  }

  it('counts enrolled students separately for each feedback stream without listing names inline', () => {
    const withdrawn = project(4, 'Kim');
    withdrawn.enrolled = false;
    render([
      project(1, 'Sam', tutorial(lab)),
      project(2, 'Alex', tutorial(main, false), tutorial(review)),
      project(3, 'Jo', tutorial(main), tutorial(review)),
      withdrawn,
    ]);

    expect(Array.from(page.querySelectorAll('li p'), (p) => p.textContent.trim())).toEqual([
      '2 students have no assigned marker in the Main Feedback stream.',
      '1 student has no assigned marker in the Review stream.',
    ]);
    expect(page.textContent).not.toMatch(/Alex|Sam/);
  });

  it.each([
    {name: 'Main Feedback', list: /^\s*Alex\s*s2\s*Sam\s*s1\s*$/},
    {name: 'Review', list: /^\s*Sam\s*s1\s*$/},
  ])(
    'opens an alphabetical list of students without an assigned marker in $name',
    async ({name, list}) => {
      render([project(1, 'Sam'), project(2, 'Alex', tutorial(review))]);
      page
        .querySelector<HTMLButtonElement>(
          `button[aria-label="View students without an assigned marker in the ${name} stream"]`,
        )
        .click();

      const dialog =
        await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(MatDialogHarness);
      expect(await dialog.getTitleText()).toBe(`Students without an assigned marker in ${name}`);
      expect(await dialog.getContentText()).toMatch(list);
      await dialog.close();
    },
  );

  it('treats a tutorial without a stream as covering all feedback streams when it has a marker', () => {
    render([project(1, 'Alex', tutorial(null))]);
    expect(page.querySelector('mat-card')).toBeNull();

    render([project(1, 'Alex', tutorial(null, false))]);
    expect(page.querySelectorAll('li')).toHaveLength(2);
  });

  it('matches assigned streams by ID and omits fully allocated streams', () => {
    const reloadedMain = stream(main.id, main.name, main.category);
    render([project(1, 'Alex', tutorial(main))], [reloadedMain, review]);
    expect(page.querySelectorAll('li')).toHaveLength(1);
    expect(page.textContent).toContain('Review');
  });

  it('hides the card when the unit has no feedback streams', () => {
    render([project(1, 'Alex')], [lab, other]);
    expect(page.querySelector('mat-card')).toBeNull();
  });

  it.each([
    {state: 'loading', students: null},
    {state: 'unavailable', students: 'Unavailable' as const},
    {state: 'empty', students: []},
    {state: 'fully allocated', students: [project(1, 'Alex', tutorial(main), tutorial(review))]},
  ])('hides the card when the roster is $state', ({students}) => {
    render(students);
    expect(page.querySelector('mat-card')).toBeNull();
  });
});
