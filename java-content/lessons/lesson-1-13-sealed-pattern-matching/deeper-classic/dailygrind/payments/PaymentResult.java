package dailygrind.payments;

import java.util.Objects;

/** Before sealed types: a private constructor means only the nested classes below can extend it. */
public abstract class PaymentResult {
    private final long amountCents;

    private PaymentResult(long amountCents) {
        this.amountCents = amountCents;
    }

    public long amountCents() {
        return amountCents;
    }

    /** The bank took the money. */
    public static final class Approved extends PaymentResult {
        private final String receiptId;

        public Approved(long amountCents, String receiptId) {
            super(amountCents);
            this.receiptId = Objects.requireNonNull(receiptId, "receiptId");
        }

        public String receiptId() {
            return receiptId;
        }
    }

    /** The bank said no. */
    public static final class Declined extends PaymentResult {
        private final String reason;

        public Declined(long amountCents, String reason) {
            super(amountCents);
            this.reason = Objects.requireNonNull(reason, "reason");
        }

        public String reason() {
            return reason;
        }
    }
}
