import * as monaco from 'monaco-editor';

// Angular only bundles workers written as `new Worker(new URL('./relative', import.meta.url))`.
self.MonacoEnvironment = {
  getWorker(_workerId: string, label: string): Worker {
    switch (label) {
      case 'json':
        return new Worker(new URL('./workers/json.worker', import.meta.url), {type: 'module'});
      case 'css':
      case 'scss':
      case 'less':
        return new Worker(new URL('./workers/css.worker', import.meta.url), {type: 'module'});
      case 'html':
      case 'handlebars':
      case 'razor':
        return new Worker(new URL('./workers/html.worker', import.meta.url), {type: 'module'});
      case 'typescript':
      case 'javascript':
        return new Worker(new URL('./workers/ts.worker', import.meta.url), {type: 'module'});
      default:
        return new Worker(new URL('./workers/editor.worker', import.meta.url), {type: 'module'});
    }
  },
};

export {monaco};
