package splitwise.strategy;

import java.util.List;
import java.util.Objects;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Share;

/** Splits an expense by shares, such as 2 for a couple and 1 for each single traveler. */
public final class ShareSplit implements SplitStrategy {
    private final List<Integer> weights;

    public ShareSplit(List<Integer> weights) {
        this.weights = List.copyOf(Objects.requireNonNull(weights, "weights"));
        for (int weight : this.weights) {
            if (weight < 1) {
                throw new InvalidSplitException("Each participant has at least one share, got " + weight);
            }
        }
    }

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        if (weights.size() != participants.size()) {
            throw new InvalidSplitException(
                    "Got " + weights.size() + " share counts for " + participants.size() + " participants");
        }
        long totalWeight = weights.stream().mapToLong(Integer::longValue).sum();
        long[] roundedDown = new long[participants.size()];
        for (int i = 0; i < roundedDown.length; i++) {
            roundedDown[i] = amountCents * weights.get(i) / totalWeight;
        }
        return RoundedShares.of(participants, roundedDown, amountCents);
    }
}
