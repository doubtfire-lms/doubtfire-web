import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';
import {MatTooltipModule} from '@angular/material/tooltip';

export interface LocationListItem {
  id: number;
  title: string;
  description: string;
  collapsedLabel?: string;
}

@Component({
  selector: 'f-location-list',
  host: {class: 'w-full self-start lg:sticky lg:top-2.5 lg:w-auto lg:shrink-0'},
  imports: [MatButtonModule, MatIconModule, MatListModule, MatTooltipModule],
  templateUrl: 'location-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationListComponent {
  readonly title = input.required<string>();
  readonly icon = input.required<string>();
  readonly items = input.required<LocationListItem[]>();
  readonly selection = input<number | null>(null);
  readonly busy = input(false);
  readonly editable = input(false);
  readonly editingId = input<number | null>(null);
  readonly selectItem = output<number>();
  readonly createItem = output<void>();
  readonly editItem = output<number>();
  readonly deleteItem = output<number>();
  readonly cancelEdit = output<void>();
  readonly renameItem = output<{id: number; title: string}>();
  readonly search = signal('');
  readonly collapsed = signal(false);
  readonly draftTitle = linkedSignal(
    () => this.items().find(({id}) => id === this.editingId())?.title ?? '',
  );
  private readonly renameInput = viewChild<ElementRef<HTMLInputElement>>('renameInput');
  readonly visible = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.items().filter(
      ({id, title, description}) =>
        id === this.editingId() || `${title} ${description}`.toLowerCase().includes(query),
    );
  });

  constructor() {
    afterRenderEffect(() => {
      const field = this.renameInput()?.nativeElement;
      field?.focus({preventScroll: true});
      field?.select();
    });
  }

  saveRename(event: Event, id: number): void {
    event.preventDefault();
    const title = this.draftTitle().trim();
    if (!this.busy() && title) {
      this.renameItem.emit({id, title});
    }
  }
}
