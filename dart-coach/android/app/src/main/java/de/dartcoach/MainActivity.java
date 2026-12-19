package de.dartcoach;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Locale;

/**
 * Zeigt den Dart-Coach (assets/index.html) im Vollbild. Läuft komplett offline.
 * Die Android-WebView kann weder vorlesen noch Sprache erkennen. Deshalb gibt es die
 * JavaScript-Brücke "AndroidSpeech": Vorlesen über TextToSpeech (Deutsch), Spracheingabe über
 * den Spracheingabe-Dialog des Systems, Teilen der Datensicherung über das Teilen-Menü.
 */
public class MainActivity extends Activity {
    private static final int REQ_SPEECH = 42;
    private static final int REQ_KAMERA = 43;
    private PermissionRequest wartendeAnfrage;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Während der App läuft, bleibt der Bildschirm an (man steht ja am Board)
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(Locale.GERMANY);
                ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0d1512"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // Spieler, Spiele, Statistik in localStorage
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bruecke(), "AndroidSpeech");
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            // Kamera für den Kamera-Test: erst die Android-Erlaubnis holen, dann der Web-App geben
            @Override
            public void onPermissionRequest(PermissionRequest anfrage) {
                runOnUiThread(() -> {
                    boolean nurKamera = true;
                    for (String r : anfrage.getResources()) if (!PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) nurKamera = false;
                    if (!nurKamera) { anfrage.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        anfrage.grant(anfrage.getResources());
                    } else {
                        wartendeAnfrage = anfrage;
                        requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_KAMERA);
                    }
                });
            }
        });
        setContentView(web);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("file:///android_asset/index.html");
    }

    private void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }

    private static String quote(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c == '\n') b.append("\\n");
            else if (c < 0x20 || c == 0x2028 || c == 0x2029) b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }

    /** Wird von sprache.js und app.js aufgerufen. */
    private class Bruecke {
        @JavascriptInterface
        public void speak(String text, float rate, String lang) {
            if (!ttsReady) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Deutsche Sprachausgabe fehlt – bitte in den Android-Einstellungen (Text-in-Sprache) installieren.", Toast.LENGTH_LONG).show());
                return;
            }
            tts.setSpeechRate(rate);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "dc");
        }

        @JavascriptInterface
        public void stop() { if (tts != null) tts.stop(); }

        @JavascriptInterface
        public boolean canListen() {
            return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).resolveActivity(getPackageManager()) != null;
        }

        @JavascriptInterface
        public void listen(String lang) {
            runOnUiThread(() -> {
                if (tts != null) tts.stop();
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
                i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Würfe ansagen, z. B. „Triple 20, 20, 5“");
                try { startActivityForResult(i, REQ_SPEECH); }
                catch (ActivityNotFoundException e) { js("window.__sttEnd && window.__sttEnd()"); }
            });
        }

        /** Foto vom Board speichern (Ordner „Bilder/Dart-Coach“), damit man es weitergeben kann. */
        @JavascriptInterface
        public void bildSpeichern(String name, String base64) {
            try {
                byte[] daten = Base64.decode(base64, Base64.DEFAULT);
                String ort;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Images.Media.DISPLAY_NAME, name);
                    v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Dart-Coach");
                    Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    try (OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(daten); }
                    ort = "Bilder/Dart-Coach";
                } else {
                    File ordner = new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "Dart-Coach");
                    ordner.mkdirs();
                    File f = new File(ordner, name);
                    try (FileOutputStream out = new FileOutputStream(f)) { out.write(daten); }
                    ort = f.getAbsolutePath();
                }
                final String text = "Foto gespeichert: " + ort;
                runOnUiThread(() -> Toast.makeText(MainActivity.this, text, Toast.LENGTH_LONG).show());
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Foto konnte nicht gespeichert werden", Toast.LENGTH_LONG).show());
            }
        }

        @JavascriptInterface
        public void share(String text) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_SUBJECT, "Dart-Coach Sicherung");
                i.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, "Sicherung teilen"));
            });
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_SPEECH) return;
        String text = "";
        if (resultCode == RESULT_OK && data != null) {
            ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (r != null && !r.isEmpty()) text = r.get(0);
        }
        js("window.__sttResult && window.__sttResult(" + quote(text) + "); window.__sttEnd && window.__sttEnd();");
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode != REQ_KAMERA || wartendeAnfrage == null) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) wartendeAnfrage.grant(wartendeAnfrage.getResources());
        else wartendeAnfrage.deny();
        wartendeAnfrage = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() { super.onPause(); if (tts != null) tts.stop(); }

    @Override
    protected void onDestroy() { if (tts != null) tts.shutdown(); super.onDestroy(); }

    /** Zurück-Taste: erst innerhalb der App zurück, auf der Startseite die App schließen. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.appBack ? window.appBack() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }
}
