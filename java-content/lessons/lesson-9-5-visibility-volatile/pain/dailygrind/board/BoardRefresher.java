package dailygrind.board;

import java.util.Objects;

/** Redraws the pickup board on its own thread until stop() is called. */
public final class BoardRefresher implements Runnable {
    private static final long REFRESH_MILLIS = 20;

    private final Display display;
    private final BoardSettings settings;
    private boolean running = true;

    public BoardRefresher(Display display, BoardSettings settings) {
        this.display = Objects.requireNonNull(display, "display");
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** The board thread's loop: draw a frame, rest a moment, check the flag. */
    @Override
    public void run() {
        while (running) {
            display.show(settings.getTitle() + " (up to " + settings.getMaxOrders() + " orders)");
            rest();
        }
    }

    /** Called from another thread at closing time. */
    public void stop() {
        running = false;
    }

    private static void rest() {
        try {
            Thread.sleep(REFRESH_MILLIS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
