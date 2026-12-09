import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const filterGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: vars.space['3'],
  alignItems: 'end',
});

export const filterFooter = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
  marginTop: vars.space['3'],
});

export const timelineList = style({
  listStyle: 'none',
  margin: vars.space['0'],
  padding: vars.space['0'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['3'],
});

export const movementCard = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['3'],
  padding: vars.space['4'],
  borderRadius: vars.radius.lg,
  backgroundColor: vars.color.surface.surface0,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
  boxShadow: vars.color.shadow.xs,
});

export const movementCardCanceled = style({
  opacity: 0.72,
  borderColor: vars.color.border.danger,
});

export const cardTopRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: vars.space['3'],
});

export const cardTitleGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['1'],
});

export const cardHeading = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
  fontSize: vars.font.size.md,
  fontWeight: vars.font.weight.semibold,
  color: vars.color.text.primary,
});

export const cardSubtitle = style({
  fontSize: vars.font.size.sm,
  color: vars.color.text.secondary,
});

export const metaGrid = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
});

export const cardActions = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
});
