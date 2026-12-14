import { useEffect, useState } from 'react';
import {
  getSavedServerUrl,
  saveServerUrl,
  fetchHabits,
  createHabit,
  completeHabit,
  deleteHabit,
} from './api';
import './App.css';

export default function App() {
  const [serverUrl, setServerUrl] = useState(getSavedServerUrl());
  const [urlInput, setUrlInput] = useState(getSavedServerUrl());
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadHabits = async (url) => {
    if (!url) return;
    await Promise.resolve();
    setLoading(true);
    setError('');
    try {
      const data = await fetchHabits(url);
      setHabits(data);
    } catch (err) {
      setError(`Не удалось загрузить привычки: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serverUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadHabits(serverUrl);
    }
  }, [serverUrl]);

  const handleSaveServer = (e) => {
    e.preventDefault();
    const normalized = saveServerUrl(urlInput);
    setUrlInput(normalized);
    setServerUrl(normalized);
    if (!normalized) {
      setHabits([]);
      setError('');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!serverUrl || !name.trim()) return;
    setError('');
    try {
      const created = await createHabit(serverUrl, name.trim(), description.trim());
      setHabits((prev) => [...prev, created]);
      setName('');
      setDescription('');
    } catch (err) {
      setError(`Ошибка создания: ${err.message}`);
    }
  };

  const handleComplete = async (id) => {
    setError('');
    try {
      const updated = await completeHabit(serverUrl, id);
      setHabits((prev) => prev.map((h) => (h.id === id ? updated : h)));
    } catch (err) {
      setError(`Ошибка отметки: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteHabit(serverUrl, id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
    } catch (err) {
      setError(`Ошибка удаления: ${err.message}`);
    }
  };

  return (
    <div className="container">
      <h1>Дневник привычек</h1>

      <form className="card" onSubmit={handleSaveServer}>
        <h2>Адрес сервера</h2>
        <div className="row">
          <input
            type="text"
            placeholder="localhost:8000"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
          />
          <button type="submit">Сохранить</button>
        </div>
        <small>
          Текущий сервер: {serverUrl ? <b>{serverUrl}</b> : 'не указан'}
        </small>
      </form>

      {error && <div className="error">{error}</div>}

      {serverUrl && (
        <>
          <form className="card" onSubmit={handleCreate}>
            <h2>Новая привычка</h2>
            <div className="row">
              <input
                type="text"
                placeholder="Название (например, Пить воду)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Описание (необязательно)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <button type="submit">Добавить</button>
            </div>
          </form>

          <div className="card">
            <div className="header-row">
              <h2>Мои привычки ({habits.length})</h2>
              <button type="button" onClick={() => loadHabits(serverUrl)}>
                Обновить
              </button>
            </div>

            {loading && <p>Загрузка...</p>}
            {!loading && habits.length === 0 && <p>Привычек пока нет.</p>}

            <ul className="habit-list">
              {habits.map((habit) => (
                <li key={habit.id} className="habit-item">
                  <div>
                    <strong>{habit.name}</strong>
                    {habit.description && <p>{habit.description}</p>}
                    <small>
                      Выполнено дней: {habit.completions?.length || 0}
                      {habit.completions?.length > 0 &&
                        ` (последний: ${habit.completions.at(-1)})`}
                    </small>
                  </div>
                  <div className="actions">
                    <button
                      type="button"
                      className="complete"
                      onClick={() => handleComplete(habit.id)}
                    >
                      Выполнено сегодня
                    </button>
                    <button
                      type="button"
                      className="delete"
                      onClick={() => handleDelete(habit.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
