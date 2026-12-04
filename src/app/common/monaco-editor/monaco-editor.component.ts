import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnDestroy,
  Output,
  ViewChild,
  forwardRef,
  inject,
} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';
import {monaco} from './monaco-environment';

// Loose on purpose: callers pass plain option objects, some with legacy keys.
export interface MonacoEditorOptions {
  language?: string;
  theme?: string;
  readOnly?: boolean;
  [key: string]: unknown;
}

export interface MonacoDiffModel {
  code: string;
  language?: string;
  uri?: monaco.Uri;
}

const HOST_STYLES = ':host{display:block;height:200px}.f-monaco-container{width:100%;height:98%}';

function applyLanguageAndTheme(
  model: monaco.editor.ITextModel | null,
  options: MonacoEditorOptions,
) {
  if (model && options.language && model.getLanguageId() !== options.language) {
    monaco.editor.setModelLanguage(model, options.language);
  }
  if (options.theme) {
    monaco.editor.setTheme(options.theme);
  }
}

@Component({
  selector: 'f-monaco-editor',
  templateUrl: './monaco-editor.component.html',
  styles: [HOST_STYLES],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MonacoEditorComponent),
      multi: true,
    },
  ],
})
export class MonacoEditorComponent implements AfterViewInit, OnDestroy, ControlValueAccessor {
  @Input() set options(options: MonacoEditorOptions | null | undefined) {
    this._options = options ?? {};
    this.applyOptions();
  }
  get options(): MonacoEditorOptions {
    return this._options;
  }

  @Output() readonly init: EventEmitter<monaco.editor.IStandaloneCodeEditor> = new EventEmitter();

  @ViewChild('container', {static: true}) private container: ElementRef<HTMLDivElement>;

  public editor?: monaco.editor.IStandaloneCodeEditor;

  private readonly zone = inject(NgZone);
  private _options: MonacoEditorOptions = {};
  private value = '';
  private disabled = false;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  ngAfterViewInit(): void {
    this.editor = this.zone.runOutsideAngular(() =>
      monaco.editor.create(this.container.nativeElement, {
        automaticLayout: true,
        ...(this._options as monaco.editor.IStandaloneEditorConstructionOptions),
        readOnly: this.disabled || !!this._options.readOnly,
        value: this.value,
      }),
    );

    this.editor.onDidChangeModelContent(() => {
      const value = this.editor.getValue();
      if (value === this.value) {
        return;
      }
      this.value = value;
      this.zone.run(() => this.onChange(value));
    });
    this.editor.onDidBlurEditorWidget(() => this.zone.run(() => this.onTouched()));

    this.init.emit(this.editor);
  }

  ngOnDestroy(): void {
    this.editor?.dispose();
    this.editor = undefined;
  }

  writeValue(value: string | null | undefined): void {
    this.value = value ?? '';
    if (this.editor && this.editor.getValue() !== this.value) {
      this.editor.setValue(this.value);
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.applyOptions();
  }

  private applyOptions(): void {
    if (!this.editor) {
      return;
    }
    this.editor.updateOptions({
      ...(this._options as monaco.editor.IEditorOptions),
      readOnly: this.disabled || !!this._options.readOnly,
    });
    applyLanguageAndTheme(this.editor.getModel(), this._options);
  }
}

@Component({
  selector: 'f-monaco-diff-editor',
  templateUrl: './monaco-editor.component.html',
  styles: [HOST_STYLES],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonacoDiffEditorComponent implements AfterViewInit, OnDestroy {
  @Input() set options(options: MonacoEditorOptions | null | undefined) {
    this._options = options ?? {};
    if (this.editor) {
      this.editor.updateOptions(this._options as monaco.editor.IDiffEditorOptions);
      this.syncModels();
    }
  }

  @Input() set originalModel(model: MonacoDiffModel) {
    this._originalModel = model;
    this.syncModels();
  }

  @Input() set modifiedModel(model: MonacoDiffModel) {
    this._modifiedModel = model;
    this.syncModels();
  }

  @Output() readonly init: EventEmitter<monaco.editor.IStandaloneDiffEditor> = new EventEmitter();

  @ViewChild('container', {static: true}) private container: ElementRef<HTMLDivElement>;

  public editor?: monaco.editor.IStandaloneDiffEditor;

  private readonly zone = inject(NgZone);
  private _options: MonacoEditorOptions = {};
  private _originalModel?: MonacoDiffModel;
  private _modifiedModel?: MonacoDiffModel;
  private readonly ownedModels: Set<monaco.editor.ITextModel> = new Set();

  ngAfterViewInit(): void {
    this.editor = this.zone.runOutsideAngular(() =>
      monaco.editor.createDiffEditor(this.container.nativeElement, {
        automaticLayout: true,
        ...(this._options as monaco.editor.IStandaloneDiffEditorConstructionOptions),
      }),
    );
    this.syncModels();
    this.init.emit(this.editor);
  }

  ngOnDestroy(): void {
    this.editor?.dispose();
    this.editor = undefined;
    this.ownedModels.forEach((model) => model.dispose());
    this.ownedModels.clear();
  }

  private syncModels(): void {
    if (!this.editor || !this._originalModel || !this._modifiedModel) {
      return;
    }
    const current = this.editor.getModel();
    const original = this.resolveModel(current?.original, this._originalModel);
    const modified = this.resolveModel(current?.modified, this._modifiedModel);

    if (current?.original !== original || current?.modified !== modified) {
      this.editor.setModel({original, modified});
      [current?.original, current?.modified]
        .filter((model) => model && model !== original && model !== modified)
        .forEach((model) => this.releaseModel(model));
    }
    if (this._options.theme) {
      monaco.editor.setTheme(this._options.theme);
    }
  }

  private resolveModel(
    previous: monaco.editor.ITextModel | undefined,
    spec: MonacoDiffModel,
  ): monaco.editor.ITextModel {
    const language = spec.language || this._options.language || 'plaintext';
    let model = spec.uri ? monaco.editor.getModel(spec.uri) : previous;
    if (!model || model.isDisposed()) {
      model = monaco.editor.createModel(spec.code ?? '', language, spec.uri);
      this.ownedModels.add(model);
      return model;
    }
    if (model.getValue() !== (spec.code ?? '')) {
      model.setValue(spec.code ?? '');
    }
    applyLanguageAndTheme(model, {language});
    return model;
  }

  private releaseModel(model: monaco.editor.ITextModel): void {
    if (this.ownedModels.delete(model)) {
      model.dispose();
    }
  }
}
