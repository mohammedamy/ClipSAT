package org.clipsat.app

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.app.UiModeManager
import android.content.Context
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.webkit.JsResult
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import java.util.Locale

class MainActivity : ComponentActivity() {

    private var webView: WebView? = null
    private var jsBridge: ClipSATJsBridge? = null
    private var isTvDevice: Boolean = false
    private var isImmersiveMode: Boolean = false
    private var lastInsetsJs: String = ""

    private val backCallback = object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
            val wv = webView
            if (wv == null) {
                isEnabled = false
                onBackPressedDispatcher.onBackPressed()
                return
            }
            wv.evaluateJavascript("window.__csHandleAndroidBack ? window.__csHandleAndroidBack() : false") { result ->
                if (result != "true") {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        isTvDevice = detectTvMode()
        if (!isTvDevice) {
            runCatching {
                enableEdgeToEdge(
                    statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
                    navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
                )
            }
        }

        onBackPressedDispatcher.addCallback(this, backCallback)
        setupWebView(savedInstanceState)
    }

    private fun detectTvMode(): Boolean {
        return runCatching {
            val uiModeMgr = getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
            uiModeMgr?.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION ||
                packageManager.hasSystemFeature(PackageManager.FEATURE_LEANBACK)
        }.getOrDefault(false)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView(savedInstanceState: Bundle?) {
        try {
            val created = WebView(this)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                created.importantForAutofill = View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                runCatching {
                    created.importantForContentCapture = View.IMPORTANT_FOR_CONTENT_CAPTURE_NO_EXCLUDE_DESCENDANTS
                }
            }
            webView = created
            setContentView(created)

            val bridge = ClipSATJsBridge(
                activity = this,
                webView = created,
                onCanInterceptBackChanged = { enabled ->
                    backCallback.isEnabled = enabled
                },
                onImmersiveModeChanged = { enabled ->
                    applyImmersiveMode(enabled)
                }
            )
            jsBridge = bridge
            val profile = bridge.computeDeviceProfile()
            isTvDevice = profile.isTv

            with(created.settings) {
                javaScriptEnabled = true
                domStorageEnabled = true
                useWideViewPort = true
                loadWithOverviewMode = false
                allowFileAccess = false
                allowContentAccess = false
                blockNetworkLoads = true
                loadsImagesAutomatically = true
                runCatching {
                    @Suppress("DEPRECATION")
                    allowFileAccessFromFileURLs = false
                    @Suppress("DEPRECATION")
                    allowUniversalAccessFromFileURLs = false
                }
                runCatching { mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW }
                runCatching {
                    setSupportZoom(!isTvDevice)
                    builtInZoomControls = !isTvDevice
                    displayZoomControls = false
                }
                runCatching { mediaPlaybackRequiresUserGesture = true }
                // Prevent Android OS algorithmic darkening from inverting CSS light/dark surfaces into white-on-white hints/solutions
                runCatching {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        isAlgorithmicDarkeningAllowed = false
                    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        @Suppress("DEPRECATION")
                        forceDark = WebSettings.FORCE_DARK_OFF
                    }
                }
            }

            if (isTvDevice) {
                created.setInitialScale(100)
                created.isFocusable = true
                created.isFocusableInTouchMode = true
                created.requestFocus()
                created.setOnKeyListener { _, _, event ->
                    handleTvKeyEvent(event)
                }
            }

            created.addJavascriptInterface(bridge, "ClipSATNative")
            created.webChromeClient = object : WebChromeClient() {
                override fun onJsAlert(
                    view: WebView?,
                    url: String?,
                    message: String?,
                    result: JsResult?
                ): Boolean {
                    if (isFinishing || isDestroyed) {
                        result?.cancel()
                        return true
                    }
                    runCatching {
                        AlertDialog.Builder(this@MainActivity)
                            .setMessage(message ?: "")
                            .setPositiveButton(android.R.string.ok) { _, _ -> result?.confirm() }
                            .setOnCancelListener { result?.cancel() }
                            .show()
                    }.onFailure { result?.cancel() }
                    return true
                }

                override fun onJsConfirm(
                    view: WebView?,
                    url: String?,
                    message: String?,
                    result: JsResult?
                ): Boolean {
                    if (isFinishing || isDestroyed) {
                        result?.cancel()
                        return true
                    }
                    runCatching {
                        AlertDialog.Builder(this@MainActivity)
                            .setMessage(message ?: "")
                            .setPositiveButton(android.R.string.ok) { _, _ -> result?.confirm() }
                            .setNegativeButton(android.R.string.cancel) { _, _ -> result?.cancel() }
                            .setOnCancelListener { result?.cancel() }
                            .show()
                    }.onFailure { result?.cancel() }
                    return true
                }
            }
            created.webViewClient = LocalAssetWebViewClient(
                context = this,
                onPageReady = { _ ->
                    backCallback.isEnabled = true
                    if (lastInsetsJs.isNotEmpty()) {
                        runCatching { created.evaluateJavascript(lastInsetsJs, null) }
                    }
                },
                onRendererGone = {
                    if (!isFinishing && !isDestroyed) {
                        webView = null
                        jsBridge = null
                        setupWebView(null)
                    }
                }
            )

            ViewCompat.setOnApplyWindowInsetsListener(created) { _, insets ->
                val sysBars = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                )
                val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
                val density = resources.displayMetrics.density.coerceAtLeast(1f)
                val topDp = (sysBars.top / density).toInt()
                val rightDp = (sysBars.right / density).toInt()
                val bottomDp = (sysBars.bottom / density).toInt()
                val leftDp = (sysBars.left / density).toInt()
                val imeDp = (ime.bottom / density).toInt()
                lastInsetsJs =
                    "window.__csApplySafeInsets && window.__csApplySafeInsets($topDp,$rightDp,$bottomDp,$leftDp,$imeDp);"
                runCatching { created.evaluateJavascript(lastInsetsJs, null) }
                insets
            }

            if (savedInstanceState == null || created.restoreState(savedInstanceState) == null) {
                val lang = Locale.getDefault().language
                val startUrl = if (lang == "ar") {
                    LocalAssetWebViewClient.START_URL_AR
                } else {
                    LocalAssetWebViewClient.START_URL_EN
                }
                created.loadUrl(startUrl)
            }
        } catch (t: Throwable) {
            webView = null
            jsBridge = null
            showWebViewUnavailableFallback(t)
        }
    }

    private fun showWebViewUnavailableFallback(t: Throwable) {
        val pad = (24 * resources.displayMetrics.density).toInt()
        val detail = "${t.javaClass.simpleName}: ${t.message ?: "unknown"}"
        val msgView = TextView(this).apply {
            setBackgroundColor(Color.parseColor("#0B1220"))
            setTextColor(Color.WHITE)
            textSize = 16f
            gravity = Gravity.CENTER
            setPadding(pad, pad, pad, pad)
            text = "ClipSAT requires Android System WebView to render offline lessons. Please enable or update Android System WebView in device Settings or Google Play, then reopen ClipSAT.\n\n($detail)"
        }
        setContentView(msgView)
    }

    private fun handleTvKeyEvent(event: KeyEvent): Boolean {
        if (!isTvDevice || event.action != KeyEvent.ACTION_DOWN) return false
        val wv = webView ?: return false
        val mappedKey = when (event.keyCode) {
            KeyEvent.KEYCODE_DPAD_UP -> "ArrowUp"
            KeyEvent.KEYCODE_DPAD_DOWN -> "ArrowDown"
            KeyEvent.KEYCODE_DPAD_LEFT -> "ArrowLeft"
            KeyEvent.KEYCODE_DPAD_RIGHT -> "ArrowRight"
            KeyEvent.KEYCODE_PAGE_UP,
            KeyEvent.KEYCODE_CHANNEL_UP -> "PageUp"
            KeyEvent.KEYCODE_PAGE_DOWN,
            KeyEvent.KEYCODE_CHANNEL_DOWN -> "PageDown"
            KeyEvent.KEYCODE_DPAD_CENTER,
            KeyEvent.KEYCODE_ENTER,
            KeyEvent.KEYCODE_NUMPAD_ENTER -> "Enter"
            else -> null
        }
        if (mappedKey != null) {
            runCatching {
                wv.evaluateJavascript("window.__csHandleTvKey && window.__csHandleTvKey('$mappedKey')", null)
            }
            return true
        }
        return false
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (event != null && handleTvKeyEvent(event)) return true
        return super.onKeyDown(keyCode, event)
    }

    fun applyImmersiveMode(enabled: Boolean) {
        isImmersiveMode = enabled
        val wv = webView ?: return
        runCatching {
            val controller = WindowCompat.getInsetsController(window, wv)
            controller.systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            if (enabled) {
                controller.hide(WindowInsetsCompat.Type.systemBars())
            } else {
                controller.show(WindowInsetsCompat.Type.systemBars())
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus && isImmersiveMode) {
            applyImmersiveMode(true)
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        jsBridge?.refreshDeviceProfile()
        if (isImmersiveMode) {
            applyImmersiveMode(true)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        runCatching { webView?.saveState(outState) }
    }

    override fun onDestroy() {
        runCatching { webView?.destroy() }
        webView = null
        jsBridge = null
        super.onDestroy()
    }
}
