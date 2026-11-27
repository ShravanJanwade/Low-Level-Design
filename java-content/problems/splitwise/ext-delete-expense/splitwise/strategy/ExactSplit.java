package splitwise.strategy;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Share;

/** Charges each participant an exact amount, listed in the same order as the participants. */
public final class ExactSplit implements SplitStrategy {
    private final List<Long> amountsCents;

    public ExactSplit(List<Long> amountsCents) {
        this.amountsCents = List.copyOf(Objects.requireNonNull(amountsCents, "amountsCents"));
        for (long cents : this.amountsCents) {
            if (cents < 1) {
                throw new InvalidSplitException("Each exact amount is at least one cent, got " + cents);
            }
        }
    }

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        if (amountsCents.size() != participants.size()) {
            throw new InvalidSplitException(
                    "Got " + amountsCents.size() + " amounts for " + participants.size() + " participants");
        }
        long total = amountsCents.stream().mapToLong(Long::longValue).sum();
        if (total != amountCents) {
            throw new InvalidSplitException(
                    "The exact amounts add up to " + total + " cents, but the expense is " + amountCents);
        }
        List<Share> shares = new ArrayList<>(participants.size());
        for (int i = 0; i < participants.size(); i++) {
            shares.add(new Share(participants.get(i), amountsCents.get(i)));
        }
        return List.copyOf(shares);
    }
}
