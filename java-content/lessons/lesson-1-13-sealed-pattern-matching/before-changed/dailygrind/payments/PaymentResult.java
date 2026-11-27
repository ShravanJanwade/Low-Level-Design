package dailygrind.payments;

/** What the card terminal said. Which fields mean anything depends on the status. */
public class PaymentResult {
    private final String status; // "APPROVED", "DECLINED", "PENDING" or "NEEDS_VERIFICATION"
    private final long amountCents;
    private final String receiptId; // only when APPROVED
    private final String reason; // only when DECLINED
    private final String reference; // only when PENDING
    private final String appLink; // only when NEEDS_VERIFICATION

    public PaymentResult(
            String status, long amountCents, String receiptId, String reason, String reference, String appLink) {
        this.status = status;
        this.amountCents = amountCents;
        this.receiptId = receiptId;
        this.reason = reason;
        this.reference = reference;
        this.appLink = appLink;
    }

    public String status() {
        return status;
    }

    public long amountCents() {
        return amountCents;
    }

    public String receiptId() {
        return receiptId;
    }

    public String reason() {
        return reason;
    }

    public String reference() {
        return reference;
    }

    public String appLink() {
        return appLink;
    }
}
