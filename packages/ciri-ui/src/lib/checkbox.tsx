'use client';

import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import {
  Checkbox as BaseCheckbox,
  type CheckboxRootProps as BaseCheckboxRootProps,
} from '@base-ui/react/checkbox';
import { assignComponentVars } from '../theme';
import {
  checkboxIndicator,
  checkboxLabel,
  checkboxRoot,
  checkboxVars,
  type CheckboxTokenOverrides,
} from './checkbox.css';

export { checkboxVars, type CheckboxTokenOverrides };

export interface CheckboxProps extends Omit<BaseCheckboxRootProps, 'className' | 'style'> {
  children?: ReactNode;
  tokenOverrides?: CheckboxTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(function Checkbox(
  { children, tokenOverrides, className, style, ...props },
  ref,
) {
  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(checkboxVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  const box = (
    <BaseCheckbox.Root
      ref={ref}
      className={checkboxRoot}
      style={!children ? inlineStyle : undefined}
      {...props}
    >
      <BaseCheckbox.Indicator className={checkboxIndicator}>✓</BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );

  if (!children) {
    return box;
  }

  const labelClassName = [checkboxLabel, className].filter(Boolean).join(' ');

  return (
    <label className={labelClassName} style={inlineStyle}>
      {box}
      <span>{children}</span>
    </label>
  );
});

export default Checkbox;
