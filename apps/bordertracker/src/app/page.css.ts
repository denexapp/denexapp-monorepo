import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const appShell = style({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: vars.color.surface.canvas,
  color: vars.color.text.primary,
  fontFamily: vars.font.family.sans,
});

export const pageContainer = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: vars.space['6'],
});

export const mainContent = style({
  width: '100%',
  maxWidth: `calc(${vars.space['16']} * 10)`,
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['6'],
});

export const appContainer = style({
  width: '100%',
  maxWidth: `calc(${vars.space['16']} * 16)`,
  marginLeft: 'auto',
  marginRight: 'auto',
  padding: vars.space['6'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['6'],
});

export const actionsRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space['3'],
  marginTop: vars.space['4'],
});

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
