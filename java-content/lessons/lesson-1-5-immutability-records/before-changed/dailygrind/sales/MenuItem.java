package dailygrind.sales;

/** A drink and its price. It can change, so every class that stores one keeps its own copy. */
public class MenuItem {
    private final String name;
    private long priceCents;
    private final boolean vegan;

    public MenuItem(String name, long priceCents, boolean vegan) {
        this.name = name;
        this.priceCents = priceCents;
        this.vegan = vegan;
    }

    public String getName() {
        return name;
    }

    public long getPriceCents() {
        return priceCents;
    }

    public boolean isVegan() {
        return vegan;
    }

    public void setPriceCents(long priceCents) {
        this.priceCents = priceCents;
    }
}
