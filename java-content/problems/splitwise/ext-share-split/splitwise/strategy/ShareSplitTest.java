package splitwise.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Debt;
import splitwise.model.Share;
import splitwise.service.Group;

@DisplayName("ShareSplit")
class ShareSplitTest {
    @Test
    @DisplayName("a couple counted as two shares pays twice what each single traveler pays")
    void coupleCountsTwice() {
        assertEquals(
                List.of(new Share("alice", 4500), new Share("bob", 2250), new Share("carol", 2250)),
                new ShareSplit(List.of(2, 1, 1)).split(9000, List.of("alice", "bob", "carol")));
    }

    @Test
    @DisplayName("leftover cents go to the first participants, as in the other splits")
    void leftoverCents() {
        assertEquals(
                List.of(new Share("alice", 334), new Share("bob", 333), new Share("carol", 333)),
                new ShareSplit(List.of(1, 1, 1)).split(1000, List.of("alice", "bob", "carol")));
    }

    @Test
    @DisplayName("a participant with no shares is refused")
    void atLeastOneShare() {
        assertThrows(InvalidSplitException.class, () -> new ShareSplit(List.of(2, 0)));
    }

    @Test
    @DisplayName("Group takes the new split without any change")
    void groupUsesIt() {
        Group trip = new Group(List.of("alice", "bob", "carol", "dave"));

        trip.addExpense("Cabin", "dave", 9000, List.of("alice", "bob", "carol"), new ShareSplit(List.of(2, 1, 1)));

        assertEquals(
                List.of(new Debt("alice", "dave", 4500), new Debt("bob", "dave", 2250), new Debt("carol", "dave", 2250)),
                trip.balances());
    }
}
