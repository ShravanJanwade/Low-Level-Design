package dailygrind.receipts;

/** A paper receipt from the counter printer. */
public record PrintedReceipt(long totalCents) implements Receipt {
    @Override
    public String deliver() {
        return "Printed receipt: " + totalCents + " cents";
    }
}
