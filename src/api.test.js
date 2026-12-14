import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  normalizeServerUrl,
  getSavedServerUrl,
  saveServerUrl,
  fetchHabits,
  createHabit,
  completeHabit,
  deleteHabit,
} from './api';

describe('normalizeServerUrl', () => {
  it('добавляет http:// если протокол не указан', () => {
    expect(normalizeServerUrl('localhost:8000')).toBe('http://localhost:8000');
  });

  it('убирает лишние слэши в конце', () => {
    expect(normalizeServerUrl('http://localhost:8000///')).toBe('http://localhost:8000');
  });

  it('возвращает пустую строку для пустого ввода', () => {
    expect(normalizeServerUrl('   ')).toBe('');
  });
});

describe('localStorage для адреса сервера', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('сохраняет и возвращает нормализованный адрес', () => {
    const saved = saveServerUrl('localhost:8000/');
    expect(saved).toBe('http://localhost:8000');
    expect(getSavedServerUrl()).toBe('http://localhost:8000');
  });

  it('удаляет адрес при пустой строке', () => {
    saveServerUrl('localhost:8000');
    saveServerUrl('');
    expect(getSavedServerUrl()).toBe('');
  });
});

describe('запросы к API', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetchHabits возвращает список привычек', async () => {
    const fakeHabits = [{ id: '1', name: 'Пить воду', completions: [] }];
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => fakeHabits,
    });

    const data = await fetchHabits('http://localhost:8000');
    expect(data).toEqual(fakeHabits);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/habits',
      expect.objectContaining({ headers: { 'Content-Type': 'application/json' } })
    );
  });

  it('createHabit отправляет POST-запрос с телом', async () => {
    const created = { id: '2', name: 'Бег', description: '3 км', completions: [] };
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => created,
    });

    const data = await createHabit('http://localhost:8000', 'Бег', '3 км');
    expect(data).toEqual(created);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/habits',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'Бег', description: '3 км' }),
      })
    );
  });

  it('completeHabit вызывает POST /complete', async () => {
    const updated = { id: '2', name: 'Бег', completions: ['2026-12-14'] };
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => updated,
    });

    const data = await completeHabit('http://localhost:8000', '2');
    expect(data).toEqual(updated);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/habits/2/complete',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('deleteHabit обрабатывает ответ 204 без тела', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });

    const data = await deleteHabit('http://localhost:8000', '2');
    expect(data).toBeNull();
  });

  it('выбрасывает ошибку с сообщением detail от сервера', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ detail: 'Habit not found' }),
    });

    await expect(fetchHabits('http://localhost:8000')).rejects.toThrow('Habit not found');
  });
});
