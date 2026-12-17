# Enable R8 class repackaging & access modification (Play Console R8 optimization checks)
-repackageclasses
-allowaccessmodification

# Keep ClipSAT Activity, WebViewClient, and JavascriptInterface bridge intact under R8 fullMode
-keep public class org.clipsat.app.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes *Annotation*,JavascriptInterface,Signature,InnerClasses,EnclosingMethod
