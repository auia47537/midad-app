# Keep JavaScript interface methods callable from WebView
-keepclassmembers class app.midad.workspace.MainActivity$MidadBridge {
    @android.webkit.JavascriptInterface <methods>;
}
