package dailygrind.receipts;

/** Makes a receipt writer for a format name. Every format the café has is listed here. */
public final class ReceiptFactory {
    private ReceiptFactory() {}

    public static ReceiptWriter create(String format) {
        return switch (format) {
            case "paper" -> new PaperReceipt();
            case "email" -> new EmailReceipt();
            case "sms" -> new SmsReceipt();
            default -> throw new IllegalArgumentException("Unknown receipt format: " + format);
        };
    }
}
