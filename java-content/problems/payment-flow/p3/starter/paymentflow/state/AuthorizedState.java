package paymentflow.state;

import java.util.Objects;
import paymentflow.model.PaymentStatus;

/** The provider is holding the money; a capture can take all of it or less. */
public record AuthorizedState(String holdReference, long authorizedCents) implements PaymentState {
    public AuthorizedState {
        Objects.requireNonNull(holdReference, "holdReference");
    }

    @Override
    public PaymentStatus status() {
        return PaymentStatus.AUTHORIZED;
    }

    @Override
    public PaymentState capture(long amountCents) {
        if (amountCents <= 0 || amountCents > authorizedCents) {
            throw new IllegalArgumentException(
                    "A capture must be between 1 and " + authorizedCents + " cents, got " + amountCents);
        }
        return new CapturedState(holdReference, amountCents, 0);
    }
}
