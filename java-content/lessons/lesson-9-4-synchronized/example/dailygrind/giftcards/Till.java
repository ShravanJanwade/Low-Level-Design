package dailygrind.giftcards;

import java.util.Objects;

/** A till that charges gift cards and prints a receipt for each payment. */
public final class Till {
    private final ReceiptPrinter printer;

    public Till(ReceiptPrinter printer) {
        this.printer = Objects.requireNonNull(printer, "printer");
    }

    /** Charges the card, then prints the receipt once the card's lock is released. */
    public String charge(GiftCard card, long cents) {
        long left = card.pay(cents);
        return printer.print(card.number(), cents, left);
    }
}
