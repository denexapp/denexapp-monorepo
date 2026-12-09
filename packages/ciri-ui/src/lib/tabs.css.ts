import { createVar, fallbackVar, style } from '@vanilla-extract/css';
import { stateSelectors, vars, type CssColor, type CssPx, type CssRem } from '../theme';

export const tabsVars = {
  listBg: createVar(),
  listBorder: createVar(),
  tabBg: createVar(),
  tabBgSelected: createVar(),
  tabText: createVar(),
  tabTextSelected: createVar(),
  radius: createVar(),
  fontSize: createVar(),
} as const;

export interface TabsTokenOverrides {
  listBg?: CssColor;
  listBorder?: CssColor;
  tabBg?: CssColor;
  tabBgSelected?: CssColor;
  tabText?: CssColor;
  tabTextSelected?: CssColor;
  radius?: CssPx;
  fontSize?: CssRem;
}

export const tabsRoot = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space['4'],
  width: '100%',
});

export const tabsList = style({
  display: 'inline-flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space['1'],
  padding: vars.space['1'],
  borderRadius: fallbackVar(tabsVars.radius, vars.radius.lg),
  borderWidth: vars.borderWidth.thin,
  borderStyle: 'solid',
  borderColor: fallbackVar(tabsVars.listBorder, vars.color.border.subtle),
  backgroundColor: fallbackVar(tabsVars.listBg, vars.color.surface.surface1),
  alignSelf: 'flex-start',
});

export const tabsTab = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.space['2'],
  paddingLeft: vars.space['3'],
  paddingRight: vars.space['3'],
  paddingTop: vars.space['1.5'],
  paddingBottom: vars.space['1.5'],
  borderRadius: fallbackVar(tabsVars.radius, vars.radius.md),
  borderWidth: vars.borderWidth.none,
  backgroundColor: fallbackVar(tabsVars.tabBg, 'transparent'),
  color: fallbackVar(tabsVars.tabText, vars.color.text.secondary),
  fontFamily: vars.font.family.sans,
  fontSize: fallbackVar(tabsVars.fontSize, vars.font.size.sm),
  fontWeight: vars.font.weight.medium,
  lineHeight: vars.font.lineHeight.tight,
  cursor: 'pointer',
  outline: 'none',
  transitionProperty: 'background-color, color, box-shadow',
  transitionDuration: vars.motion.duration.fast,
  transitionTimingFunction: vars.motion.easing.standard,
  selectors: {
    [stateSelectors.hover]: {
      color: vars.color.text.primary,
      backgroundColor: vars.color.fill.ghostHover,
    },
    '&[data-active], &[aria-selected="true"]': {
      backgroundColor: fallbackVar(tabsVars.tabBgSelected, vars.color.surface.surface0),
      color: fallbackVar(tabsVars.tabTextSelected, vars.color.text.primary),
      boxShadow: vars.color.shadow.xs,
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

export const tabsPanel = style({
  outline: 'none',
});
