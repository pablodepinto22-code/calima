package juego.calima.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Rect;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.view.Display;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import java.util.Collections;

/** Muestra el juego, que va dentro de la aplicación, a pantalla completa. No usa Internet. */
public class Principal extends Activity {
    private static final String INICIO = "https://appassets.androidplatform.net/assets/index.html";
    private static final long CADA = 8000; // milisegundos entre una toma de temperatura y otra
    private WebView vista;
    private PowerManager energia;
    private boolean contenido, rapida;
    private final Handler reloj = new Handler(Looper.getMainLooper());
    private final Runnable termometro = this::tomarTemperatura;

    @Override
    @SuppressLint("SetJavaScriptEnabled") // solo se cargan los archivos propios de la aplicación
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(AudioManager.STREAM_MUSIC); // los botones de volumen mandan sobre el juego
        energia = getSystemService(PowerManager.class);
        pedirPantalla(60f);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        WebViewAssetLoader archivos = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        vista = new WebView(this);
        vista.setBackgroundColor(0xFF10191D);
        vista.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings a = vista.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setTextZoom(100);
        vista.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return archivos.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"appassets.androidplatform.net".equals(r.getUrl().getHost());
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                recreate(); // el sistema cerró el motor por falta de memoria: se vuelve a empezar
                return true;
            }
        });
        // El joystick y los botones llegan a los bordes: el gesto «atrás» del sistema no debe quedarse con esos dedos
        if (Build.VERSION.SDK_INT >= 29) {
            vista.addOnLayoutChangeListener((v, x0, y0, x1, y1, a0, b0, a1, b1) ->
                    v.setSystemGestureExclusionRects(Collections.singletonList(new Rect(0, 0, x1 - x0, y1 - y0))));
        }
        setContentView(vista);
        vista.loadUrl(INICIO);
    }

    /** El juego va a 60 imágenes: refrescar la pantalla a 120 o 144 solo gasta batería. Con el móvil caliente va a 40, y a 120 Hz cada imagen dura tres refrescos justos */
    private void pedirPantalla(float hz) {
        Display d = getWindowManager().getDefaultDisplay();
        Display.Mode ahora = d.getMode(), mejor = null;
        for (Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() != ahora.getPhysicalWidth() || m.getPhysicalHeight() != ahora.getPhysicalHeight() || m.getRefreshRate() < hz - 1f) continue;
            if (mejor == null || m.getRefreshRate() < mejor.getRefreshRate()) mejor = m;
        }
        WindowManager.LayoutParams p = getWindow().getAttributes();
        if (mejor == null || hz > 60f && mejor.getRefreshRate() > hz + 1f) return; // sin ese modo, se queda como está
        p.preferredRefreshRate = mejor.getRefreshRate();
        p.preferredDisplayModeId = mejor.getModeId();
        getWindow().setAttributes(p);
    }

    /** Le cuenta al juego lo caliente que está el móvil, de 0 a 4, para que afloje antes de que lo haga el sistema */
    private void tomarTemperatura() {
        int calor = 0;
        if (energia != null && Build.VERSION.SDK_INT >= 29) {
            int estado = energia.getCurrentThermalStatus(); // 1 leve, 2 moderado, 3 o más: el sistema ya está frenando
            calor = estado >= 3 ? 4 : estado == 2 ? 3 : estado;
            if (Build.VERSION.SDK_INT >= 30) {
                float cerca = energia.getThermalHeadroom(20); // 1: a punto de frenarse
                if (cerca >= .97f) calor = 4;
                else if (cerca >= .89f) calor = Math.max(calor, 3);
                else if (cerca >= .80f) calor = Math.max(calor, 2);
                else if (cerca >= .70f) calor = Math.max(calor, 1);
            }
        }
        // El juego decide en qué nivel se queda (baja despacio) y aquí se ponen la pantalla y el ritmo del sistema a juego
        vista.evaluateJavascript("globalThis.calimaCalor ? calimaCalor(" + calor + ") : 0", r -> {
            boolean caliente = "3".equals(r), contener = (caliente || "4".equals(r)) && energia != null && energia.isSustainedPerformanceModeSupported();
            if (caliente != rapida) {
                rapida = caliente;
                pedirPantalla(caliente ? 120f : 60f);
            }
            if (contener != contenido) {
                contenido = contener;
                getWindow().setSustainedPerformanceMode(contener);
            }
        });
        reloj.postDelayed(termometro, CADA);
    }

    private void ocultarBarras() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean tiene) {
        super.onWindowFocusChanged(tiene);
        if (tiene) ocultarBarras();
    }

    @Override
    protected void onPause() {
        reloj.removeCallbacks(termometro);
        vista.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        vista.onResume();
        reloj.postDelayed(termometro, CADA);
    }

    @Override
    @SuppressWarnings("deprecation")
    @SuppressLint("GestureBackNavigation") // el juego decide: pausa, menú o salir
    public void onBackPressed() {
        vista.evaluateJavascript("globalThis.calimaAtras ? calimaAtras() : false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        reloj.removeCallbacks(termometro);
        vista.destroy();
        super.onDestroy();
    }
}
