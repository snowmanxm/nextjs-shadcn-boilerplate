// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { InputOTP, InputOTPGroup, InputOTPSlot } from './input-otp';

describe('InputOTP', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('supports defaultValue without triggering React controlled/uncontrolled warnings', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <InputOTP
        maxLength={6}
        defaultValue="123"
        pushPasswordManagerStrategy="none"
        onChange={onChange}
      >
        <InputOTPGroup>
          {Array.from({ length: 6 }).map((_, index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>,
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('123');
    expect(errorSpy).not.toHaveBeenCalled();

    await user.type(input, '4');
    expect(input.value).toBe('1234');
    expect(onChange).toHaveBeenCalledWith('1234');
  });
});
