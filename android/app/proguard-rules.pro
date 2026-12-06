# Keep JavascriptInterface methods exposed to standalone offline WebView
-keepclassmembers class org.clipsat.app.ClipSATJsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes *Annotation*
