import { createVar, fallbackVar, style } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const checkboxVars = {
  boxBg: createVar(),
  boxBorder: createVar(),
  boxCheckedBg: createVar(),
  boxCheckedBorder: createVar(),
  checkColor: createVar(),
  radius: createVar(),
  labelColor: createVar(),
  fontSize: createVar(),
} as const;

export interface CheckboxTokenOverrides {
  boxBg?: CssColor;
  boxBorder?: CssColor;
  boxCheckedBg?: CssColor;
  boxCheckedBorder?: CssColor;
  checkColor?: CssColor;
  radius?: CssPx;
  labelColor?: CssColor;
  fontSize?: CssRem;
}

export const checkboxLabel = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space['2'],
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(checkboxVars.fontSize, vars.font.size.sm),
  lineHeight: vars.font.lineHeight.normal,
  color: fallbackVar(checkboxVars.labelColor, vars.color.text.primary),
  cursor: 'pointer',
  userSelect: 'none',
});

export const checkboxRoot = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: vars.space['5'],
  height: vars.space['5'],
  borderRadius: fallbackVar(checkboxVars.radius, vars.radius.sm),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(checkboxVars.boxBorder, vars.color.border.default),
  backgroundColor: fallbackVar(checkboxVars.boxBg, vars.color.surface.sunken),
  color: fallbackVar(checkboxVars.checkColor, vars.color.text.onPrimary),
  outline: 'none',
  transitionProperty: 'background-color, border-color, box-shadow',
  transitionDuration: vars.motion.duration.fast,
  transitionTimingFunction: vars.motion.easing.standard,
  selectors: {
    [stateSelectors.hover]: {
      borderColor: vars.color.border.strong,
    },
    '&[data-checked], &[data-indeterminate]': {
      backgroundColor: fallbackVar(checkboxVars.boxCheckedBg, vars.color.fill.primary),
      borderColor: fallbackVar(checkboxVars.boxCheckedBorder, vars.color.fill.primary),
    },
    [stateSelectors.focusVisible]: {
      outline: `${vars.borderWidth.thick} solid ${vars.color.border.focus}`,
      outlineOffset: vars.space['0.5'],
    },
    [stateSelectors.disabled]: {
      opacity: 0.55,
      cursor: 'not-allowed',
    },
  },
});

export const checkboxIndicator = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  fontSize: vars.font.size.xs,
  fontWeight: vars.font.weight.bold,
  lineHeight: vars.font.lineHeight.tight,
});
