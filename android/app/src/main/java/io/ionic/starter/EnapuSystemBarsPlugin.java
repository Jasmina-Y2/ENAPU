package io.ionic.starter;

import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "EnapuSystemBars")
public class EnapuSystemBarsPlugin extends Plugin {

    @PluginMethod
    public void setBarTheme(final PluginCall call) {
        final boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", false));
        final int barColor = Color.parseColor(dark ? "#0f172a" : "#ffffff");

        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            View decorView = window.getDecorView();

            decorView.setBackgroundColor(barColor);

            WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decorView);
            controller.setAppearanceLightStatusBars(!dark);
            controller.setAppearanceLightNavigationBars(!dark);

            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
                window.setStatusBarColor(barColor);
                window.setNavigationBarColor(barColor);
            }

            call.resolve();
        });
    }
}
