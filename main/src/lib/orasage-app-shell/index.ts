export { AppShell, APP_BRANDS, ORASAGE_URLS, AppBrandMark } from './AppShell';
export { FixedBottomNav } from './BottomNav';
export type { AppShellProps, LocaleOption } from './AppShell';
export { OrasageAuthChip } from './OrasageAuthChip';
export { SiteTopNav } from './SiteTopNav';
export { LocaleSwitcher } from './LocaleSwitcher';
export { PortalFooter } from './PortalFooter';
export { PcNavBoot } from './PcNavBoot';
export {
  applyPcNavMode,
  shouldUsePcNav,
  isTabletLikeScreen,
  PC_NAV_ATTR,
  PC_NAV_BOOT_SCRIPT,
} from './pc-nav';
export { LEGACY_BUILTINS_SCRIPT } from './legacy-builtins';
export { LEGACY_FLEX_GAP_SCRIPT } from './legacy-flex-gap';
export type { PortalFooterProps } from './PortalFooter';
export { Disclaimer } from './Disclaimer';
export type { DisclaimerProps } from './Disclaimer';
export {
  disclaimerLocale,
  getDisclaimerCopy,
  getDisclaimerPlainText,
} from './disclaimer-copy';
export type { DisclaimerVariant, DisclaimerLocale } from './disclaimer-copy';
export { ResultExitLinks } from './ResultExitLinks';
export { setLocaleCookie, applyLocaleChange, CORE_LOCALES, LOCALE_COOKIE } from './locale-cookie';
export { pickLabel, SHELL_LABELS } from './labels';
export type { AppId, NavContext } from './config';
export {
  appBrandLabel,
  appHomeUrl,
  profileUrl,
  famousUrl,
  daozangUrl,
  insightsUrl,
  originsUrl,
  readingsUrl,
  searchUrl,
  withAppLocale,
  exploreItems,
  isCurrentAppHome,
  isAppSubpage,
  shouldShowAppShellPageBack,
  isMainPortalHome,
  resolveSecondNavSlot,
} from './config';
export { getPrimaryNavCategories, getUtilityNav } from './primary-nav';
export type { NavCategory, NavLink } from './primary-nav';
