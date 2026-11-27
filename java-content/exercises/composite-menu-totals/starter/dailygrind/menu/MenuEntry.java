package dailygrind.menu;

import java.util.List;

/** Anything on the menu: a single item, or a category that holds items and smaller categories. */
public interface MenuEntry {
    String name();

    /** How many single items this entry holds: 1 for an item, the sum of everything inside for a category. */
    int itemCount();

    /** The price of one of everything inside, in cents. */
    long totalCents();

    /** This entry as printable lines, each level of nesting indented by two more spaces. */
    List<String> outline();
}
