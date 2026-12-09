'use client';

import { forwardRef, type CSSProperties } from 'react';
import { Input as BaseInput, type InputProps as BaseInputProps } from '@base-ui/react/input';
import { assignComponentVars } from '../theme';
import {
  inputBase,
  inputFullWidth,
  inputInvalid,
  inputSizes,
  inputVars,
  type InputSize,
  type InputTokenOverrides,
} from './input.css';

export { inputVars, type InputSize, type InputTokenOverrides };

export interface InputProps extends Omit<BaseInputProps, 'className' | 'style' | 'size'> {
  size?: InputSize;
  invalid?: boolean;
  fullWidth?: boolean;
  tokenOverrides?: InputTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', invalid = false, fullWidth = false, tokenOverrides, className, style, ...props },
  ref,
) {
  const composedClassName = [
    inputBase,
    inputSizes[size],
    fullWidth ? inputFullWidth : undefined,
    invalid ? inputInvalid : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(inputVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return (
    <BaseInput
      ref={ref}
      aria-invalid={invalid || undefined}
      className={composedClassName}
      style={inlineStyle}
      {...props}
    />
  );
});

export default Input;
