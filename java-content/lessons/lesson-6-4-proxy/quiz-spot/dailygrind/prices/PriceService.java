package dailygrind.prices;

/** Looks up today's price of a menu item, in cents. */
public interface PriceService {
    long priceCents(String item);
}
