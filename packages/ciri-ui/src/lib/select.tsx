'use client';

import { forwardRef, type CSSProperties } from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { assignComponentVars } from '../theme';
import {
  selectFullWidth,
  selectIcon,
  selectInvalid,
  selectItem,
  selectItemIndicator,
  selectList,
  selectPopup,
  selectPositioner,
  selectSizes,
  selectTrigger,
  selectValue,
  selectVars,
  type SelectSize,
  type SelectTokenOverrides,
} from './select.css';

export { selectVars, type SelectSize, type SelectTokenOverrides };

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  items: ReadonlyArray<SelectOption>;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
  size?: SelectSize;
  tokenOverrides?: SelectTokenOverrides;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    placeholder = 'Select an option…',
    name,
    id,
    disabled = false,
    required = false,
    invalid = false,
    fullWidth = false,
    size = 'md',
    tokenOverrides,
    className,
    style,
    'aria-label': ariaLabel,
  },
  ref,
) {
  const triggerClassName = [
    selectTrigger,
    selectSizes[size],
    fullWidth ? selectFullWidth : undefined,
    invalid ? selectInvalid : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(selectVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return (
    <BaseSelect.Root
      items={items}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(nextValue) => onValueChange?.(nextValue ?? null)}
      name={name}
      disabled={disabled}
      required={required}
    >
      <BaseSelect.Trigger
        ref={ref}
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={triggerClassName}
        style={inlineStyle}
      >
        <BaseSelect.Value className={selectValue} placeholder={placeholder} />
        <BaseSelect.Icon className={selectIcon}>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          className={selectPositioner}
          sideOffset={4}
          alignItemWithTrigger={false}
        >
          <BaseSelect.Popup className={selectPopup}>
            <BaseSelect.List className={selectList}>
              {items.map((item) => (
                <BaseSelect.Item
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className={selectItem}
                >
                  <BaseSelect.ItemText>{item.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className={selectItemIndicator}>
                    ✓
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
});

export default Select;
