import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const headerRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['4'],
});

export const titleBlock = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['1'],
});

export const pageTitle = style({
  margin: vars.space['0'],
  fontSize: vars.font.size['2xl'],
  fontWeight: vars.font.weight.bold,
  lineHeight: vars.font.lineHeight.tight,
  color: vars.color.text.primary,
});

export const pageSubtitle = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.sm,
  color: vars.color.text.secondary,
});

export const metricsGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: vars.space['4'],
});

export const metricValue = style({
  fontSize: vars.font.size['2xl'],
  fontWeight: vars.font.weight.bold,
  lineHeight: vars.font.lineHeight.tight,
  color: vars.color.text.primary,
  marginTop: vars.space['2'],
});

export const contentGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: vars.space['5'],
  alignItems: 'start',
});

export const movementList = style({
  listStyle: 'none',
  margin: vars.space['0'],
  padding: vars.space['0'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['3'],
  marginTop: vars.space['4'],
});

export const movementRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
  padding: vars.space['3'],
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.surface.surface1,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
});

export const movementRowCanceled = style({
  opacity: 0.65,
});

export const movementPrimary = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['1'],
});

export const movementTitle = style({
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.semibold,
  color: vars.color.text.primary,
});

export const movementMeta = style({
  fontSize: vars.font.size.xs,
  color: vars.color.text.secondary,
});

export const badgeRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['1.5'],
});

export const regionList = style({
  listStyle: 'none',
  margin: vars.space['0'],
  padding: vars.space['0'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['2.5'],
  marginTop: vars.space['4'],
});

export const regionItem = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
  paddingTop: vars.space['2'],
  paddingBottom: vars.space['2'],
  borderBottomWidth: vars.borderWidth.thin,
  borderBottomStyle: 'solid',
  borderBottomColor: vars.color.border.subtle,
  fontSize: vars.font.size.sm,
});

export const statusMetaRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['3'],
  marginTop: vars.space['3'],
});
