package dailygrind.refunds;

import java.util.Objects;

/** A customer's request to refund part or all of a sale, with or without a manager's approval. */
public record RefundRequest(String receipt, long amountCents, boolean managerApproved) {
    public RefundRequest {
        Objects.requireNonNull(receipt, "receipt");
    }
}
