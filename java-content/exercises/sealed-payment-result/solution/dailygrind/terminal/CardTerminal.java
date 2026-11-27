package dailygrind.terminal;

/** A stand-in for the bank: the end of the card number decides the outcome, so every run is the same. */
public final class CardTerminal {
    private static final String DECLINED_ENDING = "0000";
    private static final String PENDING_ENDING = "9999";
    private static final int FIRST_RECEIPT = 1001;

    private int nextReceipt = FIRST_RECEIPT;

    public PaymentResult charge(String cardNumber, long amountCents) {
        if (amountCents < 0) {
            throw new IllegalArgumentException("amountCents must not be negative");
        }
        if (cardNumber.endsWith(DECLINED_ENDING)) {
            return new Declined(amountCents, "insufficient funds");
        }
        if (cardNumber.endsWith(PENDING_ENDING)) {
            return new Pending(amountCents, "P-" + PENDING_ENDING);
        }
        String receiptId = "R-" + nextReceipt;
        nextReceipt++;
        return new Approved(amountCents, receiptId);
    }
}
