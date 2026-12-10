import { OraSageToaster } from "@/components/OraSageToaster";
import { TooltipProvider } from "@orasage/ui";
import { CityProvider } from "@orasage/city/react";
import "@orasage/city/city.css";
import { cityApi } from "@/lib/city-client";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import { useEffect, useRef, useState } from "react";
import { I18nProvider, useI18n } from "@orasage/i18n/react";
import ErrorBoundary from "./components/ErrorBoundary";
import { OraSageAppShell } from "./components/OraSageAppShell";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import HistoryPage from "./pages/HistoryPage";
import LuopanPage from "./pages/LuopanPage";
import { isNativeTabletShell } from "./lib/baziTabletDetect";
import { DICTIONARIES } from "./lib/i18n";

const PORTAL_LOCALES = new Set([
  "zh-CN", "en", "pt-BR", "zh-TW", "es", "fr", "de", "ja", "ko", "vi", "th", "ar",
]);

/** P0-4: `/en` → `/` with locale applied (Vite SPA has no path-locale routes). */
function LocaleRootRedirect() {
  const [, setLocation] = useLocation();
  const { setLocale } = useI18n();
  useEffect(() => {
    const seg = window.location.pathname.replace(/\/$/, "").split("/")[1] || "";
    if (PORTAL_LOCALES.has(seg)) {
      setLocale(seg);
      setLocation("/");
    }
  }, [setLocale, setLocation]);
  return null;
}

function RedirectTo({ href }: { href: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    const search = window.location.search;
    setLocation(search ? `${href}${search}` : href);
  }, [href, setLocation]);
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={LuopanPage} />
      <Route path={"/classic"} component={Home} />
      <Route path={"/history"} component={HistoryPage} />
      <Route path={"/luopan"}>{() => <RedirectTo href="/" />}</Route>
      <Route path={"/scene"}>{() => <RedirectTo href="/" />}</Route>
      <Route path={"/404"} component={NotFound} />
      <Route path="/:locale">{(params) =>
        PORTAL_LOCALES.has(params.locale) ? <LocaleRootRedirect /> : <NotFound />
      }</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppBody() {
  const { locale } = useI18n();
  const [pathname] = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const isLuopanRoute = pathname === "/" || pathname === "/luopan";
  /* Only APK native shell skips AppShell (immersive 48/52). Web / tablet browsers
     keep PC topnav + footer on calculator home — same as classic / PC. */
  const [nativeShell, setNativeShell] = useState(false);
  useEffect(() => {
    const apply = () => setNativeShell(isNativeTabletShell());
    apply();
    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(apply)
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-orasage-tablet-shell", "class"],
    });
    window.addEventListener("resize", apply);
    return () => {
      mo?.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, []);
  const isImmersive = isLuopanRoute && nativeShell;

  // ── iframe 高度自适应：内容变化时通知父页面调整高度 ──
  useEffect(() => {
    const el = containerRef.current;
    if (!el || isImmersive) return;

    const sendHeight = () => {
      const h = el.scrollHeight;
      if (h > 0 && window.parent !== window) {
        window.parent.postMessage({ action: "SET_IFRAME_HEIGHT", height: h }, "*");
      }
    };

    sendHeight();
    const observer = new MutationObserver(() => sendHeight());
    observer.observe(el, { childList: true, subtree: true, attributes: true });
    const timer = setInterval(sendHeight, 2000);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [isImmersive]);

  return (
    <CityProvider api={cityApi} locale={locale}>
      <OraSageToaster />
      <div
        ref={containerRef}
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: isImmersive ? "100%" : "auto",
          height: isImmersive ? "100%" : undefined,
          overflow: isImmersive ? "hidden" : undefined,
          overscrollBehavior: isImmersive ? "none" : undefined,
        }}
      >
        {isImmersive ? (
          <Router />
        ) : (
          <OraSageAppShell>
            <Router />
          </OraSageAppShell>
        )}
      </div>
    </CityProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <I18nProvider dictionaries={DICTIONARIES}>
            <AppBody />
          </I18nProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
