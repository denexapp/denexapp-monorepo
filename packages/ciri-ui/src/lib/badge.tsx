import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { assignComponentVars } from '../theme';
import {
  badgeBase,
  badgeSizes,
  badgeVariants,
  badgeVars,
  type BadgeSize,
  type BadgeTokenOverrides,
  type BadgeVariant,
} from './badge.css';

export { badgeVars, type BadgeSize, type BadgeTokenOverrides, type BadgeVariant };

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  tokenOverrides?: BadgeTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { children, variant = 'neutral', size = 'sm', tokenOverrides, className, style, ...props },
  ref,
) {
  const composedClassName = [badgeBase, badgeVariants[variant], badgeSizes[size], className]
    .filter(Boolean)
    .join(' ');

  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(badgeVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return (
    <span ref={ref} className={composedClassName} style={inlineStyle} {...props}>
      {children}
    </span>
  );
});

export default Badge;
