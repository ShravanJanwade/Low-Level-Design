package dailygrind.till;

/** A promotion turns a price into a discounted one. Marketing adds a new one every month. */
public interface Promotion {
    long apply(long priceCents);
}
