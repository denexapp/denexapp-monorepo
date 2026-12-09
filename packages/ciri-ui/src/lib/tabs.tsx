'use client';

import { forwardRef, type CSSProperties } from 'react';
import {
  Tabs as BaseTabs,
  type TabsListProps as BaseTabsListProps,
  type TabsPanelProps as BaseTabsPanelProps,
  type TabsRootProps as BaseTabsRootProps,
  type TabsTabProps as BaseTabsTabProps,
} from '@base-ui/react/tabs';
import { assignComponentVars } from '../theme';
import {
  tabsList,
  tabsPanel,
  tabsRoot,
  tabsTab,
  tabsVars,
  type TabsTokenOverrides,
} from './tabs.css';

export { tabsVars, type TabsTokenOverrides };

export interface TabsProps extends Omit<BaseTabsRootProps, 'className' | 'style'> {
  tokenOverrides?: TabsTokenOverrides;
  className?: string;
  style?: CSSProperties;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { tokenOverrides, className, style, ...props },
  ref,
) {
  const composedClassName = [tabsRoot, className].filter(Boolean).join(' ');
  const inlineStyle = tokenOverrides
    ? ({ ...assignComponentVars(tabsVars, tokenOverrides), ...style } as CSSProperties)
    : style;

  return <BaseTabs.Root ref={ref} className={composedClassName} style={inlineStyle} {...props} />;
});

export interface TabsListProps extends Omit<BaseTabsListProps, 'className' | 'style'> {
  className?: string;
  style?: CSSProperties;
}

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, ...props },
  ref,
) {
  const composedClassName = [tabsList, className].filter(Boolean).join(' ');
  return <BaseTabs.List ref={ref} className={composedClassName} {...props} />;
});

export interface TabProps extends Omit<BaseTabsTabProps, 'className' | 'style'> {
  className?: string;
  style?: CSSProperties;
}

export const Tab = forwardRef<HTMLElement, TabProps>(function Tab({ className, ...props }, ref) {
  const composedClassName = [tabsTab, className].filter(Boolean).join(' ');
  return <BaseTabs.Tab ref={ref} className={composedClassName} {...props} />;
});

export interface TabsPanelProps extends Omit<BaseTabsPanelProps, 'className' | 'style'> {
  className?: string;
  style?: CSSProperties;
}

export const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(function TabsPanel(
  { className, ...props },
  ref,
) {
  const composedClassName = [tabsPanel, className].filter(Boolean).join(' ');
  return <BaseTabs.Panel ref={ref} className={composedClassName} {...props} />;
});
