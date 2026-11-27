package dailygrind.transfers;

/**
 * Decides whether a card may send this much. It reads the card's activity, such as how much it
 * sent today, so call it while the paying card is locked.
 */
@FunctionalInterface
public interface FraudCheck {
    boolean allows(GiftCard from, long cents);
}
