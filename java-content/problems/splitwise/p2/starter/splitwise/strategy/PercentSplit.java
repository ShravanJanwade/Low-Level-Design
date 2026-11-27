package splitwise.strategy;

import java.util.List;
import splitwise.model.Share;

/** Charges each participant a whole-number percentage of the amount, listed in the participants' order. */
public final class PercentSplit implements SplitStrategy {

    public PercentSplit(List<Integer> percents) {
        throw new UnsupportedOperationException(
                "Part 2: keep percentages from 1 to 100 that add up to exactly 100");
    }

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        throw new UnsupportedOperationException(
                "Part 2: round each share down, then hand out the leftover cents in order");
    }
}
