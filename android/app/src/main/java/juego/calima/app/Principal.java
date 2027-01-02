package juego.calima.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Rect;
import android.media.AudioManager;
import android.net.Uri;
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

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/** Muestra el juego, que va dentro de la aplicación, a pantalla completa. No usa Internet: si hay una versión nueva lo dice Google Play, que es quien la descarga. */
public class Principal extends Activity {
    private static final String INICIO = "https://appassets.androidplatform.net/assets/index.html";
    private static final String CASA = "https://appassets.androidplatform.net";
    private static final int GUARDAR = 71, ABRIR = 72; // de qué vuelve quien estaba eligiendo un archivo
    private static final long CADA = 8000; // milisegundos entre una toma de temperatura y otra
    private WebView vista;
    private PowerManager energia;
    private boolean contenido;
    private JavaScriptReplyProxy respuesta; // a quién se le contesta lo último que pidió el juego
    private AppUpdateManager tienda;
    private String porGuardar;
    private int tope;
    private String fluidez = "60"; // la que tiene puesta el juego; esta es la de serie
    private final Handler reloj = new Handler(Looper.getMainLooper());
    private final Runnable termometro = this::tomarTemperatura;

    @Override
    @SuppressLint("SetJavaScriptEnabled") // solo se cargan los archivos propios de la aplicación
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(AudioManager.STREAM_MUSIC); // los botones de volumen mandan sobre el juego
        energia = getSystemService(PowerManager.class);
        tienda = AppUpdateManagerFactory.create(this);
        pedirPantalla();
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
        tenderPuente();
        vista.loadUrl(INICIO);
    }

    /** El juego pide desde aquí lo que el navegador no puede hacer dentro de una aplicación: guardar un archivo, abrirlo y compartir un texto. Solo lo oye la página del propio juego */
    @SuppressLint("RequiresFeature")
    private void tenderPuente() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        WebViewCompat.addWebMessageListener(vista, "calimaApp", Collections.singleton(CASA), (v, mensaje, origen, principal, r) -> {
            if (!principal || mensaje.getData() == null) return;
            try {
                JSONObject q = new JSONObject(mensaje.getData());
                String que = q.optString("que");
                if ("version".equals(que)) { // estas dos tardan: llevan su propia respuesta, para no cruzarse con las demás
                    mirarVersion(r);
                    return;
                }
                if ("actualizar".equals(que)) {
                    actualizar(r);
                    return;
                }
                respuesta = r;
                atender(q);
            } catch (JSONException | ActivityNotFoundException e) {
                contestar(false, null);
            }
        });
    }

    /** Pregunta a Google Play si hay una versión más nueva. Si el juego no se instaló desde allí o no hay conexión, no la hay */
    private void mirarVersion(JavaScriptReplyProxy r) {
        tienda.getAppUpdateInfo()
                .addOnSuccessListener(i -> decir(r, "version", i.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE, i.availableVersionCode()))
                .addOnFailureListener(e -> decir(r, "version", false, 0));
    }

    /** Abre la pantalla de Google Play que descarga e instala la versión nueva. Si no se puede desde aquí, abre la ficha del juego en la tienda */
    private void actualizar(JavaScriptReplyProxy r) {
        tienda.getAppUpdateInfo().addOnSuccessListener(i -> {
            if (isFinishing() || isDestroyed()) return;
            if (i.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE && i.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) lanzar(i);
            else if (!abrirTienda()) {
                decir(r, "actualizar", false, 0);
                return;
            }
            decir(r, "actualizar", true, 0);
        }).addOnFailureListener(e -> decir(r, "actualizar", abrirTienda(), 0));
    }

    private void lanzar(AppUpdateInfo i) {
        tienda.startUpdateFlow(i, this, AppUpdateOptions.defaultOptions(AppUpdateType.IMMEDIATE));
    }

    private boolean abrirTienda() {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + getPackageName())).setPackage("com.android.vending"));
            return true;
        } catch (ActivityNotFoundException e) {
            return false;
        }
    }

    @SuppressLint("RequiresFeature")
    private void decir(JavaScriptReplyProxy r, String de, boolean bien, int codigo) {
        if (isFinishing() || isDestroyed()) return; // la página ya no está
        try {
            r.postMessage(new JSONObject().put("de", de).put("ok", bien).put("codigo", codigo).toString());
        } catch (JSONException imposible) {
            r.postMessage("{\"ok\":false,\"de\":\"" + de + "\"}");
        }
    }

    @SuppressWarnings("deprecation") // Activity a secas: no hace falta otra biblioteca para esto
    private void atender(JSONObject q) throws JSONException {
        switch (q.getString("que")) {
            case "guardar":
                porGuardar = q.getString("texto");
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, q.getString("nombre")), GUARDAR);
                break;
            case "abrir":
                tope = q.getInt("tope");
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ABRIR);
                break;
            case "compartir":
                startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain")
                        .putExtra(Intent.EXTRA_SUBJECT, q.getString("titulo")).putExtra(Intent.EXTRA_TEXT, q.getString("texto")), q.getString("titulo")));
                contestar(true, null);
                break;
            default:
                contestar(false, null);
        }
    }

    @SuppressLint("RequiresFeature")
    private void contestar(boolean bien, JSONObject mas) {
        if (respuesta == null) return;
        try {
            respuesta.postMessage((mas == null ? new JSONObject() : mas).put("ok", bien).toString());
        } catch (JSONException e) {
            respuesta.postMessage("{\"ok\":false}");
        }
        respuesta = null;
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int que, int como, Intent datos) {
        super.onActivityResult(que, como, datos);
        if (que != GUARDAR && que != ABRIR) return;
        Uri donde = como == RESULT_OK && datos != null ? datos.getData() : null;
        String texto = porGuardar;
        porGuardar = null;
        if (donde == null) { // se ha echado atrás
            contestar(false, null);
            return;
        }
        try {
            JSONObject mas = new JSONObject();
            if (que == GUARDAR) {
                if (texto == null) throw new IOException("nada que guardar");
                try (OutputStream s = getContentResolver().openOutputStream(donde, "wt")) {
                    if (s == null) throw new IOException("sin archivo");
                    s.write(texto.getBytes(StandardCharsets.UTF_8));
                }
            } else {
                mas.put("texto", leer(donde));
            }
            contestar(true, mas);
        } catch (IOException | JSONException | SecurityException e) {
            try {
                contestar(false, new JSONObject().put("mal", true));
            } catch (JSONException imposible) {
                contestar(false, null);
            }
        }
    }

    /** Lee un archivo pequeño. Si pasa del tope, no es una copia de la partida y no se sigue leyendo */
    private String leer(Uri donde) throws IOException {
        try (InputStream e = getContentResolver().openInputStream(donde)) {
            if (e == null) throw new IOException("sin archivo");
            ByteArrayOutputStream todo = new ByteArrayOutputStream();
            byte[] trozo = new byte[8192];
            int n;
            while ((n = e.read(trozo)) > 0) {
                todo.write(trozo, 0, n);
                if (todo.size() > tope * 4L) return "?";
            }
            return new String(todo.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    /** Busca una pantalla en la que las imágenes elegidas se repartan por igual. Con 60, 40 o yendo justo («lenta»), 120 Hz: salen 60 o 40, y una imagen tardía espera la mitad que a 60 Hz. Con lo demás, 90 o 144 Hz, que dan 45-50 */
    private void pedirPantalla() {
        Display d = getWindowManager().getDefaultDisplay();
        Display.Mode ahora = d.getMode(), mejor = null;
        int notaMejor = 0;
        for (Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() != ahora.getPhysicalWidth() || m.getPhysicalHeight() != ahora.getPhysicalHeight()) continue;
            int hz = Math.round(m.getRefreshRate()), sesenta = "60".equals(fluidez) ? 1 : 0;
            int nota = hz == 120 && !"nitida".equals(fluidez) ? 5 : hz == 60 && sesenta == 1 ? 4 : hz == 90 ? 3 : hz == 144 ? 2 : hz == 60 ? 1 : 0; // a 90 la pantalla gasta menos que a 144
            if (nota > notaMejor) {
                notaMejor = nota;
                mejor = m;
            }
        }
        if (mejor == null) return; // sin ninguno de esos modos, se queda como está
        WindowManager.LayoutParams p = getWindow().getAttributes();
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
        // El juego decide en qué nivel se queda (baja despacio) y aquí se pone el ritmo del sistema a juego
        vista.evaluateJavascript("globalThis.calimaCalor ? calimaCalor(" + calor + ") : 0", r -> {
            boolean contener = ("2".equals(r) || "3".equals(r) || "4".equals(r)) && energia != null && energia.isSustainedPerformanceModeSupported();
            if (contener != contenido) {
                contenido = contener;
                getWindow().setSustainedPerformanceMode(contener);
            }
        });
        vista.evaluateJavascript("globalThis.calimaFluidez ? calimaFluidez() : ''", r -> {
            String f = r == null ? "" : r.replace("\"", "");
            if (f.isEmpty() || "null".equals(f) || f.equals(fluidez)) return;
            fluidez = f;
            pedirPantalla();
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
        // Una actualización que se empezó y se quedó a medias sigue donde estaba
        tienda.getAppUpdateInfo().addOnSuccessListener(i -> {
            if (!isFinishing() && !isDestroyed() && i.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) lanzar(i);
        });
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
