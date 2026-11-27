package dailygrind.menu;

import java.util.Objects;

/** One thing a customer can order, plus the code of every report that mentions it. */
public record MenuItem(String name, long priceCents, int calories) implements MenuComponent {
    private static final long CENTS_PER_DOLLAR = 100;

    public MenuItem {
        Objects.requireNonNull(name, "name");
    }

    @Override
    public int itemCount() {
        return 1;
    }

    @Override
    public String board() {
        long dollars = priceCents / CENTS_PER_DOLLAR;
        return String.format("%s $%d.%02d", name, dollars, priceCents % CENTS_PER_DOLLAR);
    }
}
