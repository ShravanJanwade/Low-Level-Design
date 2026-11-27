package splitwise.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Share;

@DisplayName("Split strategies, hidden cases")
class SplitsHiddenTest {
    private static final List<String> THREE = List.of("bob", "carol", "alice");

    @Test
    @DisplayName("an equal split of 1000 cents among three gives 334, 333 and 333")
    void equalThirds() {
        assertEquals(
                List.of(new Share("bob", 334), new Share("carol", 333), new Share("alice", 333)),
                new EqualSplit().split(1000, THREE));
    }

    @Test
    @DisplayName("an equal split of fewer cents than people gives the last ones nothing")
    void equalTinyAmount() {
        assertEquals(
                List.of(new Share("bob", 1), new Share("carol", 1), new Share("alice", 0)),
                new EqualSplit().split(2, THREE));
    }

    @Test
    @DisplayName("an exact split gives each participant their amount, in order")
    void exactInOrder() {
        assertEquals(
                List.of(new Share("bob", 100), new Share("carol", 250), new Share("alice", 650)),
                new ExactSplit(List.of(100L, 250L, 650L)).split(1000, THREE));
    }

    @Test
    @DisplayName("an exact split needs one amount for each participant")
    void exactCountMustMatch() {
        assertThrows(InvalidSplitException.class, () -> new ExactSplit(List.of(400L, 600L)).split(1000, THREE));
    }

    @Test
    @DisplayName("an exact amount below one cent is refused")
    void exactAmountAtLeastOneCent() {
        assertThrows(
                InvalidSplitException.class, () -> new ExactSplit(List.of(1000L, 0L, 0L)).split(1000, THREE));
        assertThrows(
                InvalidSplitException.class, () -> new ExactSplit(List.of(1200L, -100L, -100L)).split(1000, THREE));
    }

    @Test
    @DisplayName("exact amounts that add up to more than the expense are refused")
    void exactTooMuch() {
        assertThrows(
                InvalidSplitException.class, () -> new ExactSplit(List.of(400L, 400L, 400L)).split(1000, THREE));
    }

    @Test
    @DisplayName("a percent split needs one percentage for each participant")
    void percentCountMustMatch() {
        assertThrows(InvalidSplitException.class, () -> new PercentSplit(List.of(50, 50)).split(1000, THREE));
    }

    @Test
    @DisplayName("a percentage of zero is refused")
    void percentZero() {
        assertThrows(InvalidSplitException.class, () -> new PercentSplit(List.of(50, 50, 0)).split(1000, THREE));
    }

    @Test
    @DisplayName("a percentage above 100 is refused")
    void percentAboveHundred() {
        assertThrows(InvalidSplitException.class, () -> new PercentSplit(List.of(120, -10, -10)).split(1000, THREE));
    }

    @Test
    @DisplayName("percentages adding up to more than 100 are refused")
    void percentTooMuch() {
        assertThrows(InvalidSplitException.class, () -> new PercentSplit(List.of(50, 30, 30)).split(1000, THREE));
    }

    @Test
    @DisplayName("a percent split rounds each share down before handing out the leftover cents")
    void percentRoundsDown() {
        assertEquals(
                List.of(new Share("bob", 501), new Share("carol", 500)),
                new PercentSplit(List.of(50, 50)).split(1001, List.of("bob", "carol")));
    }

    @Test
    @DisplayName("one percent split can be used again for expenses of any size")
    void percentReused() {
        PercentSplit quarterAndRest = new PercentSplit(List.of(25, 75));
        List<String> pair = List.of("bob", "carol");

        assertEquals(List.of(new Share("bob", 100), new Share("carol", 300)), quarterAndRest.split(400, pair));
        assertEquals(List.of(new Share("bob", 250), new Share("carol", 750)), quarterAndRest.split(1000, pair));
    }

    @Test
    @DisplayName("changing the list of amounts after building the split changes nothing")
    void exactCopiesAmounts() {
        List<Long> amounts = new ArrayList<>(List.of(400L, 600L));
        ExactSplit split = new ExactSplit(amounts);
        amounts.set(0, 1L);

        assertEquals(
                List.of(new Share("bob", 400), new Share("carol", 600)), split.split(1000, List.of("bob", "carol")));
    }
}
