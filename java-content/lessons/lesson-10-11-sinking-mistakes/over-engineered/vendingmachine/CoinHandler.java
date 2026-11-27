package vendingmachine;

/** Checks a coin and returns the cents it is worth. Part 1 has exactly one kind. */
public interface CoinHandler {
    long accept(long coinCents);
}
