package dailygrind.giftcards;

import java.util.Objects;

/** One till, used by one thread at a time. The desk is shared; its own sales count is not. */
public final class Till {
    private final PaymentDesk desk;
    private int sales;

    public Till(PaymentDesk desk) {
        this.desk = Objects.requireNonNull(desk, "desk");
    }

    /** Charges the card at the shared desk, and counts the sale if it went through. */
    public boolean charge(String card, long amountCents) {
        boolean paid = desk.pay(card, amountCents);
        if (paid) {
            sales++;
        }
        return paid;
    }

    public int sales() {
        return sales;
    }
}
