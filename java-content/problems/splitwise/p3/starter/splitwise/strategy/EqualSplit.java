package splitwise.strategy;

import java.util.Arrays;
import java.util.List;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Share;

/** Splits an expense into equal shares; the leftover cents go one each to the first participants. */
public final class EqualSplit implements SplitStrategy {

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        if (participants.isEmpty()) {
            throw new InvalidSplitException("An equal split needs at least one participant");
        }
        long[] roundedDown = new long[participants.size()];
        Arrays.fill(roundedDown, amountCents / participants.size());
        return RoundedShares.of(participants, roundedDown, amountCents);
    }
}
