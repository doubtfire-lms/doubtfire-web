import {afterEach, describe, expect, it, vi} from 'vitest';
import {firstValueFrom, of} from 'rxjs';
import {Task} from './task';

describe('Task submission refresh', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('refetches when the API still reports processing after completion', async () => {
    vi.useFakeTimers();
    const task = Object.create(Task.prototype) as Task;
    const getDetails = vi.spyOn(task, 'getSubmissionDetails');
    getDetails.mockImplementationOnce(() => {
      task.processingPdf = true;
      return of(task);
    });
    getDetails.mockImplementationOnce(() => {
      task.processingPdf = false;
      task.hasPdf = true;
      return of(task);
    });

    const result = firstValueFrom(task.getSubmissionDetailsAfterProcessing());
    await vi.advanceTimersByTimeAsync(5000);

    expect(await result).toBe(task);
    expect(task.hasPdf).toBe(true);
    expect(getDetails).toHaveBeenCalledTimes(2);
  });

  it('stops retrying if the API keeps reporting processing', async () => {
    vi.useFakeTimers();
    const task = Object.create(Task.prototype) as Task;
    const getDetails = vi.spyOn(task, 'getSubmissionDetails').mockImplementation(() => {
      task.processingPdf = true;
      return of(task);
    });

    const result = firstValueFrom(task.getSubmissionDetailsAfterProcessing());
    await vi.advanceTimersByTimeAsync(60000);

    expect(await result).toBe(task);
    expect(getDetails).toHaveBeenCalledTimes(13);
  });
});
