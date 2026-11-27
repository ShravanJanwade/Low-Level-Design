package dailygrind.board;

/** What the pickup board shows. The manager changes each value in place. */
public final class BoardSettings {
    private String title;
    private int maxOrders;

    public BoardSettings(String title, int maxOrders) {
        this.title = title;
        this.maxOrders = maxOrders;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public int getMaxOrders() {
        return maxOrders;
    }

    public void setMaxOrders(int maxOrders) {
        this.maxOrders = maxOrders;
    }
}
