package dailygrind.prices;

/** The one question the till asks: how much does this drink cost, in cents? */
public interface Menu {
    long priceCents(String drink);
}
