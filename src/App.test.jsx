import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('отображает заголовок и сохраняет адрес сервера в localStorage', () => {
    render(<App />);
    expect(screen.getByText('Дневник привычек')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('localhost:8000');
    fireEvent.change(input, { target: { value: 'localhost:9000' } });
    fireEvent.click(screen.getByText('Сохранить'));

    expect(localStorage.getItem('habit_diary_server_url')).toBe('http://localhost:9000');
  });
});
