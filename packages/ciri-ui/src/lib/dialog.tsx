'use client';

import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import {
  Dialog as BaseDialog,
  type DialogCloseProps as BaseDialogCloseProps,
  type DialogDescriptionProps as BaseDialogDescriptionProps,
  type DialogPopupProps as BaseDialogPopupProps,
  type DialogRootProps as BaseDialogRootProps,
  type DialogTitleProps as BaseDialogTitleProps,
  type DialogTriggerProps as BaseDialogTriggerProps,
} from '@base-ui/react/dialog';
import { assignComponentVars } from '../theme';
import {
  dialogBackdrop,
  dialogCloseButton,
  dialogDescription,
  dialogFooter,
  dialogHeader,
  dialogHeaderText,
  dialogPopup,
  dialogSizes,
  dialogTitle,
  dialogVars,
  dialogViewport,
  type DialogSize,
  type DialogTokenOverrides,
} from './dialog.css';

export { dialogVars, type DialogSize, type DialogTokenOverrides };

export type DialogProps = BaseDialogRootProps;

export function Dialog(props: DialogProps) {
  return <BaseDialog.Root {...props} />;
}

export type DialogTriggerProps = BaseDialogTriggerProps;

export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger(props, ref) {
    return <BaseDialog.Trigger ref={ref} {...props} />;
  },
);

export type DialogCloseProps = BaseDialogCloseProps;

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose(props, ref) {
    return <BaseDialog.Close ref={ref} {...props} />;
  },
);

export interface DialogContentProps extends Omit<BaseDialogPopupProps, 'className' | 'style'> {
  size?: DialogSize;
  showCloseButton?: boolean;
  tokenOverrides?: DialogTokenOverrides;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { size = 'md', showCloseButton = true, tokenOverrides, className, style, children, ...props },
  ref,
) {
  const composedClassName = [dialogPopup, dialogSizes[size], className].filter(Boolean).join(' ');
  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(dialogVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={dialogBackdrop} />
      <BaseDialog.Viewport className={dialogViewport}>
        <BaseDialog.Popup ref={ref} className={composedClassName} style={inlineStyle} {...props}>
          {showCloseButton ? (
            <BaseDialog.Close aria-label="Close dialog" className={dialogCloseButton}>
              ✕
            </BaseDialog.Close>
          ) : null}
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
});

export interface DialogHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(function DialogHeader(
  { className, children, ...props },
  ref,
) {
  const composedClassName = [dialogHeader, className].filter(Boolean).join(' ');
  return (
    <div ref={ref} className={composedClassName} {...props}>
      <div className={dialogHeaderText}>{children}</div>
    </div>
  );
});

export interface DialogTitleProps extends Omit<BaseDialogTitleProps, 'className' | 'style'> {
  className?: string;
  style?: CSSProperties;
}

export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(function DialogTitle(
  { className, ...props },
  ref,
) {
  const composedClassName = [dialogTitle, className].filter(Boolean).join(' ');
  return <BaseDialog.Title ref={ref} className={composedClassName} {...props} />;
});

export interface DialogDescriptionProps extends Omit<
  BaseDialogDescriptionProps,
  'className' | 'style'
> {
  className?: string;
  style?: CSSProperties;
}

export const DialogDescription = forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  function DialogDescription({ className, ...props }, ref) {
    const composedClassName = [dialogDescription, className].filter(Boolean).join(' ');
    return <BaseDialog.Description ref={ref} className={composedClassName} {...props} />;
  },
);

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(function DialogFooter(
  { className, ...props },
  ref,
) {
  const composedClassName = [dialogFooter, className].filter(Boolean).join(' ');
  return <div ref={ref} className={composedClassName} {...props} />;
});
