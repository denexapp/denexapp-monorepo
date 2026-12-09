import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const badgeVars = {
  bg: createVar(),
  text: createVar(),
  borderColor: createVar(),
  radius: createVar(),
  paddingX: createVar(),
  paddingY: createVar(),
  fontSize: createVar(),
} as const;

export interface BadgeTokenOverrides {
  bg?: CssColor;
  text?: CssColor;
  borderColor?: CssColor;
  radius?: CssPx;
  paddingX?: CssPx;
  paddingY?: CssPx;
  fontSize?: CssRem;
}

export const badgeBase = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space['1'],
  paddingLeft: fallbackVar(badgeVars.paddingX, vars.space['2']),
  paddingRight: fallbackVar(badgeVars.paddingX, vars.space['2']),
  paddingTop: fallbackVar(badgeVars.paddingY, vars.space['0.5']),
  paddingBottom: fallbackVar(badgeVars.paddingY, vars.space['0.5']),
  borderRadius: fallbackVar(badgeVars.radius, vars.radius.full),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(badgeVars.borderColor, 'transparent'),
  backgroundColor: fallbackVar(badgeVars.bg, vars.color.fill.secondary),
  color: fallbackVar(badgeVars.text, vars.color.text.secondary),
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(badgeVars.fontSize, vars.font.size.xs),
  fontWeight: vars.font.weight.medium,
  lineHeight: vars.font.lineHeight.tight,
  whiteSpace: 'nowrap',
  selectors: {
    [stateSelectors.disabled]: {
      opacity: 0.55,
      cursor: 'not-allowed',
    },
  },
});

export const badgeVariants = styleVariants({
  neutral: {
    vars: {
      [badgeVars.bg]: vars.color.fill.secondary,
      [badgeVars.text]: vars.color.text.secondary,
      [badgeVars.borderColor]: vars.color.border.subtle,
    },
  },
  accent: {
    vars: {
      [badgeVars.bg]: vars.color.fill.accentSubtle,
      [badgeVars.text]: vars.color.text.accent,
      [badgeVars.borderColor]: 'transparent',
    },
  },
  success: {
    vars: {
      [badgeVars.bg]: vars.color.fill.successSubtle,
      [badgeVars.text]: vars.color.text.success,
      [badgeVars.borderColor]: 'transparent',
    },
  },
  warning: {
    vars: {
      [badgeVars.bg]: vars.color.fill.warningSubtle,
      [badgeVars.text]: vars.color.text.warning,
      [badgeVars.borderColor]: 'transparent',
    },
  },
  danger: {
    vars: {
      [badgeVars.bg]: vars.color.fill.dangerSubtle,
      [badgeVars.text]: vars.color.text.danger,
      [badgeVars.borderColor]: vars.color.border.danger,
    },
  },
});

export const badgeSizes = styleVariants({
  sm: {
    vars: {
      [badgeVars.paddingX]: vars.space['2'],
      [badgeVars.paddingY]: vars.space['0.5'],
      [badgeVars.fontSize]: vars.font.size.xs,
    },
  },
  md: {
    vars: {
      [badgeVars.paddingX]: vars.space['2.5'],
      [badgeVars.paddingY]: vars.space['1'],
      [badgeVars.fontSize]: vars.font.size.sm,
    },
  },
});

export type BadgeVariant = keyof typeof badgeVariants;
export type BadgeSize = keyof typeof badgeSizes;
