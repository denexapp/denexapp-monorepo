'use client';

import { forwardRef, type CSSProperties } from 'react';
import {
  Field as BaseField,
  type FieldDescriptionProps as BaseFieldDescriptionProps,
  type FieldErrorProps as BaseFieldErrorProps,
  type FieldLabelProps as BaseFieldLabelProps,
  type FieldRootProps as BaseFieldRootProps,
} from '@base-ui/react/field';
import { assignComponentVars } from '../theme';
import {
  fieldDescription,
  fieldError,
  fieldLabel,
  fieldRoot,
  fieldVars,
  type FieldTokenOverrides,
} from './field.css';

export { fieldVars, type FieldTokenOverrides };

export interface FieldProps extends Omit<BaseFieldRootProps, 'className' | 'style'> {
  tokenOverrides?: FieldTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  { tokenOverrides, className, style, ...props },
  ref,
) {
  const composedClassName = [fieldRoot, className].filter(Boolean).join(' ');
  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(fieldVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return <BaseField.Root ref={ref} className={composedClassName} style={inlineStyle} {...props} />;
});

export interface FieldLabelProps extends Omit<BaseFieldLabelProps, 'className' | 'style'> {
  className?: string;
  style?: CSSProperties;
}

export const FieldLabel = forwardRef<HTMLLabelElement, FieldLabelProps>(function FieldLabel(
  { className, ...props },
  ref,
) {
  const composedClassName = [fieldLabel, className].filter(Boolean).join(' ');
  return <BaseField.Label ref={ref} className={composedClassName} {...props} />;
});

export interface FieldDescriptionProps extends Omit<
  BaseFieldDescriptionProps,
  'className' | 'style'
> {
  className?: string;
  style?: CSSProperties;
}

export const FieldDescription = forwardRef<HTMLParagraphElement, FieldDescriptionProps>(
  function FieldDescription({ className, ...props }, ref) {
    const composedClassName = [fieldDescription, className].filter(Boolean).join(' ');
    return <BaseField.Description ref={ref} className={composedClassName} {...props} />;
  },
);

export interface FieldErrorProps extends Omit<BaseFieldErrorProps, 'className' | 'style'> {
  className?: string;
  style?: CSSProperties;
}

export const FieldError = forwardRef<HTMLDivElement, FieldErrorProps>(function FieldError(
  { className, ...props },
  ref,
) {
  const composedClassName = [fieldError, className].filter(Boolean).join(' ');
  return <BaseField.Error ref={ref} className={composedClassName} {...props} />;
});
