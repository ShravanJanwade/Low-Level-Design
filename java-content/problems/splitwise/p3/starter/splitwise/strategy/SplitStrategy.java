package splitwise.strategy;

import java.util.List;
import splitwise.model.Share;

/** One way of dividing an expense among its participants. Leave this file as it is. */
public interface SplitStrategy {
    /**
     * Splits the amount into one share per participant, in the participants' order, adding up to
     * exactly amountCents. Throws InvalidSplitException when this split's numbers do not fit.
     */
    List<Share> split(long amountCents, List<String> participants);
}
