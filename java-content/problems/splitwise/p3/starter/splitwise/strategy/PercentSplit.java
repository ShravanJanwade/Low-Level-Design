package splitwise.strategy;

import java.util.List;
import java.util.Objects;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Share;

/** Charges each participant a whole-number percentage of the amount, listed in the participants' order. */
public final class PercentSplit implements SplitStrategy {
    private static final int WHOLE = 100;

    private final List<Integer> percents;

    public PercentSplit(List<Integer> percents) {
        this.percents = List.copyOf(Objects.requireNonNull(percents, "percents"));
        int total = 0;
        for (int percent : this.percents) {
            if (percent < 1 || percent > WHOLE) {
                throw new InvalidSplitException("Each percentage is from 1 to 100, got " + percent);
            }
            total += percent;
        }
        if (total != WHOLE) {
            throw new InvalidSplitException("The percentages add up to " + total + ", not 100");
        }
    }

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        if (percents.size() != participants.size()) {
            throw new InvalidSplitException(
                    "Got " + percents.size() + " percentages for " + participants.size() + " participants");
        }
        long[] roundedDown = new long[participants.size()];
        for (int i = 0; i < roundedDown.length; i++) {
            roundedDown[i] = amountCents * percents.get(i) / WHOLE;
        }
        return RoundedShares.of(participants, roundedDown, amountCents);
    }
}
