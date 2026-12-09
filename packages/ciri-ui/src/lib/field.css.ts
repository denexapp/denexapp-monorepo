import { createVar, fallbackVar, style } from '@vanilla-extract/css';
import { vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const fieldVars = {
  gap: createVar(),
  labelColor: createVar(),
  labelFontSize: createVar(),
  descriptionColor: createVar(),
  errorColor: createVar(),
} as const;

export interface FieldTokenOverrides {
  gap?: CssPx;
  labelColor?: CssColor;
  labelFontSize?: CssRem;
  descriptionColor?: CssColor;
  errorColor?: CssColor;
}

export const fieldRoot = style({
  display: 'flex',
  flexDirection: 'column',
  gap: fallbackVar(fieldVars.gap, vars.space['1.5']),
  width: '100%',
});

export const fieldLabel = style({
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(fieldVars.labelFontSize, vars.font.size.sm),
  fontWeight: vars.font.weight.medium,
  lineHeight: vars.font.lineHeight.snug,
  color: fallbackVar(fieldVars.labelColor, vars.color.text.primary),
});

export const fieldDescription = style({
  margin: vars.space['0'],
  fontFamily: vars.font.family.sans,
  fontSize: vars.font.size.xs,
  lineHeight: vars.font.lineHeight.normal,
  color: fallbackVar(fieldVars.descriptionColor, vars.color.text.secondary),
});

export const fieldError = style({
  margin: vars.space['0'],
  fontFamily: vars.font.family.sans,
  fontSize: vars.font.size.xs,
  fontWeight: vars.font.weight.medium,
  lineHeight: vars.font.lineHeight.normal,
  color: fallbackVar(fieldVars.errorColor, vars.color.text.danger),
});
