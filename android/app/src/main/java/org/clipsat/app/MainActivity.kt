package org.clipsat.app

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.KeyEvent
import android.webkit.WebSettings
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import java.util.Locale

class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private lateinit var jsBridge: ClipSATJsBridge
    private var isTvDevice: Boolean = false
    private var lastInsetsJs: String = ""

    private val backCallback = object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
            webView.evaluateJavascript("window.__csHandleAndroidBack ? window.__csHandleAndroidBack() : false") { result ->
                if (result != "true") {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        jsBridge = ClipSATJsBridge(this, webView) { enabled ->
            backCallback.isEnabled = enabled
        }
        val profile = jsBridge.computeDeviceProfile()
        isTvDevice = profile.isTv

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            useWideViewPort = true
            loadWithOverviewMode = true
            allowFileAccess = false
            allowContentAccess = false
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            loadsImagesAutomatically = true
            blockNetworkLoads = false
            setSupportZoom(!isTvDevice)
            builtInZoomControls = !isTvDevice
            displayZoomControls = false
            mediaPlaybackRequiresUserGesture = true
        }

        if (isTvDevice) {
            webView.setInitialScale(100)
            webView.isFocusable = true
            webView.isFocusableInTouchMode = true
            webView.requestFocus()
            webView.setOnKeyListener { _, _, event ->
                handleTvKeyEvent(event)
            }
        }

        webView.addJavascriptInterface(jsBridge, "ClipSATNative")
        webView.webViewClient = LocalAssetWebViewClient(this) { url ->
            val atHome = url == LocalAssetWebViewClient.START_URL_EN || url == LocalAssetWebViewClient.START_URL_AR
            backCallback.isEnabled = !atHome
            if (lastInsetsJs.isNotEmpty()) {
                webView.evaluateJavascript(lastInsetsJs, null)
            }
        }

        ViewCompat.setOnApplyWindowInsetsListener(webView) { _, insets ->
            val sysBars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            val density = resources.displayMetrics.density.coerceAtLeast(1f)
            val topDp = (sysBars.top / density).toInt()
            val rightDp = (sysBars.right / density).toInt()
            val bottomDp = (sysBars.bottom / density).toInt()
            val leftDp = (sysBars.left / density).toInt()
            val imeDp = (ime.bottom / density).toInt()
            lastInsetsJs = "window.__csApplySafeInsets && window.__csApplySafeInsets($topDp,$rightDp,$bottomDp,$leftDp,$imeDp);"
            webView.evaluateJavascript(lastInsetsJs, null)
            insets
        }

        onBackPressedDispatcher.addCallback(this, backCallback)

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            val lang = Locale.getDefault().language
            val startUrl = if (lang == "ar") LocalAssetWebViewClient.START_URL_AR else LocalAssetWebViewClient.START_URL_EN
            webView.loadUrl(startUrl)
        }
    }

    private fun handleTvKeyEvent(event: KeyEvent): Boolean {
        if (!isTvDevice || event.action != KeyEvent.ACTION_DOWN) return false
        val mappedKey = when (event.keyCode) {
            KeyEvent.KEYCODE_DPAD_UP -> "ArrowUp"
            KeyEvent.KEYCODE_DPAD_DOWN -> "ArrowDown"
            KeyEvent.KEYCODE_DPAD_LEFT -> "ArrowLeft"
            KeyEvent.KEYCODE_DPAD_RIGHT -> "ArrowRight"
            KeyEvent.KEYCODE_DPAD_CENTER,
            KeyEvent.KEYCODE_ENTER,
            KeyEvent.KEYCODE_NUMPAD_ENTER -> "Enter"
            else -> null
        }
        if (mappedKey != null) {
            webView.evaluateJavascript("window.__csHandleTvKey && window.__csHandleTvKey('$mappedKey')", null)
            return true
        }
        return false
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (event != null && handleTvKeyEvent(event)) return true
        return super.onKeyDown(keyCode, event)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}
