import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const selectVars = {
  bg: createVar(),
  text: createVar(),
  borderColor: createVar(),
  popupBg: createVar(),
  radius: createVar(),
  paddingX: createVar(),
  paddingY: createVar(),
  fontSize: createVar(),
} as const;

export interface SelectTokenOverrides {
  bg?: CssColor;
  text?: CssColor;
  borderColor?: CssColor;
  popupBg?: CssColor;
  radius?: CssPx;
  paddingX?: CssPx;
  paddingY?: CssPx;
  fontSize?: CssRem;
}

export const selectTrigger = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['2'],
  minWidth: `calc(${vars.space['16']} * 2.5)`,
  paddingLeft: fallbackVar(selectVars.paddingX, vars.space['3']),
  paddingRight: fallbackVar(selectVars.paddingX, vars.space['3']),
  paddingTop: fallbackVar(selectVars.paddingY, vars.space['2']),
  paddingBottom: fallbackVar(selectVars.paddingY, vars.space['2']),
  borderRadius: fallbackVar(selectVars.radius, vars.radius.md),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(selectVars.borderColor, vars.color.border.default),
  backgroundColor: fallbackVar(selectVars.bg, vars.color.surface.sunken),
  color: fallbackVar(selectVars.text, vars.color.text.primary),
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(selectVars.fontSize, vars.font.size.sm),
  lineHeight: vars.font.lineHeight.normal,
  textAlign: 'left',
  cursor: 'pointer',
  outline: 'none',
  transitionProperty: 'border-color, background-color, box-shadow',
  transitionDuration: vars.motion.duration.fast,
  transitionTimingFunction: vars.motion.easing.standard,
  selectors: {
    [stateSelectors.hover]: {
      borderColor: vars.color.border.strong,
    },
    [stateSelectors.popupOpen]: {
      borderColor: vars.color.border.focus,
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

export const selectFullWidth = style({
  width: '100%',
});

export const selectInvalid = style({
  vars: {
    [selectVars.borderColor]: vars.color.border.danger,
  },
});

export const selectSizes = styleVariants({
  sm: {
    vars: {
      [selectVars.paddingX]: vars.space['2.5'],
      [selectVars.paddingY]: vars.space['1.5'],
      [selectVars.fontSize]: vars.font.size.xs,
    },
  },
  md: {
    vars: {
      [selectVars.paddingX]: vars.space['3'],
      [selectVars.paddingY]: vars.space['2'],
      [selectVars.fontSize]: vars.font.size.sm,
    },
  },
});

export const selectValue = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  selectors: {
    '&[data-placeholder]': {
      color: vars.color.text.muted,
    },
  },
});

export const selectIcon = style({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  color: vars.color.text.muted,
  fontSize: vars.font.size.xs,
});

export const selectPositioner = style({
  zIndex: vars.zIndex.popover,
});

export const selectPopup = style({
  minWidth: 'var(--anchor-width)',
  maxHeight: `calc(${vars.space['16']} * 5)`,
  overflowY: 'auto',
  padding: vars.space['1'],
  borderRadius: vars.radius.md,
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: vars.color.border.default,
  backgroundColor: fallbackVar(selectVars.popupBg, vars.color.surface.surface2),
  boxShadow: vars.color.shadow.lg,
  fontFamily: vars.font.family.sans,
  outline: 'none',
});

export const selectList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['0.5'],
});

export const selectItem = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space['2'],
  paddingLeft: vars.space['2.5'],
  paddingRight: vars.space['2.5'],
  paddingTop: vars.space['1.5'],
  paddingBottom: vars.space['1.5'],
  borderRadius: vars.radius.sm,
  fontSize: vars.font.size.sm,
  lineHeight: vars.font.lineHeight.normal,
  color: vars.color.text.primary,
  cursor: 'pointer',
  userSelect: 'none',
  outline: 'none',
  selectors: {
    [stateSelectors.highlighted]: {
      backgroundColor: vars.color.fill.ghostHover,
    },
    [stateSelectors.selected]: {
      backgroundColor: vars.color.fill.accentSubtle,
      color: vars.color.text.accent,
      fontWeight: vars.font.weight.medium,
    },
    [stateSelectors.disabled]: {
      opacity: 0.45,
      cursor: 'not-allowed',
    },
  },
});

export const selectItemIndicator = style({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  color: vars.color.text.accent,
  fontSize: vars.font.size.xs,
});

export type SelectSize = keyof typeof selectSizes;
