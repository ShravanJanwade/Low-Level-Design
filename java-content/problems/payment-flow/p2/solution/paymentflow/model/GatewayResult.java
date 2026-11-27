package paymentflow.model;

import java.util.Objects;

/**
 * A provider's answer to an authorization: approved with a hold reference, or declined with a
 * reason. Build one with {@link #approved} or {@link #declined}; the field that does not apply is null.
 */
public record GatewayResult(boolean approved, String holdReference, String declineReason) {
    public GatewayResult {
        if (approved) {
            Objects.requireNonNull(holdReference, "holdReference");
        } else {
            Objects.requireNonNull(declineReason, "declineReason");
        }
    }

    /** The provider is holding the money under this reference. */
    public static GatewayResult approved(String holdReference) {
        return new GatewayResult(true, holdReference, null);
    }

    /** The provider refused the card, for this reason. */
    public static GatewayResult declined(String reason) {
        return new GatewayResult(false, null, reason);
    }
}
