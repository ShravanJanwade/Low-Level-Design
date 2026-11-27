package dailygrind.board;

import java.util.Objects;

/** Redraws the pickup board on its own thread until stop() is called from another thread. */
public final class BoardRefresher implements Runnable {
    private final Display display;
    private volatile boolean running = true;
    private volatile BoardSettings settings;

    public BoardRefresher(Display display, BoardSettings settings) {
        this.display = Objects.requireNonNull(display, "display");
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** The board thread's loop: every pass reads the latest flag and the latest settings. */
    @Override
    public void run() {
        while (running) {
            display.show(settings.render());
        }
    }

    /** Called from another thread; the board thread is guaranteed to see this volatile write. */
    public void stop() {
        running = false;
    }

    /** Swaps in a whole new settings object, so the board never shows half of a change. */
    public void apply(BoardSettings newSettings) {
        settings = Objects.requireNonNull(newSettings, "newSettings");
    }
}
