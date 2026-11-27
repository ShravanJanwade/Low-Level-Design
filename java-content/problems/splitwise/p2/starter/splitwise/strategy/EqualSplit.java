package splitwise.strategy;

import java.util.List;
import splitwise.model.Share;

/** Splits an expense into equal shares; the leftover cents go one each to the first participants. */
public final class EqualSplit implements SplitStrategy {

    @Override
    public List<Share> split(long amountCents, List<String> participants) {
        throw new UnsupportedOperationException("Part 2: divide the amount equally, as part 1 did");
    }
}
