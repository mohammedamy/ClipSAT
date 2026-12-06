package org.clipsat.app

import android.app.Activity
import android.app.ActivityManager
import android.app.UiModeManager
import android.content.Context
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.os.Build
import android.print.PrintAttributes
import android.print.PrintManager
import android.view.HapticFeedbackConstants
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONObject

class ClipSATJsBridge(
    private val activity: Activity,
    private val webView: WebView,
    private val onCanInterceptBackChanged: (Boolean) -> Unit
) {
    private var printWebView: WebView? = null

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
        val p = computeDeviceProfile()
        return JSONObject()
            .put("formFactor", p.formFactor)
            .put("lowRam", p.lowRam)
            .put("isTv", p.isTv)
            .put("isTablet", p.isTablet)
            .put("hasTouch", p.hasTouch)
            .put("apiLevel", Build.VERSION.SDK_INT)
            .toString()
    }

    @JavascriptInterface
    fun hapticTick(kind: String?) {
        val p = computeDeviceProfile()
        if (p.isTv || !p.hasTouch) return
        activity.runOnUiThread {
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

    @JavascriptInterface
    fun printCurrentPage(jobName: String?) {
        val p = computeDeviceProfile()
        if (p.isTv) return
        val safeTitle = sanitizeJobName(jobName)
        activity.runOnUiThread {
            val printManager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return@runOnUiThread
            val adapter = webView.createPrintDocumentAdapter(safeTitle)
            printManager.print(safeTitle, adapter, PrintAttributes.Builder().build())
        }
    }

    @JavascriptInterface
    fun printHtmlDocument(jobName: String?, htmlContent: String?) {
        val p = computeDeviceProfile()
        if (p.isTv || htmlContent.isNullOrBlank()) return
        val safeTitle = sanitizeJobName(jobName)
        activity.runOnUiThread {
            val offscreen = WebView(activity)
            offscreen.settings.javaScriptEnabled = false
            offscreen.settings.allowFileAccess = false
            offscreen.settings.allowContentAccess = false
            offscreen.webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    val printManager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return
                    val adapter = offscreen.createPrintDocumentAdapter(safeTitle)
                    printManager.print(safeTitle, adapter, PrintAttributes.Builder().build())
                    printWebView = null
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

    @JavascriptInterface
    fun setCanInterceptBack(enabled: Boolean) {
        activity.runOnUiThread {
            onCanInterceptBackChanged(enabled)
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
