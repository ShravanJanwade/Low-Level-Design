package dailygrind.menu;

/** A rule that lowers a price. Any class can fulfill it. */
public interface Discount {
    long apply(long priceCents);
}
