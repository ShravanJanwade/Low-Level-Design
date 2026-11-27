package dailygrind.terminal;

/** What the card terminal said. Which fields mean anything depends on the status. */
public final class PaymentResult {
    private final String status; // "APPROVED", "DECLINED" or "PENDING"
    private final long amountCents;
    private final String receiptId; // only when APPROVED
    private final String reason; // only when DECLINED
    private final String reference; // only when PENDING

    public PaymentResult(String status, long amountCents, String receiptId, String reason, String reference) {
        this.status = status;
        this.amountCents = amountCents;
        this.receiptId = receiptId;
        this.reason = reason;
        this.reference = reference;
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

    /** Only an approved payment lets the barista start the drink. */
    public boolean canBrew() {
        return status.equals("APPROVED");
    }
}
