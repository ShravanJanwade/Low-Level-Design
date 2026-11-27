package dailygrind.sales;

/** A drink on the menu and its price. Anyone can change the price. */
public class MenuItem {
    private final String name;
    private long priceCents;

    public MenuItem(String name, long priceCents) {
        this.name = name;
        this.priceCents = priceCents;
    }

    public String getName() {
        return name;
    }

    public long getPriceCents() {
        return priceCents;
    }

    public void setPriceCents(long priceCents) {
        this.priceCents = priceCents;
    }
}
