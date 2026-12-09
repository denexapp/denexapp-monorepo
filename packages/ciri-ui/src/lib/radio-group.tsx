'use client';

import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import {
  Radio as BaseRadio,
  type RadioRootProps as BaseRadioRootProps,
} from '@base-ui/react/radio';
import {
  RadioGroup as BaseRadioGroup,
  type RadioGroupProps as BaseRadioGroupProps,
} from '@base-ui/react/radio-group';
import { assignComponentVars } from '../theme';
import {
  radioControl,
  radioGroupBase,
  radioGroupOrientations,
  radioGroupVars,
  radioIndicator,
  radioItemVariants,
  type RadioGroupOrientation,
  type RadioGroupTokenOverrides,
  type RadioItemVariant,
} from './radio-group.css';

export {
  radioGroupVars,
  type RadioGroupOrientation,
  type RadioGroupTokenOverrides,
  type RadioItemVariant,
};

export interface RadioGroupProps extends Omit<BaseRadioGroupProps<string>, 'className' | 'style'> {
  orientation?: RadioGroupOrientation;
  tokenOverrides?: RadioGroupTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { orientation = 'horizontal', tokenOverrides, className, style, ...props },
  ref,
) {
  const composedClassName = [radioGroupBase, radioGroupOrientations[orientation], className]
    .filter(Boolean)
    .join(' ');
  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(radioGroupVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return <BaseRadioGroup ref={ref} className={composedClassName} style={inlineStyle} {...props} />;
});

export interface RadioItemProps extends Omit<BaseRadioRootProps<string>, 'className' | 'style'> {
  children?: ReactNode;
  variant?: RadioItemVariant;
  className?: string;
  style?: CSSProperties;
}

export const RadioItem = forwardRef<HTMLElement, RadioItemProps>(function RadioItem(
  { children, variant = 'default', className, style, ...props },
  ref,
) {
  const labelClassName = [radioItemVariants[variant], className].filter(Boolean).join(' ');

  return (
    <label className={labelClassName} style={style}>
      <BaseRadio.Root ref={ref} className={radioControl} {...props}>
        <BaseRadio.Indicator className={radioIndicator} />
      </BaseRadio.Root>
      {children ? <span>{children}</span> : null}
    </label>
  );
});
