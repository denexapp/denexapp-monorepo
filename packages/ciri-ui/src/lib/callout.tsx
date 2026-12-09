import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { assignComponentVars } from '../theme';
import {
  calloutBase,
  calloutBody,
  calloutTitle,
  calloutVariants,
  calloutVars,
  type CalloutTokenOverrides,
  type CalloutVariant,
} from './callout.css';

export { calloutVars, type CalloutTokenOverrides, type CalloutVariant };

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  children?: ReactNode;
  variant?: CalloutVariant;
  tokenOverrides?: CalloutTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout(
  { title, children, variant = 'info', role, tokenOverrides, className, style, ...props },
  ref,
) {
  const composedClassName = [calloutBase, calloutVariants[variant], className]
    .filter(Boolean)
    .join(' ');

  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(calloutVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  const resolvedRole = role ?? (variant === 'danger' ? 'alert' : 'status');

  return (
    <div ref={ref} role={resolvedRole} className={composedClassName} style={inlineStyle} {...props}>
      {title ? <div className={calloutTitle}>{title}</div> : null}
      {children ? <div className={calloutBody}>{children}</div> : null}
    </div>
  );
});

export default Callout;
