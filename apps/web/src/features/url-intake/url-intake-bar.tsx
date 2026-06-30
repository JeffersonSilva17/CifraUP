import { FormEvent, KeyboardEvent } from 'react';
import type { CreateGenerationJobResponse } from '@cifraup/contracts';

import { useUrlIntake } from './use-url-intake';

type UrlIntakeBarProps = {
  onJobCreated?: (job: CreateGenerationJobResponse) => void;
};

export function UrlIntakeBar({ onJobCreated }: UrlIntakeBarProps) {
  const { value, status, errorMessage, infoMessage, handleChange, handleSubmit } =
    useUrlIntake({ onJobCreated });
  const errorId = 'url-intake-error';
  const infoId = 'url-intake-info';
  const isInvalid = status === 'invalid';
  const describedBy = [
    isInvalid ? errorId : null,
    infoMessage ? infoId : null,
  ]
    .filter(Boolean)
    .join(' ');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSubmit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <form className="url-intake-bar" onSubmit={onSubmit} noValidate>
      <label className="url-intake-label" htmlFor="source-url">
        URL do YouTube
      </label>
      <div className="url-intake-controls">
        <input
          id="source-url"
          className="url-intake-input"
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://www.youtube.com/watch?v=..."
          value={value}
          aria-invalid={isInvalid}
          aria-describedby={describedBy || undefined}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <button
          className="url-intake-cta"
          type="submit"
          disabled={status === 'submitting'}
        >
          {status === 'submitting' ? 'Validando...' : 'Gerar cifra'}
        </button>
      </div>
      {errorMessage ? (
        <p id={errorId} className="url-intake-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
      {infoMessage ? (
        <p id={infoId} className="url-intake-info" aria-live="polite">
          {infoMessage}
        </p>
      ) : null}
    </form>
  );
}
