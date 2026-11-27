package dailygrind.giftcards;

/** Prints receipts. A real printer is slow, so nobody should wait on it while holding a lock. */
public final class ReceiptPrinter {
    public String print(String card, long paidCents, long leftCents) {
        return "Card " + card + ": paid " + paidCents + ", left " + leftCents;
    }
}
