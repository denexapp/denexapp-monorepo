import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const stack = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
});

export const row = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['3'],
});

export const rowBetween = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
});

export const helperText = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.sm,
  lineHeight: vars.font.lineHeight.normal,
  color: vars.color.text.secondary,
});

export const errorCallout = style({
  padding: `${vars.space['3']} ${vars.space['4']}`,
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.fill.dangerSubtle,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.danger,
  color: vars.color.text.danger,
  fontSize: vars.font.size.sm,
  lineHeight: vars.font.lineHeight.normal,
});

export const statusCallout = style({
  padding: `${vars.space['3']} ${vars.space['4']}`,
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.fill.successSubtle,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
  color: vars.color.text.success,
  fontSize: vars.font.size.sm,
  lineHeight: vars.font.lineHeight.normal,
});

export const sectionTitle = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.md,
  fontWeight: vars.font.weight.semibold,
  color: vars.color.text.primary,
});

export const passkeyList = style({
  listStyle: 'none',
  margin: vars.space['0'],
  padding: vars.space['0'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['3'],
});

export const passkeyItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['2'],
  padding: vars.space['4'],
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.surface.surface1,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
});

export const passkeyName = style({
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.semibold,
  color: vars.color.text.primary,
});

export const passkeyMeta = style({
  fontSize: vars.font.size.xs,
  color: vars.color.text.muted,
  fontFamily: vars.font.family.mono,
});

export const input = style({
  flex: '1 1 200px',
  padding: `${vars.space['2']} ${vars.space['3']}`,
  borderRadius: vars.radius.md,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.default,
  backgroundColor: vars.color.surface.sunken,
  color: vars.color.text.primary,
  fontSize: vars.font.size.sm,
  fontFamily: vars.font.family.sans,
  outline: 'none',
  selectors: {
    '&:focus-visible': {
      borderColor: vars.color.border.focus,
    },
  },
});

export const linkReset = style({
  textDecoration: 'none',
});

export const inputActionRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space['2'],
});

export const inputGrow = style({
  flex: '1 1 auto',
  minWidth: vars.space['0'],
});

export const randomButton = style({
  flexShrink: 0,
  whiteSpace: 'nowrap',
});
