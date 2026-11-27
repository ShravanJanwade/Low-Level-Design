package paymentflow.thirdparty;

/** Example Bank refused the card; the reason is the bank's own wording. Leave this file as it is. */
public final class CardRefusedException extends Exception {
    public CardRefusedException(String reason) {
        super(reason);
    }

    /** Why the bank refused, such as "do not honor". */
    public String reason() {
        return getMessage();
    }
}
