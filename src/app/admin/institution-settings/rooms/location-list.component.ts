import {ChangeDetectionStrategy, Component, computed, input, output, signal} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';
import {MatTooltipModule} from '@angular/material/tooltip';

export interface LocationListItem {
  id: number;
  title: string;
  description: string;
  collapsedLabel?: string;
  planStatus?: string;
  inactive?: boolean;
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
  readonly selectItem = output<number>();
  readonly createItem = output<void>();
  readonly search = signal('');
  readonly collapsed = signal(false);
  readonly visible = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.items().filter(({title, description}) =>
      `${title} ${description}`.toLowerCase().includes(query),
    );
  });
}
