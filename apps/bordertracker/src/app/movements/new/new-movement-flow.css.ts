import { style } from '@vanilla-extract/css';
import { vars } from '@denexapp/ciri-ui';

export const flowContainer = style({
  width: '100%',
  maxWidth: `calc(${vars.space['16']} * 12)`,
  marginLeft: 'auto',
  marginRight: 'auto',
  padding: vars.space['6'],
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['5'],
});

export const topNavRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
});

export const topNavActions = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
});

export const stepperNav = style({
  width: '100%',
});

export const stepperList = style({
  listStyle: 'none',
  margin: vars.space['0'],
  padding: vars.space['0'],
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
  gap: vars.space['2'],
});

export const stepButton = style({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: vars.space['2.5'],
  paddingTop: vars.space['2.5'],
  paddingBottom: vars.space['2.5'],
  paddingLeft: vars.space['3'],
  paddingRight: vars.space['3'],
  borderRadius: vars.radius.md,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
  backgroundColor: vars.color.surface.surface0,
  color: vars.color.text.secondary,
  fontFamily: vars.font.family.sans,
  fontSize: vars.font.size.xs,
  fontWeight: vars.font.weight.medium,
  lineHeight: vars.font.lineHeight.tight,
  textAlign: 'left',
  cursor: 'pointer',
  transitionProperty: 'background-color, border-color, color, box-shadow',
  transitionDuration: vars.motion.duration.fast,
  transitionTimingFunction: vars.motion.easing.standard,
  selectors: {
    '&:hover:not(:disabled)': {
      backgroundColor: vars.color.surface.surface1,
      borderColor: vars.color.border.default,
      color: vars.color.text.primary,
    },
    '&:focus-visible': {
      outline: `${vars.borderWidth.thick} solid ${vars.color.border.focus}`,
      outlineOffset: vars.space['0.5'],
    },
    '&:disabled': {
      opacity: 0.55,
      cursor: 'not-allowed',
    },
  },
});

export const stepButtonActive = style({
  backgroundColor: vars.color.fill.accentSubtle,
  borderColor: vars.color.border.focus,
  color: vars.color.text.primary,
  fontWeight: vars.font.weight.semibold,
  boxShadow: vars.color.shadow.xs,
});

export const stepButtonCompleted = style({
  backgroundColor: vars.color.surface.surface1,
  borderColor: vars.color.border.default,
  color: vars.color.text.primary,
});

export const stepButtonDisabled = style({
  opacity: 0.55,
  cursor: 'not-allowed',
});

export const stepIndexBadge = style({
  flexShrink: 0,
  width: vars.space['6'],
  height: vars.space['6'],
  borderRadius: vars.radius.full,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: vars.font.size.xs,
  fontWeight: vars.font.weight.semibold,
  backgroundColor: vars.color.surface.surface1,
  color: vars.color.text.secondary,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
});

export const stepIndexBadgeActive = style({
  backgroundColor: vars.color.fill.primary,
  borderColor: vars.color.fill.primary,
  color: vars.color.text.onPrimary,
});

export const stepIndexBadgeCompleted = style({
  backgroundColor: vars.color.fill.successSubtle,
  borderColor: vars.color.border.subtle,
  color: vars.color.text.success,
});

export const stepLabelText = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const formStack = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
  marginTop: vars.space['4'],
});

export const fieldColumn = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
});

export const gridTwoCols = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: vars.space['4'],
});

export const inlineRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
});

export const checkpointSelectWrap = style({
  flex: '1 1 260px',
});

export const checkboxGrid = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.space['3'],
});

export const docsBox = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['2'],
  padding: vars.space['3'],
  borderRadius: vars.radius.md,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
  backgroundColor: vars.color.surface.surface1,
  maxHeight: `calc(${vars.space['16']} * 2.5)`,
  overflowY: 'auto',
});

export const mutedNote = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.xs,
  color: vars.color.text.muted,
});

export const stepFooter = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['3'],
  paddingTop: vars.space['4'],
  borderTopWidth: vars.borderWidth.thin,
  borderTopStyle: 'solid',
  borderTopColor: vars.color.border.subtle,
});

export const footerGroup = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['2'],
});

export const summaryCard = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['3'],
  padding: vars.space['4'],
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.surface.surface1,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.subtle,
});

export const summaryHeader = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['2'],
});

export const summaryHeading = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.semibold,
  color: vars.color.text.primary,
});

export const summaryGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: vars.space['3'],
  margin: vars.space['0'],
});

export const summaryItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['1'],
});

export const summaryLabel = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['2'],
  fontSize: vars.font.size.xs,
  fontWeight: vars.font.weight.medium,
  color: vars.color.text.muted,
});

export const summaryValue = style({
  margin: vars.space['0'],
  fontSize: vars.font.size.sm,
  fontWeight: vars.font.weight.medium,
  color: vars.color.text.primary,
  wordBreak: 'break-word',
});
