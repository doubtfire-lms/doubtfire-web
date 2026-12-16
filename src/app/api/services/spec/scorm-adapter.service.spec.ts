import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import API_URL from 'src/app/config/constants/apiUrl';
import {ScormAdapterService} from '../scorm-adapter.service';
import {UserService} from '../user.service';

describe('ScormAdapterService', () => {
  let adapter: ScormAdapterService;
  let requests: string[];
  let responseStatus: number;

  beforeEach(() => {
    requests = [];
    responseStatus = 200;
    class AttemptRequest {
      get status() {
        return responseStatus;
      }
      responseText = JSON.stringify({id: 42, completion_status: false, cmi_datamodel: '{}'});
      setRequestHeader = vi.fn();
      send = vi.fn();
      open(method: string, url: string) {
        requests.push(`${method} ${url}`);
      }
    }
    vi.stubGlobal('XMLHttpRequest', AttemptRequest);
    adapter = new ScormAdapterService({currentUser: {id: 1}} as UserService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses the current teaching project when resuming, saving and terminating an attempt', () => {
    adapter.mode = 'normal';
    adapter.projectId = 7;
    adapter.taskDefId = 12;
    expect(adapter.Initialize()).toBe('true');
    expect(adapter.Commit()).toBe('true');
    expect(adapter.Terminate()).toBe('true');

    const update = `PATCH ${API_URL}/test_attempts/42?project_id=7`;
    expect(requests).toEqual([
      `GET ${API_URL}/projects/7/task_def_id/12/test_attempts/latest`,
      update,
      update,
      update,
    ]);
  });

  it('does not report completion if the unit closes during the attempt', () => {
    adapter.mode = 'normal';
    adapter.projectId = 7;
    adapter.taskDefId = 12;
    expect(adapter.Initialize()).toBe('true');
    responseStatus = 403;
    expect(adapter.Terminate()).toBe('false');
    expect(adapter.GetLastError()).toBe('111');
  });

  it('never sends a write when a review is saved or closed', () => {
    adapter.mode = 'review';
    adapter.testAttemptId = 42;
    expect(adapter.Initialize()).toBe('true');
    expect(adapter.Commit()).toBe('true');
    expect(adapter.Terminate()).toBe('true');
    expect(requests).toEqual([`GET ${API_URL}/test_attempts/42/review`]);
    expect(adapter.state).toBe('Terminated');
  });
});
