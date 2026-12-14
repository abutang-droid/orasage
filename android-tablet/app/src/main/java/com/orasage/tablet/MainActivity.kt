package com.orasage.tablet

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import com.orasage.tablet.databinding.ActivityMainBinding

/**
 * Complete 4:3 portrait tablet shell.
 *
 * Native left rail opens each product surface directly (BaZi / Ziwei / Tarot / Shop),
 * so Android 11 does not depend on portal HTML links or target=_blank popups.
 */
class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding
    private var lastFailedUrl: String = TabletApp.HOME.url
    private var currentApp: TabletApp = TabletApp.HOME
    private var popupWebView: WebView? = null
    private val railButtons = linkedMapOf<TabletApp, TextView>()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        buildRail()
        // Immersive tablet: native left rail hidden; site chrome stripped via inject.
        binding.rail.visibility = View.GONE
        configureWebView(binding.webView)
        // 1280×1024 panels report ~1024×1280 in portrait; keep content unscaled.
        binding.webView.setInitialScale(100)
        binding.retryButton.setOnClickListener {
            showOffline(false)
            binding.webView.loadUrl(lastFailedUrl)
        }

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    val popup = popupWebView
                    if (popup != null) {
                        if (popup.canGoBack()) {
                            popup.goBack()
                        } else {
                            dismissPopup()
                        }
                        return
                    }
                    if (binding.webView.canGoBack()) {
                        binding.webView.goBack()
                    } else if (currentApp != TabletApp.HOME) {
                        openApp(TabletApp.HOME)
                    } else {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            },
        )

        val start = resolveStart(intent)
        if (savedInstanceState == null) {
            openApp(start.app, start.url)
        } else {
            currentApp = TabletApp.entries.getOrNull(savedInstanceState.getInt(STATE_APP, 0))
                ?: TabletApp.HOME
            selectRail(currentApp)
            binding.webView.restoreState(savedInstanceState)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val start = resolveStart(intent)
        openApp(start.app, start.url)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putInt(STATE_APP, currentApp.ordinal)
        binding.webView.saveState(outState)
    }

    override fun onResume() {
        super.onResume()
        CookieManager.getInstance().flush()
    }

    override fun onDestroy() {
        dismissPopup()
        binding.webView.apply {
            stopLoading()
            loadUrl("about:blank")
            removeAllViews()
            destroy()
        }
        super.onDestroy()
    }

    private fun buildRail() {
        val inflater = LayoutInflater.from(this)
        binding.railLinks.removeAllViews()
        railButtons.clear()
        TabletApp.entries.forEach { app ->
            val item = inflater.inflate(R.layout.rail_link, binding.railLinks, false) as TextView
            item.text = app.labelZh
            item.setOnClickListener { openApp(app) }
            binding.railLinks.addView(item)
            railButtons[app] = item
        }
    }

    private fun openApp(app: TabletApp, url: String = app.url) {
        dismissPopup()
        currentApp = app
        selectRail(app)
        lastFailedUrl = url
        showOffline(false)
        binding.webView.loadUrl(url)
    }

    private fun selectRail(app: TabletApp) {
        railButtons.forEach { (key, view) ->
            view.isSelected = key == app
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView(webView: WebView) {
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            // Overview mode shrinks BaZi/luopan oddly beside the native rail.
            loadWithOverviewMode = false
            useWideViewPort = true
            builtInZoomControls = false
            displayZoomControls = false
            setSupportZoom(false)
            // Keep date/readout row from WebView text-zoom stretch on focus.
            textZoom = 100
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            mediaPlaybackRequiresUserGesture = false
            javaScriptCanOpenWindowsAutomatically = true
            setSupportMultipleWindows(true)
            cacheMode = WebSettings.LOAD_DEFAULT
            // Desktop-ish UA helps some fortune UIs pick the tablet rail, while keeping Android WebView.
            userAgentString =
                "Mozilla/5.0 (Linux; Android ${Build.VERSION.RELEASE}; OraSageTablet 1024x1280) " +
                    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 " +
                    "OraSageTablet/2.1 (Android; portrait; 1024x1280; panel=1280x1024)"
            // Android 11 WebView: allow file access for blob/report downloads when same-origin.
            allowFileAccess = true
            allowContentAccess = true
        }

        if (WebViewFeature.isFeatureSupported(WebViewFeature.FORCE_DARK)) {
            @Suppress("DEPRECATION")
            WebSettingsCompat.setForceDark(webView.settings, WebSettingsCompat.FORCE_DARK_OFF)
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
            WebSettingsCompat.setAlgorithmicDarkeningAllowed(webView.settings, false)
        }

        webView.webChromeClient =
            object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    binding.progress.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
                    binding.progress.progress = newProgress
                }

                override fun onCreateWindow(
                    view: WebView?,
                    isDialog: Boolean,
                    isUserGesture: Boolean,
                    resultMsg: android.os.Message?,
                ): Boolean {
                    // Keep window.open / target=_blank inside the shell (critical for BaZi checkout links).
                    val popup = WebView(this@MainActivity).apply {
                        layoutParams =
                            FrameLayout.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT,
                            )
                    }
                    configurePopupWebView(popup)
                    val parent = binding.webView.parent as ViewGroup
                    parent.addView(popup)
                    popupWebView = popup
                    val transport = resultMsg?.obj as? WebView.WebViewTransport ?: return false
                    transport.webView = popup
                    resultMsg.sendToTarget()
                    return true
                }

                override fun onCloseWindow(window: WebView?) {
                    if (window == popupWebView) {
                        dismissPopup()
                    }
                }
            }

        webView.webViewClient =
            object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest,
                ): Boolean = handleUrl(request.url)

                @Deprecated("Deprecated in Java")
                override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean =
                    handleUrl(Uri.parse(url))

                override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                    showOffline(false)
                    TabletApp.fromHost(Uri.parse(url ?: return).host)?.let {
                        currentApp = it
                        selectRail(it)
                    }
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    injectTabletChrome(view)
                }

                override fun onReceivedError(
                    view: WebView,
                    request: WebResourceRequest,
                    error: WebResourceError,
                ) {
                    if (!request.isForMainFrame) return
                    lastFailedUrl = request.url.toString()
                    val detail =
                        getString(
                            R.string.offline_detail_format,
                            request.url.host ?: "",
                            error.errorCode,
                            error.description ?: "",
                        )
                    binding.offlineDetail.text = detail
                    showOffline(true)
                }
            }
    }

    /**
     * Target panel is 1280×1024 (portrait 1024×1280). Hide the site's own tablet rail /
     * desktop top menu so only the native left rail remains — avoids a double sidebar.
     *
     * Important: `display:none` on `.orasage-tablet-rail` is not enough. Site CSS uses
     * `body:has(.orasage-tablet-rail) { padding-inline-start: … }` which still matches a
     * hidden rail and leaves a ghost gutter that squeezes BaZi classic / shell pages.
     */
    private fun injectTabletChrome(view: WebView?) {
        if (view == null) return
        val js =
            """
            (function(){
              document.documentElement.setAttribute('data-orasage-tablet-shell', '1024x1280');
              document.documentElement.setAttribute('data-orasage-app-version', '${BuildConfig.VERSION_NAME}');
              document.documentElement.classList.add('orasage-native-shell');
              /* 报告/子页：确保未残留 immersive 锁，允许滑动 */
              try {
                var path = (location.pathname || '');
                var isLuopan = !!document.querySelector('.luopan-root') || path === '/' || path === '';
                if (!isLuopan) {
                  document.documentElement.removeAttribute('data-orasage-bazi-immersive');
                  document.documentElement.style.overflow = 'auto';
                  document.body && (document.body.style.overflow = 'auto');
                  document.body && (document.body.style.position = 'static');
                }
              } catch (e) {}
              if (!document.getElementById('orasage-tablet-shell-css')) {
                var css = document.createElement('style');
                css.id = 'orasage-tablet-shell-css';
                css.textContent = `
                  html[data-orasage-tablet-shell] .orasage-tablet-rail,
                  html.orasage-native-shell .orasage-tablet-rail { display: none !important; }
                  html[data-orasage-tablet-shell] .orasage-site-topnav,
                  html[data-orasage-tablet-shell] .orasage-site-topnav-menu--desktop,
                  html[data-orasage-tablet-shell] .orasage-site-topnav-desktop,
                  html[data-orasage-tablet-shell] .orasage-desktop-only { display: none !important; }
                  html[data-orasage-tablet-shell] .orasage-site-mobile-nav-toggle,
                  html[data-orasage-tablet-shell] .orasage-site-mobile-nav-panel,
                  html[data-orasage-tablet-shell] .orasage-site-mobile-nav-backdrop,
                  html[data-orasage-tablet-shell] .orasage-portal-footer,
                  html[data-orasage-tablet-shell] .bazi-entry-chrome,
                  html[data-orasage-tablet-shell] .luopan-last-report { display: none !important; }
                  html[data-orasage-tablet-shell] .orasage-app-main {
                    padding: 0 !important;
                    margin: 0 !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .hint,
                  html[data-orasage-tablet-shell] .luopan-root .place-hint {
                    display: none !important;
                  }
                  html[data-orasage-tablet-shell],
                  html[data-orasage-tablet-shell] body {
                    min-width: 0 !important;
                    padding-inline-start: 0 !important;
                    margin-inline-start: 0 !important;
                    padding-left: 0 !important;
                    margin-left: 0 !important;
                  }
                  /* 默认：子页 / 报告可纵向滑动 */
                  html[data-orasage-tablet-shell]:not([data-orasage-bazi-immersive]),
                  html[data-orasage-tablet-shell]:not([data-orasage-bazi-immersive]) body {
                    overflow-x: hidden !important;
                    overflow-y: auto !important;
                    height: auto !important;
                    max-height: none !important;
                    position: static !important;
                    touch-action: pan-y !important;
                    -webkit-overflow-scrolling: touch;
                  }
                  /* 仅罗盘沉浸：锁滚动、贴边全屏 */
                  html[data-orasage-tablet-shell][data-orasage-bazi-immersive],
                  html[data-orasage-tablet-shell][data-orasage-bazi-immersive] body {
                    overflow: hidden !important;
                    overscroll-behavior: none !important;
                    height: 100% !important;
                    max-height: 100% !important;
                    touch-action: manipulation;
                  }
                  html[data-orasage-tablet-shell][data-orasage-bazi-immersive] body {
                    position: fixed !important;
                    top: 0 !important;
                    right: 0 !important;
                    bottom: 0 !important;
                    left: 0 !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root {
                    padding: 0 !important;
                    overflow: hidden !important;
                    overscroll-behavior: none !important;
                    height: 100vh !important;
                    max-height: 100vh !important;
                  }
                  /* 报告页平板可读：左右留白 + 可滚 */
                  html[data-orasage-tablet-shell] .container,
                  html[data-orasage-tablet-shell] .hero-content,
                  html[data-orasage-tablet-shell] .section-header,
                  html[data-orasage-tablet-shell] .section-body,
                  html[data-orasage-tablet-shell] .core-insight-body,
                  html[data-orasage-tablet-shell] .paywall-content,
                  html[data-orasage-tablet-shell] .footer-content {
                    padding-left: 28px !important;
                    padding-right: 28px !important;
                    box-sizing: border-box;
                  }
                  html[data-orasage-tablet-shell] .top-nav-inner {
                    padding-left: 20px !important;
                    padding-right: 20px !important;
                  }
                  /* 免费简版：加宽 + 双列（兜底旧内联 CSS 未刷新的 reading_*.html） */
                  html[data-orasage-tablet-shell] .bv-main {
                    max-width: min(960px, 100%) !important;
                    padding: 28px 28px 56px !important;
                    display: grid !important;
                    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
                    gap: 20px !important;
                    align-items: stretch !important;
                    box-sizing: border-box !important;
                  }
                  html[data-orasage-tablet-shell] .bv-header,
                  html[data-orasage-tablet-shell] .bv-card.bv-top,
                  html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"],
                  html[data-orasage-tablet-shell] .bv-cta,
                  html[data-orasage-tablet-shell] .bv-footer {
                    grid-column: 1 / -1 !important;
                  }
                  html[data-orasage-tablet-shell] .bv-top-grid {
                    display: grid !important;
                    grid-template-columns: auto minmax(0, 1.15fr) minmax(0, 1.05fr) !important;
                    gap: 16px 20px !important;
                    align-items: center !important;
                  }
                  html[data-orasage-tablet-shell] .bv-day-seal {
                    grid-column: 1 !important;
                    grid-row: 1 !important;
                    height: 112px !important;
                    width: 112px !important;
                  }
                  html[data-orasage-tablet-shell] .bv-hero-body {
                    grid-column: 2 !important;
                    grid-row: 1 !important;
                    min-width: 0 !important;
                    overflow: hidden !important;
                  }
                  html[data-orasage-tablet-shell] .bv-pillars-wrap {
                    grid-column: 3 !important;
                    grid-row: 1 !important;
                    min-width: 0 !important;
                  }
                  html[data-orasage-tablet-shell] .bv-h2 {
                    margin: 0 !important;
                    overflow-wrap: anywhere !important;
                  }
                  html[data-orasage-tablet-shell] .bv-meta {
                    overflow-wrap: anywhere !important;
                    word-break: break-word !important;
                  }
                  html[data-orasage-tablet-shell] .bv-card { margin-top: 0 !important; }
                  html[data-orasage-tablet-shell] .bv-pillars { padding: 0 !important; }
                  html[data-orasage-tablet-shell] .bv-pillar-gan,
                  html[data-orasage-tablet-shell] .bv-pillars .mp-gan { font-size: 24px !important; }
                  html[data-orasage-tablet-shell] .bv-pillar-zhi,
                  html[data-orasage-tablet-shell] .bv-pillars .mp-zhi { font-size: 17px !important; }
                  html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] {
                    display: grid !important;
                    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr) !important;
                    gap: 16px 20px !important;
                    align-items: start !important;
                  }
                  html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-card-head {
                    grid-column: 1 / -1 !important;
                    margin-bottom: 4px !important;
                  }
                  html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-wx-row {
                    grid-column: 1 !important;
                    grid-row: 2 !important;
                    align-self: start !important;
                    min-width: 0 !important;
                  }
                  html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-wx-note {
                    grid-column: 1 !important;
                    grid-row: 3 !important;
                    margin-top: 0 !important;
                    align-self: start !important;
                  }
                  html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-radar {
                    grid-column: 2 !important;
                    grid-row: 2 / span 2 !important;
                    margin-top: 0 !important;
                    align-self: center !important;
                    justify-self: center !important;
                  }
                  html[data-orasage-tablet-shell] .bv-radar svg { max-width: 280px !important; }
                  html[data-orasage-tablet-shell].report-longform:not(.brief-vibe) {
                    --max-width: 960px;
                    --section-padding: 56px;
                  }
                  html[data-orasage-tablet-shell] .weekly-timeline {
                    padding-left: 20px !important;
                    padding-right: 20px !important;
                    grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
                  }
                  html[data-orasage-tablet-shell] .day-card {
                    padding: 18px 8px !important;
                  }
                  html[data-orasage-tablet-shell] .orasage-app-shell,
                  html[data-orasage-tablet-shell] .orasage-site-chrome {
                    padding-left: 0 !important;
                    margin-left: 0 !important;
                    padding-inline-start: 0 !important;
                    margin-inline-start: 0 !important;
                  }
                  /* Dial 48% / form 52%; form column wider than dial */
                  html[data-orasage-tablet-shell] .luopan-root #dialScreen {
                    position: relative !important;
                    height: 100% !important;
                    max-width: none !important;
                    display: flex !important;
                    flex-direction: column !important;
                    justify-content: stretch !important;
                    gap: 0 !important;
                    padding: 0 4vw !important;
                    box-sizing: border-box !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .dial-stage {
                    position: static !important;
                    flex: 0 0 48% !important;
                    max-height: 48% !important;
                    height: 48% !important;
                    align-items: center !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .luopan-footer-panel {
                    position: static !important;
                    flex: 0 0 52% !important;
                    max-height: 52% !important;
                    height: 52% !important;
                    gap: 22px !important;
                    justify-content: space-evenly !important;
                    align-items: center !important;
                    padding: 8px 0 12px !important;
                    box-sizing: border-box !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .topbar,
                  html[data-orasage-tablet-shell] .luopan-root .readout-fit,
                  html[data-orasage-tablet-shell] .luopan-root .place,
                  html[data-orasage-tablet-shell] .luopan-root .act {
                    width: 100% !important;
                    max-width: min(100%, var(--luopan-form-col, 100%)) !important;
                    min-width: 0 !important;
                    margin-left: auto !important;
                    margin-right: auto !important;
                    box-sizing: border-box !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .place-row {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: stretch !important;
                    gap: 12px !important;
                    width: 100% !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .place-name,
                  html[data-orasage-tablet-shell] .luopan-root .place-city {
                    flex: 1 1 0 !important;
                    min-width: 0 !important;
                    max-width: none !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .act {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .readout {
                    display: grid !important;
                    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    min-width: 0 !important;
                    transform: none !important;
                    margin-left: 0 !important;
                    gap: 6px !important;
                    overflow: hidden !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .mini {
                    width: 26px !important;
                    height: 40px !important;
                    flex: 0 0 26px !important;
                    border-radius: 8px !important;
                    font-size: 16px !important;
                    background: rgba(34, 32, 28, 0.05) !important;
                    border: 0 !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .ro .val-input {
                    flex: 1 1 0 !important;
                    width: auto !important;
                    min-width: 0 !important;
                    max-width: 100% !important;
                    min-height: 44px !important;
                    font-size: 16px !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root {
                    height: var(--luopan-app-h, 100vh) !important;
                    max-height: var(--luopan-app-h, 100vh) !important;
                  }
                  html.luopan-ime-open .luopan-root,
                  html.luopan-ime-open .luopan-root .luopan-host,
                  html.luopan-ime-open .luopan-root #dialScreen {
                    overflow: hidden !important;
                    max-height: var(--luopan-vv-h, 100%) !important;
                  }
                  html.luopan-ime-open .luopan-root {
                    height: var(--luopan-vv-h, 100%) !important;
                  }
                  html.luopan-ime-open.luopan-ime-place .luopan-root .dial-stage,
                  html[data-orasage-tablet-shell].luopan-ime-place .luopan-root .dial-stage,
                  html.luopan-ime-open.luopan-ime-date .luopan-root .dial-stage,
                  html[data-orasage-tablet-shell].luopan-ime-date .luopan-root .dial-stage {
                    display: none !important;
                    flex: 0 0 0 !important;
                    height: 0 !important;
                    max-height: 0 !important;
                    min-height: 0 !important;
                  }
                  html.luopan-ime-open.luopan-ime-place .luopan-root .luopan-footer-panel,
                  html[data-orasage-tablet-shell].luopan-ime-place .luopan-root .luopan-footer-panel,
                  html.luopan-ime-open.luopan-ime-date .luopan-root .luopan-footer-panel,
                  html[data-orasage-tablet-shell].luopan-ime-date .luopan-root .luopan-footer-panel {
                    flex: 1 1 auto !important;
                    height: 100% !important;
                    max-height: 100% !important;
                    justify-content: flex-start !important;
                    overflow-x: hidden !important;
                    overflow-y: auto !important;
                  }
                  html.luopan-ime-open.luopan-ime-date .luopan-root .readout {
                    display: grid !important;
                    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    transform: none !important;
                    margin-left: 0 !important;
                  }
                  html.luopan-ime-open.luopan-ime-date .luopan-root .ro .val-input {
                    font-size: 16px !important;
                    transform: none !important;
                    box-shadow: inset 0 0 0 1.5px #8c3229 !important;
                  }
                  html.luopan-ime-open.luopan-ime-place .luopan-root .luopan-city-dropdown,
                  html[data-orasage-tablet-shell].luopan-ime-place .luopan-root .luopan-city-dropdown {
                    max-height: min(200px, 26vh) !important;
                    overflow-y: auto !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .btn-main {
                    display: block !important;
                    width: 48% !important;
                    min-width: 280px !important;
                    max-width: 420px !important;
                    min-height: 56px !important;
                    margin-left: auto !important;
                    margin-right: auto !important;
                  }
                  html[data-orasage-tablet-shell] .luopan-root .dial {
                    max-width: 100% !important;
                    max-height: 100% !important;
                  }

                  #orasage-app-version {
                    position: fixed !important;
                    right: 14px !important;
                    bottom: 12px !important;
                    z-index: 10000 !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    width: auto !important;
                    height: auto !important;
                    max-height: none !important;
                    font-size: 11px !important;
                    line-height: 1.2 !important;
                    letter-spacing: 0.06em !important;
                    color: rgba(34, 32, 28, 0.40) !important;
                    font-family: system-ui, -apple-system, sans-serif !important;
                    pointer-events: none !important;
                    user-select: none !important;
                  }
                  html[data-orasage-bazi-immersive] #orasage-app-version {
                    height: auto !important;
                    max-height: none !important;
                    width: auto !important;
                  }
                `;
                (document.head || document.documentElement).appendChild(css);
              }
              function stripWebRails(){
                document.querySelectorAll('.orasage-tablet-rail').forEach(function(el){
                  el.setAttribute('data-orasage-native-hidden', '1');
                  el.remove();
                });
              }
              function syncVersionBadge(){
                try {
                  var path = (location.pathname || '');
                  var isHome = !!document.querySelector('.luopan-root') || path === '/' || path === '';
                  var el = document.getElementById('orasage-app-version');
                  if (!isHome) {
                    if (el) el.style.display = 'none';
                    return;
                  }
                  if (!el) {
                    el = document.createElement('div');
                    el.id = 'orasage-app-version';
                    el.setAttribute('aria-hidden', 'true');
                    (document.body || document.documentElement).appendChild(el);
                  }
                  el.style.display = '';
                  var ver = document.documentElement.getAttribute('data-orasage-app-version') || '${BuildConfig.VERSION_NAME}';
                  el.textContent = 'v' + String(ver).replace(/^v/i, '');
                } catch (e) {}
              }
              stripWebRails();
              syncVersionBadge();
              if (!window.__orasageTabletShellObserver) {
                window.__orasageTabletShellObserver = true;
                try {
                  new MutationObserver(function(){
                    stripWebRails();
                    syncVersionBadge();
                  }).observe(document.documentElement, {
                    childList: true,
                    subtree: true,
                  });
                } catch (e) {}
              }
            })();
            """.trimIndent()
        view.evaluateJavascript(js, null)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configurePopupWebView(webView: WebView) {
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.javaScriptCanOpenWindowsAutomatically = true
        webView.settings.setSupportMultipleWindows(true)
        webView.webViewClient =
            object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest,
                ): Boolean = handleUrl(request.url)

                override fun onPageFinished(view: WebView?, url: String?) {
                    injectTabletChrome(view)
                }
            }
    }

    private fun dismissPopup() {
        val popup = popupWebView ?: return
        val parent = popup.parent as? ViewGroup
        parent?.removeView(popup)
        popup.stopLoading()
        popup.destroy()
        popupWebView = null
    }

    private fun handleUrl(uri: Uri): Boolean {
        val host = uri.host?.lowercase() ?: return true
        if (isAllowedHost(host)) {
            // Stay in-app for every OraSage subdomain, including BaZi.
            return false
        }
        // tel:/mailto: leave the shell.
        if (uri.scheme == "tel" || uri.scheme == "mailto") {
            return try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
                true
            } catch (_: ActivityNotFoundException) {
                true
            }
        }
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: ActivityNotFoundException) {
            true
        }
    }

    private fun isAllowedHost(host: String): Boolean =
        host == BuildConfig.ALLOWED_ROOT_HOST ||
            host == "www.${BuildConfig.ALLOWED_ROOT_HOST}" ||
            host.endsWith(BuildConfig.ALLOWED_HOST_SUFFIX) ||
            host == "admin.orasage.com"

    private data class Start(val app: TabletApp, val url: String)

    private fun resolveStart(intent: Intent?): Start {
        val data = intent?.data
        if (data?.scheme == "https" && data.host != null && isAllowedHost(data.host!!.lowercase())) {
            val app = TabletApp.fromHost(data.host) ?: TabletApp.HOME
            return Start(app, data.toString())
        }
        // Launcher shortcut extras: orasage://open?app=bazi
        val appId = intent?.getStringExtra(EXTRA_APP)
        // Default launch: BaZi luopan (one-screen tablet test surface).
        val app = TabletApp.entries.find { it.id == appId } ?: TabletApp.BAZI
        return Start(app, app.url)
    }

    private fun showOffline(show: Boolean) {
        binding.offlinePanel.visibility = if (show) View.VISIBLE else View.GONE
        binding.webView.visibility = if (show) View.INVISIBLE else View.VISIBLE
    }

    companion object {
        const val EXTRA_APP = "app"
        private const val STATE_APP = "state_app"
    }
}
