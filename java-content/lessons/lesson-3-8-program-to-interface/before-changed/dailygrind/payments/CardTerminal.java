package dailygrind.payments;

/** The role a till and a refund desk need: something that can charge a card and refund it. */
public interface CardTerminal {
    String charge(long cents);

    void refund(String approval, long cents);
}
