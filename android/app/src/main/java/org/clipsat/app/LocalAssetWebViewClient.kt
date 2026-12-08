package org.clipsat.app

import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import java.io.ByteArrayInputStream
import java.io.IOException

/**
 * Serves the 100% offline ClipSAT static bundle strictly from assets/www/ under
 * https://appassets.androidplatform.net/ and blocks all external network requests.
 */
class LocalAssetWebViewClient(
    context: Context,
    private val onPageReady: (url: String) -> Unit,
    private val onRendererGone: () -> Unit = {}
) : WebViewClient() {

    private class WwwPathHandler(private val appContext: Context) : WebViewAssetLoader.PathHandler {
        override fun handle(path: String): WebResourceResponse? {
            var clean = path.trimStart('/')
            if (clean.contains("..")) return null
            if (clean.isEmpty()) {
                clean = "index.html"
            } else if (clean.endsWith("/")) {
                clean += "index.html"
            }
            val candidatePaths = if (clean.contains(".")) {
                listOf("www/$clean")
            } else {
                listOf("www/$clean/index.html", "www/$clean.html", "www/$clean")
            }
            for (assetPath in candidatePaths) {
                try {
                    val stream = appContext.assets.open(assetPath)
                    return WebResourceResponse(
                        mimeTypeFor(assetPath),
                        charsetFor(assetPath),
                        200,
                        "OK",
                        RESPONSE_HEADERS,
                        stream
                    )
                } catch (_: IOException) {
                    // Try next candidate resolution
                }
            }
            // Fallback to custom offline 404.html if present
            return try {
                val notFoundStream = appContext.assets.open("www/404.html")
                WebResourceResponse("text/html", "utf-8", 404, "Not Found", emptyMap(), notFoundStream)
            } catch (_: IOException) {
                null
            }
        }

        private fun mimeTypeFor(fileName: String): String {
            return when {
                fileName.endsWith(".html", ignoreCase = true) -> "text/html"
                fileName.endsWith(".js", ignoreCase = true) -> "application/javascript"
                fileName.endsWith(".mjs", ignoreCase = true) -> "application/javascript"
                fileName.endsWith(".css", ignoreCase = true) -> "text/css"
                fileName.endsWith(".json", ignoreCase = true) -> "application/json"
                fileName.endsWith(".woff2", ignoreCase = true) -> "font/woff2"
                fileName.endsWith(".woff", ignoreCase = true) -> "font/woff"
                fileName.endsWith(".svg", ignoreCase = true) -> "image/svg+xml"
                fileName.endsWith(".png", ignoreCase = true) -> "image/png"
                fileName.endsWith(".jpg", ignoreCase = true) || fileName.endsWith(".jpeg", ignoreCase = true) -> "image/jpeg"
                fileName.endsWith(".webp", ignoreCase = true) -> "image/webp"
                else -> "application/octet-stream"
            }
        }

        private fun charsetFor(fileName: String): String? {
            return if (fileName.endsWith(".html", true) ||
                fileName.endsWith(".js", true) ||
                fileName.endsWith(".mjs", true) ||
                fileName.endsWith(".css", true) ||
                fileName.endsWith(".json", true) ||
                fileName.endsWith(".svg", true)
            ) {
                "utf-8"
            } else {
                null
            }
        }
    }

    private val assetLoader: WebViewAssetLoader = WebViewAssetLoader.Builder()
        .setDomain(APP_DOMAIN)
        .addPathHandler("/", WwwPathHandler(context.applicationContext))
        .build()

    override fun shouldInterceptRequest(
        view: WebView?,
        request: WebResourceRequest?
    ): WebResourceResponse? {
        val uri = request?.url ?: return blockedResponse()
        if (!"https".equals(uri.scheme, ignoreCase = true) || !APP_DOMAIN.equals(uri.host, ignoreCase = true)) {
            return blockedResponse()
        }
        return assetLoader.shouldInterceptRequest(uri) ?: blockedResponse()
    }

    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
        val uri = request?.url ?: return true
        if ("https".equals(uri.scheme, ignoreCase = true) && APP_DOMAIN.equals(uri.host, ignoreCase = true)) {
            return false
        }
        // Reject external URLs in offline standalone mode
        return true
    }

    override fun onPageFinished(view: WebView?, url: String?) {
        super.onPageFinished(view, url)
        if (url != null) onPageReady(url)
    }

    override fun onRenderProcessGone(view: WebView?, detail: RenderProcessGoneDetail?): Boolean {
        runCatching { (view?.parent as? ViewGroup)?.removeView(view) }
        Handler(Looper.getMainLooper()).post {
            runCatching { view?.destroy() }
            onRendererGone()
        }
        return true
    }

    private fun blockedResponse(): WebResourceResponse {
        return WebResourceResponse(
            "text/plain",
            "utf-8",
            403,
            "Offline Mode",
            emptyMap(),
            ByteArrayInputStream(ByteArray(0))
        )
    }

    companion object {
        const val APP_DOMAIN = "appassets.androidplatform.net"
        const val START_URL_EN = "https://$APP_DOMAIN/"
        const val START_URL_AR = "https://$APP_DOMAIN/ar/"
        private val RESPONSE_HEADERS = mapOf(
            "Access-Control-Allow-Origin" to "https://$APP_DOMAIN"
        )
    }
}
