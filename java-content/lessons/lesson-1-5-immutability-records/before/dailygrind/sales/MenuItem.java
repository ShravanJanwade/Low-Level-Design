package dailygrind.sales;

/** A drink and its price. It can change, so every class that stores one keeps its own copy. */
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
