package dailygrind.menu;

/** Anything the café sells: it has a name and a price in cents. */
public interface MenuItem {
    String name();

    long priceCents();
}
