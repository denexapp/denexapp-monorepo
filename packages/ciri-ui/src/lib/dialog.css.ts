import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx } from '../theme';

export const dialogVars = {
  bg: createVar(),
  borderColor: createVar(),
  backdrop: createVar(),
  radius: createVar(),
  padding: createVar(),
  maxWidth: createVar(),
  shadow: createVar(),
} as const;

export interface DialogTokenOverrides {
  bg?: CssColor;
  borderColor?: CssColor;
  backdrop?: CssColor;
  radius?: CssPx;
  padding?: CssPx;
  maxWidth?: CssPx;
  shadow?: string;
}

export const dialogBackdrop = style({
  position: 'fixed',
  inset: vars.space['0'],
  zIndex: vars.zIndex.overlay,
  backgroundColor: fallbackVar(dialogVars.backdrop, vars.color.surface.backdrop),
  transitionProperty: 'opacity',
  transitionDuration: vars.motion.duration.normal,
  transitionTimingFunction: vars.motion.easing.standard,
  selectors: {
    '&[data-starting-style], &[data-ending-style]': {
      opacity: 0,
    },
  },
});

export const dialogViewport = style({
  position: 'fixed',
  inset: vars.space['0'],
  zIndex: vars.zIndex.modal,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: vars.space['4'],
  overflowY: 'auto',
});

export const dialogPopup = style({
  position: 'relative',
  width: '100%',
  maxWidth: fallbackVar(dialogVars.maxWidth, `calc(${vars.space['16']} * 9)`),
  maxHeight: '90vh',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
  padding: fallbackVar(dialogVars.padding, vars.space['6']),
  borderRadius: fallbackVar(dialogVars.radius, vars.radius.xl),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(dialogVars.borderColor, vars.color.border.subtle),
  backgroundColor: fallbackVar(dialogVars.bg, vars.color.surface.surface2),
  boxShadow: fallbackVar(dialogVars.shadow, vars.color.shadow.overlay),
  color: vars.color.text.primary,
  fontFamily: vars.font.family.sans,
  outline: 'none',
  transitionProperty: 'opacity, transform',
  transitionDuration: vars.motion.duration.normal,
  transitionTimingFunction: vars.motion.easing.enter,
  selectors: {
    '&[data-starting-style], &[data-ending-style]': {
      opacity: 0,
      transform: 'scale(0.98)',
    },
  },
});

export const dialogSizes = styleVariants({
  sm: {
    vars: {
      [dialogVars.maxWidth]: `calc(${vars.space['16']} * 6.5)`,
    },
  },
  md: {
    vars: {
      [dialogVars.maxWidth]: `calc(${vars.space['16']} * 9)`,
    },
  },
  lg: {
    vars: {
      [dialogVars.maxWidth]: `calc(${vars.space['16']} * 11.5)`,
    },
  },
});

export const dialogHeader = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: vars.space['4'],
});

export const dialogHeaderText = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['1'],
  minWidth: vars.space['0'],
});

export const dialogTitle = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.lg,
  fontWeight: vars.font.weight.semibold,
  lineHeight: vars.font.lineHeight.tight,
  color: vars.color.text.primary,
});

export const dialogDescription = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.sm,
  lineHeight: vars.font.lineHeight.normal,
  color: vars.color.text.secondary,
});

export const dialogCloseButton = style({
  position: 'absolute',
  top: vars.space['3'],
  right: vars.space['3'],
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: vars.space['8'],
  height: vars.space['8'],
  borderRadius: vars.radius.md,
  borderWidth: vars.borderWidth.none,
  backgroundColor: 'transparent',
  color: vars.color.text.secondary,
  fontFamily: vars.font.family.sans,
  fontSize: vars.font.size.md,
  lineHeight: vars.font.lineHeight.tight,
  cursor: 'pointer',
  selectors: {
    [stateSelectors.hover]: {
      backgroundColor: vars.color.fill.ghostHover,
      color: vars.color.text.primary,
    },
    [stateSelectors.active]: {
      backgroundColor: vars.color.fill.ghostActive,
    },
    [stateSelectors.focusVisible]: {
      outline: `${vars.borderWidth.thick} solid ${vars.color.border.focus}`,
      outlineOffset: vars.space['0.5'],
    },
  },
});

export const dialogFooter = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: vars.space['3'],
  paddingTop: vars.space['2'],
});

export type DialogSize = keyof typeof dialogSizes;
