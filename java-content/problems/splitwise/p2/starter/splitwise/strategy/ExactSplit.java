package splitwise.strategy;

import java.util.List;
import splitwise.model.Share;

/** Charges each participant an exact amount, listed in the same order as the participants. */
public final class ExactSplit implements SplitStrategy {

    public ExactSplit(List<Long> amountsCents) {
        throw new UnsupportedOperationException(
                "Part 2: keep one amount of at least one cent for each participant");
    }

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        throw new UnsupportedOperationException(
                "Part 2: check that the amounts match the participants and add up to the expense");
    }
}
