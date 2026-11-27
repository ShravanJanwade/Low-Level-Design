package dailygrind.board;

import java.util.concurrent.TimeUnit;

/** A display that remembers its latest frame, so another thread can wait for a screen to appear. */
public final class LatestScreen implements Display {
    private static final long PATIENCE_SECONDS = 5;

    private volatile String latest = "";

    @Override
    public void show(String screen) {
        latest = screen;
    }

    public String latest() {
        return latest;
    }

    /** Spins until the board shows a frame that starts with the given title. */
    public void awaitTitle(String title) {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(PATIENCE_SECONDS);
        while (!latest.startsWith(title)) {
            if (System.nanoTime() > deadline) {
                throw new IllegalStateException("The board never showed " + title);
            }
            Thread.onSpinWait();
        }
    }
}
