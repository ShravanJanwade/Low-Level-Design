package dailygrind.prices;

/** Head office's price list. Every call is a slow trip over the network, so ask as rarely as you can. */
public interface HeadOffice {
    /** The current price of a drink, in cents. */
    long priceOf(String item);
}
