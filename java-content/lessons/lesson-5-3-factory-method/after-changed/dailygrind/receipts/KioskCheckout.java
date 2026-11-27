package dailygrind.receipts;

/** The self-order kiosk shows a QR code instead of printing a receipt. */
public final class KioskCheckout extends Checkout {
    @Override
    protected Receipt createReceipt(long totalCents) {
        return new QrReceipt(totalCents);
    }
}
