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
import java.io.FilterInputStream
import java.io.IOException
import java.io.InputStream

/**
 * Serves the 100% offline ClipSAT static bundle strictly from assets/www/ under
 * https://appassets.androidplatform.net/ and blocks all external network requests.
 */
class LocalAssetWebViewClient(
    context: Context,
    private val onPageReady: (url: String) -> Unit,
    private val onRendererGone: () -> Unit = {}
) : WebViewClient() {

    private class BoundedInputStream(
        input: InputStream,
        private var remaining: Long
    ) : FilterInputStream(input) {
        override fun read(): Int {
            if (remaining <= 0L) return -1
            val b = super.read()
            if (b >= 0) remaining--
            return b
        }

        override fun read(b: ByteArray, off: Int, len: Int): Int {
            if (remaining <= 0L) return -1
            val toRead = minOf(len.toLong(), remaining).toInt()
            val n = super.read(b, off, toRead)
            if (n > 0) remaining -= n
            return n
        }
    }

    private class WwwPathHandler(private val appContext: Context) : WebViewAssetLoader.PathHandler {
        override fun handle(path: String): WebResourceResponse? {
            return handleWithHeaders(path, emptyMap())
        }

        fun handleWithHeaders(path: String, requestHeaders: Map<String, String>): WebResourceResponse? {
            var clean = path.trimStart('/')
            if (clean.contains("..")) return null
            if (clean.isEmpty()) {
                clean = "index.html"
            } else if (clean.endsWith("/")) {
                clean += "index.html"
            }
            val candidatePaths = if (clean.endsWith(".mp3", ignoreCase = true)) {
                listOf("www/$clean", "www/${clean.dropLast(4)}.m4a")
            } else if (clean.contains(".")) {
                listOf("www/$clean")
            } else {
                listOf("www/$clean/index.html", "www/$clean.html", "www/$clean")
            }
            val rangeHeader = requestHeaders.entries
                .firstOrNull { it.key.equals("Range", ignoreCase = true) }
                ?.value
                ?.trim()

            for (assetPath in candidatePaths) {
                val mime = mimeTypeFor(assetPath)
                val charset = charsetFor(assetPath)
                if (isAudioAsset(assetPath) || !rangeHeader.isNullOrEmpty()) {
                    val ranged = tryServeWithFd(assetPath, mime, charset, rangeHeader)
                    if (ranged != null) return ranged
                }
                try {
                    val stream = appContext.assets.open(assetPath)
                    val headers = if (isAudioAsset(assetPath)) {
                        RESPONSE_HEADERS + mapOf("Accept-Ranges" to "bytes")
                    } else {
                        RESPONSE_HEADERS
                    }
                    return WebResourceResponse(
                        mime,
                        charset,
                        200,
                        "OK",
                        headers,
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

        private fun tryServeWithFd(
            assetPath: String,
            mime: String,
            charset: String?,
            rangeHeader: String?
        ): WebResourceResponse? {
            return try {
                val afd = appContext.assets.openFd(assetPath)
                val totalLength = afd.length
                if (totalLength <= 0L) {
                    afd.close()
                    return null
                }
                if (!rangeHeader.isNullOrEmpty()) {
                    val match = RANGE_REGEX.matchEntire(rangeHeader)
                    if (match != null) {
                        val startStr = match.groupValues[1]
                        val endStr = match.groupValues[2]
                        var start: Long
                        var end: Long
                        if (startStr.isEmpty() && endStr.isNotEmpty()) {
                            val suffix = endStr.toLongOrNull() ?: 0L
                            start = maxOf(0L, totalLength - suffix)
                            end = totalLength - 1L
                        } else {
                            start = startStr.toLongOrNull() ?: 0L
                            end = if (endStr.isNotEmpty()) {
                                minOf(endStr.toLongOrNull() ?: (totalLength - 1L), totalLength - 1L)
                            } else {
                                totalLength - 1L
                            }
                        }
                        if (start < 0L || start >= totalLength || end < start) {
                            afd.close()
                            return WebResourceResponse(
                                mime,
                                null,
                                416,
                                "Range Not Satisfiable",
                                RESPONSE_HEADERS + mapOf(
                                    "Accept-Ranges" to "bytes",
                                    "Content-Range" to "bytes */$totalLength"
                                ),
                                ByteArrayInputStream(ByteArray(0))
                            )
                        }
                        val rawStream = afd.createInputStream()
                        skipExact(rawStream, start)
                        val sliceLength = end - start + 1L
                        val headers = RESPONSE_HEADERS + mapOf(
                            "Accept-Ranges" to "bytes",
                            "Content-Range" to "bytes $start-$end/$totalLength",
                            "Content-Length" to sliceLength.toString()
                        )
                        return WebResourceResponse(
                            mime,
                            null,
                            206,
                            "Partial Content",
                            headers,
                            BoundedInputStream(rawStream, sliceLength)
                        )
                    }
                }
                val headers = RESPONSE_HEADERS + mapOf(
                    "Accept-Ranges" to "bytes",
                    "Content-Length" to totalLength.toString()
                )
                WebResourceResponse(
                    mime,
                    charset,
                    200,
                    "OK",
                    headers,
                    afd.createInputStream()
                )
            } catch (_: IOException) {
                null
            }
        }

        private fun skipExact(stream: InputStream, bytesToSkip: Long) {
            var remaining = bytesToSkip
            val scratch = ByteArray(4096)
            while (remaining > 0L) {
                val skipped = stream.skip(remaining)
                if (skipped > 0L) {
                    remaining -= skipped
                } else {
                    val read = stream.read(scratch, 0, minOf(scratch.size.toLong(), remaining).toInt())
                    if (read < 0) break
                    remaining -= read
                }
            }
        }

        private fun isAudioAsset(fileName: String): Boolean {
            return fileName.endsWith(".mp3", ignoreCase = true) ||
                fileName.endsWith(".m4a", ignoreCase = true) ||
                fileName.endsWith(".ogg", ignoreCase = true) ||
                fileName.endsWith(".opus", ignoreCase = true) ||
                fileName.endsWith(".wav", ignoreCase = true) ||
                fileName.endsWith(".webm", ignoreCase = true)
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
                fileName.endsWith(".mp3", ignoreCase = true) -> "audio/mpeg"
                fileName.endsWith(".m4a", ignoreCase = true) -> "audio/mp4"
                fileName.endsWith(".ogg", ignoreCase = true) || fileName.endsWith(".opus", ignoreCase = true) -> "audio/ogg"
                fileName.endsWith(".wav", ignoreCase = true) -> "audio/wav"
                fileName.endsWith(".webm", ignoreCase = true) -> "audio/webm"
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

    private val wwwHandler = WwwPathHandler(context.applicationContext)

    private val assetLoader: WebViewAssetLoader = WebViewAssetLoader.Builder()
        .setDomain(APP_DOMAIN)
        .addPathHandler("/", wwwHandler)
        .build()

    override fun shouldInterceptRequest(
        view: WebView?,
        request: WebResourceRequest?
    ): WebResourceResponse? {
        val uri = request?.url ?: return blockedResponse()
        if (!"https".equals(uri.scheme, ignoreCase = true) || !APP_DOMAIN.equals(uri.host, ignoreCase = true)) {
            return blockedResponse()
        }
        val headers = request.requestHeaders ?: emptyMap()
        if (headers.keys.any { it.equals("Range", ignoreCase = true) } ||
            uri.path?.let { p ->
                p.endsWith(".mp3", true) || p.endsWith(".m4a", true) ||
                    p.endsWith(".ogg", true) || p.endsWith(".opus", true) ||
                    p.endsWith(".wav", true) || p.endsWith(".webm", true)
            } == true
        ) {
            return wwwHandler.handleWithHeaders(uri.path ?: "/", headers) ?: blockedResponse()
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
        private val RANGE_REGEX = Regex("^bytes=(\\d*)-(\\d*)$", RegexOption.IGNORE_CASE)
        private val RESPONSE_HEADERS = mapOf(
            "Access-Control-Allow-Origin" to "https://$APP_DOMAIN"
        )
    }
}
