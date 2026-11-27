package dailygrind.receipts;

/** A QR code on the kiosk screen that the customer scans to keep the receipt. */
public record QrReceipt(long totalCents) implements Receipt {
    @Override
    public String deliver() {
        return "QR code on screen: " + totalCents + " cents";
    }
}
