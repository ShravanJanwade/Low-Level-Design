package splitwise.strategy;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import splitwise.model.Share;

/** Turns amounts rounded down into shares, giving the leftover cents one each to the first participants. */
final class RoundedShares {
    private RoundedShares() {}

    static List<Share> of(List<String> participants, long[] roundedDown, long amountCents) {
        long leftover = amountCents - Arrays.stream(roundedDown).sum();
        List<Share> shares = new ArrayList<>(participants.size());
        for (int i = 0; i < participants.size(); i++) {
            long extraCent = i < leftover ? 1 : 0;
            shares.add(new Share(participants.get(i), roundedDown[i] + extraCent));
        }
        return List.copyOf(shares);
    }
}
