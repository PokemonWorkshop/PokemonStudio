import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import type { IpcMainEvent } from 'electron/main';
import type { IpcRenderer } from 'electron/renderer';
import { defineBackendTask, sendFailure, sendProgress, sendSuccess } from '../../src/utils/BackendTask';
import type { BackendTaskFunctionInput, ChannelNames } from '../../src/utils/BackendTask';

class FakeIpcRenderer extends EventEmitter {
  sent?: { service: string; input: BackendTaskFunctionInput<{ path: string }> };

  send(service: string, input: BackendTaskFunctionInput<{ path: string }>) {
    this.sent = { service, input };
  }
}

const setup = () => {
  const ipc = new FakeIpcRenderer();
  const success: unknown[] = [];
  const failure: unknown[] = [];
  const progress: unknown[] = [];
  const task = defineBackendTask(ipc as unknown as IpcRenderer, 'unit-task');
  const cleanup = task(
    { path: 'project' },
    (payload) => success.push(payload),
    (payload) => failure.push(payload),
    (payload) => progress.push(payload),
  );
  assert.ok(ipc.sent);
  assert.equal(ipc.sent.service, 'unit-task');
  assert.deepEqual(ipc.sent.input.payload, { path: 'project' });
  return { ipc, success, failure, progress, cleanup, channels: ipc.sent.input.channels };
};

const assertCleaned = (ipc: FakeIpcRenderer, channels: ChannelNames) => {
  Object.values(channels).forEach((channel) => assert.equal(ipc.listenerCount(channel), 0));
};

test('BackendTask forwards progress and success, then removes all task listeners', () => {
  const { ipc, success, failure, progress, channels } = setup();
  const progressPayload = { step: 1, total: 2, stepText: 'Loading' };
  ipc.emit(channels.progressChannelName, {}, progressPayload);
  ipc.emit(channels.successChannelName, {}, { done: true });
  ipc.emit(channels.progressChannelName, {}, progressPayload);

  assert.deepEqual(progress, [progressPayload]);
  assert.deepEqual(success, [{ done: true }]);
  assert.deepEqual(failure, []);
  assertCleaned(ipc, channels);
});

test('BackendTask forwards failure and removes all task listeners', () => {
  const { ipc, success, failure, channels } = setup();
  ipc.emit(channels.failureChannelName, {}, { errorMessage: 'Failed' });
  ipc.emit(channels.successChannelName, {}, { done: true });

  assert.deepEqual(failure, [{ errorMessage: 'Failed' }]);
  assert.deepEqual(success, []);
  assertCleaned(ipc, channels);
});

test('BackendTask cancellation removes listeners and ignores late replies', () => {
  const { ipc, success, failure, progress, cleanup, channels } = setup();
  cleanup();
  ipc.emit(channels.successChannelName, {}, { done: true });
  ipc.emit(channels.failureChannelName, {}, { errorMessage: 'Failed' });
  ipc.emit(channels.progressChannelName, {}, { step: 1, total: 2, stepText: 'Loading' });

  assert.deepEqual(success, []);
  assert.deepEqual(failure, []);
  assert.deepEqual(progress, []);
  assertCleaned(ipc, channels);
});

test('BackendTask main-process helpers send payloads on the expected channels', () => {
  const channels = { successChannelName: 'success', failureChannelName: 'failure', progressChannelName: 'progress' };
  const messages: unknown[][] = [];
  const event = { sender: { send: (...args: unknown[]) => messages.push(args) } } as unknown as IpcMainEvent;
  const progress = { step: 1, total: 2, stepText: 'Loading' };

  sendSuccess(event, channels, { done: true });
  sendFailure(event, channels, new Error('Failed'));
  sendFailure(event, channels, 'Failed as text');
  sendProgress(event, channels, progress);

  assert.deepEqual(messages, [
    ['success', { done: true }],
    ['failure', { errorMessage: 'Failed' }],
    ['failure', { errorMessage: 'Failed as text' }],
    ['progress', progress],
  ]);
});
