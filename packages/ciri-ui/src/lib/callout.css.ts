import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const calloutVars = {
  bg: createVar(),
  text: createVar(),
  borderColor: createVar(),
  radius: createVar(),
  paddingX: createVar(),
  paddingY: createVar(),
  fontSize: createVar(),
} as const;

export interface CalloutTokenOverrides {
  bg?: CssColor;
  text?: CssColor;
  borderColor?: CssColor;
  radius?: CssPx;
  paddingX?: CssPx;
  paddingY?: CssPx;
  fontSize?: CssRem;
}

export const calloutBase = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['1'],
  paddingLeft: fallbackVar(calloutVars.paddingX, vars.space['4']),
  paddingRight: fallbackVar(calloutVars.paddingX, vars.space['4']),
  paddingTop: fallbackVar(calloutVars.paddingY, vars.space['3']),
  paddingBottom: fallbackVar(calloutVars.paddingY, vars.space['3']),
  borderRadius: fallbackVar(calloutVars.radius, vars.radius.md),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(calloutVars.borderColor, vars.color.border.subtle),
  backgroundColor: fallbackVar(calloutVars.bg, vars.color.fill.accentSubtle),
  color: fallbackVar(calloutVars.text, vars.color.text.primary),
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(calloutVars.fontSize, vars.font.size.sm),
  lineHeight: vars.font.lineHeight.normal,
});

export const calloutTitle = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.semibold,
  lineHeight: vars.font.lineHeight.snug,
});

export const calloutBody = style({
  margin: vars.space['0'],
});

export const calloutVariants = styleVariants({
  info: {
    vars: {
      [calloutVars.bg]: vars.color.fill.accentSubtle,
      [calloutVars.text]: vars.color.text.accent,
      [calloutVars.borderColor]: vars.color.border.subtle,
    },
  },
  success: {
    vars: {
      [calloutVars.bg]: vars.color.fill.successSubtle,
      [calloutVars.text]: vars.color.text.success,
      [calloutVars.borderColor]: vars.color.border.subtle,
    },
  },
  warning: {
    vars: {
      [calloutVars.bg]: vars.color.fill.warningSubtle,
      [calloutVars.text]: vars.color.text.warning,
      [calloutVars.borderColor]: vars.color.border.subtle,
    },
  },
  danger: {
    vars: {
      [calloutVars.bg]: vars.color.fill.dangerSubtle,
      [calloutVars.text]: vars.color.text.danger,
      [calloutVars.borderColor]: vars.color.border.danger,
    },
  },
});

export type CalloutVariant = keyof typeof calloutVariants;
