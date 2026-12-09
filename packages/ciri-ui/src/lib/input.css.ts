import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const inputVars = {
  bg: createVar(),
  text: createVar(),
  borderColor: createVar(),
  borderColorFocus: createVar(),
  radius: createVar(),
  paddingX: createVar(),
  paddingY: createVar(),
  fontSize: createVar(),
} as const;

export interface InputTokenOverrides {
  bg?: CssColor;
  text?: CssColor;
  borderColor?: CssColor;
  borderColorFocus?: CssColor;
  radius?: CssPx;
  paddingX?: CssPx;
  paddingY?: CssPx;
  fontSize?: CssRem;
}

export const inputBase = style({
  display: 'block',
  minWidth: vars.space['0'],
  paddingLeft: fallbackVar(inputVars.paddingX, vars.space['3']),
  paddingRight: fallbackVar(inputVars.paddingX, vars.space['3']),
  paddingTop: fallbackVar(inputVars.paddingY, vars.space['2']),
  paddingBottom: fallbackVar(inputVars.paddingY, vars.space['2']),
  borderRadius: fallbackVar(inputVars.radius, vars.radius.md),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(inputVars.borderColor, vars.color.border.default),
  backgroundColor: fallbackVar(inputVars.bg, vars.color.surface.sunken),
  color: fallbackVar(inputVars.text, vars.color.text.primary),
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(inputVars.fontSize, vars.font.size.sm),
  lineHeight: vars.font.lineHeight.normal,
  outline: 'none',
  transitionProperty: 'border-color, box-shadow, background-color',
  transitionDuration: vars.motion.duration.fast,
  transitionTimingFunction: vars.motion.easing.standard,
  selectors: {
    '&::placeholder': {
      color: vars.color.text.muted,
    },
    [stateSelectors.hover]: {
      borderColor: vars.color.border.strong,
    },
    '&:focus-visible, &[data-focused]': {
      borderColor: fallbackVar(inputVars.borderColorFocus, vars.color.border.focus),
      outline: `${vars.borderWidth.thick} solid ${vars.color.border.focus}`,
      outlineOffset: vars.space['0.5'],
    },
    '&[data-invalid], &[aria-invalid="true"]': {
      borderColor: vars.color.border.danger,
    },
    [stateSelectors.disabled]: {
      opacity: 0.55,
      cursor: 'not-allowed',
    },
  },
});

export const inputFullWidth = style({
  width: '100%',
});

export const inputInvalid = style({
  vars: {
    [inputVars.borderColor]: vars.color.border.danger,
    [inputVars.borderColorFocus]: vars.color.border.danger,
  },
});

export const inputSizes = styleVariants({
  sm: {
    vars: {
      [inputVars.paddingX]: vars.space['2.5'],
      [inputVars.paddingY]: vars.space['1.5'],
      [inputVars.fontSize]: vars.font.size.xs,
    },
  },
  md: {
    vars: {
      [inputVars.paddingX]: vars.space['3'],
      [inputVars.paddingY]: vars.space['2'],
      [inputVars.fontSize]: vars.font.size.sm,
    },
  },
});

export type InputSize = keyof typeof inputSizes;
