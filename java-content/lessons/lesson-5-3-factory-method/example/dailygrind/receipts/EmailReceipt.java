package dailygrind.receipts;

import java.util.Objects;

/** A receipt sent to the customer's email address. */
public record EmailReceipt(String address, long totalCents) implements Receipt {
    public EmailReceipt {
        Objects.requireNonNull(address, "address");
    }

    @Override
    public String deliver() {
        return "Emailed " + address + ": " + totalCents + " cents";
    }
}
