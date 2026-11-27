package paymentflow.state;

import java.util.Objects;
import java.util.Optional;
import paymentflow.model.PaymentStatus;

/** The provider refused the card; no money is held, so nothing more can happen. */
public record DeclinedState(String reason) implements PaymentState {
    public DeclinedState {
        Objects.requireNonNull(reason, "reason");
    }

    @Override
    public PaymentStatus status() {
        return PaymentStatus.DECLINED;
    }

    @Override
    public Optional<String> declineReason() {
        return Optional.of(reason);
    }
}
