package org.clipsat.app

import android.app.Activity
import android.app.ActivityManager
import android.app.UiModeManager
import android.content.Context
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.print.PrintAttributes
import android.print.PrintManager
import android.view.HapticFeedbackConstants
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONObject

class ClipSATJsBridge(
    private val activity: Activity,
    private val webView: WebView,
    private val onCanInterceptBackChanged: (Boolean) -> Unit,
    private val onImmersiveModeChanged: (Boolean) -> Unit = {}
) {
    private var printWebView: WebView? = null
    @Volatile
    private var cachedProfile: DeviceProfile = computeDeviceProfile()

    fun refreshDeviceProfile(): DeviceProfile {
        val updated = runCatching { computeDeviceProfile() }.getOrDefault(cachedProfile)
        cachedProfile = updated
        return updated
    }

    fun computeDeviceProfile(): DeviceProfile {
        val res = activity.resources
        val cfg = res.configuration
        val uiModeMgr = activity.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
        val isTvMode = uiModeMgr?.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION ||
            activity.packageManager.hasSystemFeature(PackageManager.FEATURE_LEANBACK)
        val hasTouch = activity.packageManager.hasSystemFeature(PackageManager.FEATURE_TOUCHSCREEN)
        val isTablet = !isTvMode && cfg.smallestScreenWidthDp >= 600
        val am = activity.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        val isLowRam = am?.isLowRamDevice == true
        val formFactor = when {
            isTvMode -> "tv"
            isTablet -> "tablet"
            else -> "mobile"
        }
        return DeviceProfile(formFactor, isLowRam, isTvMode, isTablet, hasTouch)
    }

    @JavascriptInterface
    fun getDeviceProfileJson(): String {
        val p = cachedProfile
        return runCatching {
            JSONObject()
                .put("formFactor", p.formFactor)
                .put("lowRam", p.lowRam)
                .put("isTv", p.isTv)
                .put("isTablet", p.isTablet)
                .put("hasTouch", p.hasTouch)
                .put("apiLevel", Build.VERSION.SDK_INT)
                .toString()
        }.getOrDefault("""{"formFactor":"mobile","lowRam":false,"isTv":false,"isTablet":false,"hasTouch":true}""")
    }

    @JavascriptInterface
    fun hapticTick(kind: String?) {
        val p = cachedProfile
        if (p.isTv || !p.hasTouch) return
        runCatching {
            activity.runOnUiThread {
                if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
                runCatching {
                    val constant = when (kind) {
                        "success" -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                            HapticFeedbackConstants.CONFIRM
                        } else {
                            HapticFeedbackConstants.VIRTUAL_KEY
                        }
                        "heavy" -> HapticFeedbackConstants.LONG_PRESS
                        else -> HapticFeedbackConstants.CLOCK_TICK
                    }
                    webView.performHapticFeedback(constant)
                }
            }
        }
    }

    @JavascriptInterface
    fun printCurrentPage(jobName: String?) {
        val p = cachedProfile
        if (p.isTv) return
        val safeTitle = sanitizeJobName(jobName)
        runCatching {
            activity.runOnUiThread {
                if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
                runCatching {
                    val printManager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return@runOnUiThread
                    val adapter = webView.createPrintDocumentAdapter(safeTitle)
                    printManager.print(safeTitle, adapter, PrintAttributes.Builder().build())
                }
            }
        }
    }

    @JavascriptInterface
    fun printHtmlDocument(jobName: String?, htmlContent: String?) {
        val p = cachedProfile
        if (p.isTv || htmlContent.isNullOrBlank()) return
        val safeTitle = sanitizeJobName(jobName)
        runCatching {
            activity.runOnUiThread {
                if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
                runCatching {
                    val offscreen = WebView(activity)
                    offscreen.settings.javaScriptEnabled = false
                    offscreen.settings.allowFileAccess = false
                    offscreen.settings.allowContentAccess = false
                    offscreen.webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView?, url: String?) {
                            if (activity.isFinishing || activity.isDestroyed) return
                            runCatching {
                                val printManager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return
                                val adapter = offscreen.createPrintDocumentAdapter(safeTitle)
                                printManager.print(safeTitle, adapter, PrintAttributes.Builder().build())
                            }
                            if (printWebView === offscreen) printWebView = null
                        }

                        override fun onRenderProcessGone(
                            view: WebView?,
                            detail: RenderProcessGoneDetail?
                        ): Boolean {
                            runCatching { (view?.parent as? ViewGroup)?.removeView(view) }
                            Handler(Looper.getMainLooper()).post {
                                runCatching { view?.destroy() }
                                if (printWebView === view) printWebView = null
                            }
                            return true
                        }
                    }
                    printWebView = offscreen
                    offscreen.loadDataWithBaseURL(
                        "https://${LocalAssetWebViewClient.APP_DOMAIN}/",
                        htmlContent,
                        "text/html",
                        "utf-8",
                        null
                    )
                }
            }
        }
    }

    @JavascriptInterface
    fun setCanInterceptBack(enabled: Boolean) {
        runCatching {
            activity.runOnUiThread {
                if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
                runCatching { onCanInterceptBackChanged(enabled) }
            }
        }
    }

    @JavascriptInterface
    fun setImmersiveMode(enabled: Boolean) {
        runCatching {
            activity.runOnUiThread {
                if (activity.isFinishing || activity.isDestroyed) return@runOnUiThread
                runCatching { onImmersiveModeChanged(enabled) }
            }
        }
    }

    private fun sanitizeJobName(raw: String?): String {
        val cleaned = (raw ?: "ClipSAT Worksheet").replace(Regex("[\\r\\n]"), " ").trim()
        return if (cleaned.isEmpty()) "ClipSAT Worksheet" else cleaned.take(64)
    }

    data class DeviceProfile(
        val formFactor: String,
        val lowRam: Boolean,
        val isTv: Boolean,
        val isTablet: Boolean,
        val hasTouch: Boolean
    )
}
