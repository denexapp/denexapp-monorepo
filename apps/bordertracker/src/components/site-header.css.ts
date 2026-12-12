import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const headerRoot = style({
  position: 'sticky',
  top: vars.space['0'],
  zIndex: vars.zIndex.sticky,
  width: '100%',
  backgroundColor: vars.color.surface.surface0,
  borderBottomWidth: vars.borderWidth.thin,
  borderBottomStyle: 'solid',
  borderBottomColor: vars.color.border.subtle,
  boxShadow: vars.color.shadow.xs,
  fontFamily: vars.font.family.sans,
});

export const headerInner = style({
  maxWidth: `calc(${vars.space['16']} * 16)`,
  marginLeft: 'auto',
  marginRight: 'auto',
  paddingLeft: vars.space['6'],
  paddingRight: vars.space['6'],
  paddingTop: vars.space['3'],
  paddingBottom: vars.space['3'],
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
});

export const brandGroup = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space['4'],
  flexWrap: 'wrap',
});

export const brandLink = style({
  fontSize: vars.font.size.md,
  fontWeight: vars.font.weight.bold,
  color: vars.color.text.primary,
  letterSpacing: '-0.01em',
  textDecoration: 'none',
  selectors: {
    '&:hover': {
      color: vars.color.text.accent,
    },
  },
});

export const navList = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space['1.5'],
  flexWrap: 'wrap',
});

export const navLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  paddingLeft: vars.space['3'],
  paddingRight: vars.space['3'],
  paddingTop: vars.space['1.5'],
  paddingBottom: vars.space['1.5'],
  borderRadius: vars.radius.md,
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.medium,
  color: vars.color.text.secondary,
  textDecoration: 'none',
  transitionProperty: 'background-color, color',
  transitionDuration: vars.motion.duration.fast,
  selectors: {
    '&:hover': {
      backgroundColor: vars.color.fill.ghostHover,
      color: vars.color.text.primary,
    },
  },
});

export const navLinkActive = style({
  backgroundColor: vars.color.fill.accentSubtle,
  color: vars.color.text.accent,
});

export const rightGroup = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['3'],
});

export const addMovementButton = style({
  flexShrink: 0,
  whiteSpace: 'nowrap',
});

export const userPill = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space['2'],
  paddingLeft: vars.space['3'],
  paddingRight: vars.space['3'],
  paddingTop: vars.space['1'],
  paddingBottom: vars.space['1'],
  borderRadius: vars.radius.full,
  backgroundColor: vars.color.surface.surface1,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
  fontSize: vars.font.size.xs,
  fontWeight: vars.font.weight.medium,
  color: vars.color.text.primary,
  textDecoration: 'none',
  selectors: {
    '&:hover': {
      borderColor: vars.color.border.strong,
    },
  },
});
