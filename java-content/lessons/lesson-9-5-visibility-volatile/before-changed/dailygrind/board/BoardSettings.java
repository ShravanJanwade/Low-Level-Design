package dailygrind.board;

/**
 * What the pickup board shows. The manager changes each value in place, so every read and write
 * takes this object's lock, and callers lock it around changes that must happen together.
 */
public final class BoardSettings {
    private String title; // guarded by this
    private int maxOrders; // guarded by this

    public BoardSettings(String title, int maxOrders) {
        this.title = title;
        this.maxOrders = maxOrders;
    }

    public synchronized String getTitle() {
        return title;
    }

    public synchronized void setTitle(String title) {
        this.title = title;
    }

    public synchronized int getMaxOrders() {
        return maxOrders;
    }

    public synchronized void setMaxOrders(int maxOrders) {
        this.maxOrders = maxOrders;
    }
}
