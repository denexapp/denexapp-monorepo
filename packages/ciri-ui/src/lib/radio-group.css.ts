import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const radioGroupVars = {
  gap: createVar(),
  itemBg: createVar(),
  itemBgSelected: createVar(),
  itemBorder: createVar(),
  itemBorderSelected: createVar(),
  itemText: createVar(),
  itemRadius: createVar(),
  dotColor: createVar(),
  fontSize: createVar(),
} as const;

export interface RadioGroupTokenOverrides {
  gap?: CssPx;
  itemBg?: CssColor;
  itemBgSelected?: CssColor;
  itemBorder?: CssColor;
  itemBorderSelected?: CssColor;
  itemText?: CssColor;
  itemRadius?: CssPx;
  dotColor?: CssColor;
  fontSize?: CssRem;
}

export const radioGroupBase = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: fallbackVar(radioGroupVars.gap, vars.space['2.5']),
});

export const radioGroupOrientations = styleVariants({
  horizontal: {
    flexDirection: 'row',
  },
  vertical: {
    flexDirection: 'column',
  },
});

export const radioItemVariants = styleVariants({
  default: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: vars.space['2'],
    fontFamily: vars.font.family.sans,
    fontSize: fallbackVar(radioGroupVars.fontSize, vars.font.size.sm),
    color: fallbackVar(radioGroupVars.itemText, vars.color.text.primary),
    cursor: 'pointer',
    userSelect: 'none',
  },
  card: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: vars.space['2.5'],
    paddingLeft: vars.space['3'],
    paddingRight: vars.space['3'],
    paddingTop: vars.space['2'],
    paddingBottom: vars.space['2'],
    borderRadius: fallbackVar(radioGroupVars.itemRadius, vars.radius.md),
    borderWidth: vars.borderWidth.thin,
    borderStyle: 'solid',
    borderColor: fallbackVar(radioGroupVars.itemBorder, vars.color.border.default),
    backgroundColor: fallbackVar(radioGroupVars.itemBg, vars.color.surface.surface1),
    fontFamily: vars.font.family.sans,
    fontSize: fallbackVar(radioGroupVars.fontSize, vars.font.size.sm),
    fontWeight: vars.font.weight.medium,
    color: fallbackVar(radioGroupVars.itemText, vars.color.text.primary),
    cursor: 'pointer',
    userSelect: 'none',
    transitionProperty: 'border-color, background-color, color',
    transitionDuration: vars.motion.duration.fast,
    transitionTimingFunction: vars.motion.easing.standard,
    selectors: {
      '&:hover': {
        borderColor: vars.color.border.strong,
      },
      '&:has([data-checked])': {
        borderColor: fallbackVar(radioGroupVars.itemBorderSelected, vars.color.border.focus),
        backgroundColor: fallbackVar(radioGroupVars.itemBgSelected, vars.color.fill.accentSubtle),
        color: vars.color.text.accent,
      },
    },
  },
});

export const radioControl = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: vars.space['4'],
  height: vars.space['4'],
  borderRadius: vars.radius.full,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.default,
  backgroundColor: vars.color.surface.sunken,
  outline: 'none',
  selectors: {
    [stateSelectors.hover]: {
      borderColor: vars.color.border.strong,
    },
    '&[data-checked]': {
      borderColor: fallbackVar(radioGroupVars.dotColor, vars.color.fill.primary),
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

export const radioIndicator = style({
  width: vars.space['2'],
  height: vars.space['2'],
  borderRadius: vars.radius.full,
  backgroundColor: fallbackVar(radioGroupVars.dotColor, vars.color.fill.primary),
});

export type RadioGroupOrientation = keyof typeof radioGroupOrientations;
export type RadioItemVariant = keyof typeof radioItemVariants;
