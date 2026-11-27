package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.model.Debt;

@DisplayName("DebtSimplifier, hidden cases")
class DebtSimplifierHiddenTest {
    private final DebtSimplifier simplifier = new DebtSimplifier();

    @Test
    @DisplayName("ties between creditors go to the member whose id sorts first")
    void creditorTie() {
        Map<String, Long> nets = Map.of("bob", 500L, "alice", 500L, "carol", -1000L);

        assertEquals(List.of(new Debt("carol", "alice", 500), new Debt("carol", "bob", 500)), simplifier.simplify(nets));
    }

    @Test
    @DisplayName("ties between debtors go to the member whose id sorts first")
    void debtorTie() {
        Map<String, Long> nets = Map.of("alice", 1000L, "dave", -500L, "carol", -500L);

        assertEquals(List.of(new Debt("carol", "alice", 500), new Debt("dave", "alice", 500)), simplifier.simplify(nets));
    }

    @Test
    @DisplayName("one debtor pays every creditor, the biggest first")
    void oneDebtorManyCreditors() {
        Map<String, Long> nets = Map.of("alice", -900L, "bob", 200L, "carol", 300L, "dave", 400L);

        assertEquals(
                List.of(new Debt("alice", "dave", 400), new Debt("alice", "carol", 300), new Debt("alice", "bob", 200)),
                simplifier.simplify(nets));
    }

    @Test
    @DisplayName("a member with a zero balance makes no payment")
    void zeroBalance() {
        Map<String, Long> nets = Map.of("alice", 500L, "bob", 0L, "carol", -500L);

        assertEquals(List.of(new Debt("carol", "alice", 500)), simplifier.simplify(nets));
    }

    @Test
    @DisplayName("no balances need no payments")
    void empty() {
        assertEquals(List.of(), simplifier.simplify(Map.of()));
    }

    @Test
    @DisplayName("net balances that do not add up to zero are refused")
    void mustAddUpToZero() {
        assertThrows(IllegalArgumentException.class, () -> simplifier.simplify(Map.of("alice", 500L, "bob", -400L)));
    }

    @Test
    @DisplayName("the simplifier leaves the map it is given unchanged")
    void inputUnchanged() {
        Map<String, Long> nets = new HashMap<>(Map.of("alice", 700L, "bob", -300L, "carol", -400L));
        Map<String, Long> copy = Map.copyOf(nets);

        simplifier.simplify(nets);

        assertEquals(copy, nets);
    }

    @Test
    @DisplayName("five members with something owed settle in at most four payments")
    void atMostNMinusOne() {
        Map<String, Long> nets = Map.of("alice", 700L, "bob", 200L, "carol", -300L, "dave", -400L, "erin", -200L);

        List<Debt> payments = simplifier.simplify(nets);

        assertTrue(payments.size() <= 4, "got " + payments);
    }

    @Test
    @DisplayName("the greedy rule can miss the fewest payments: here it makes four where three would do")
    void greedyIsNotAlwaysMinimal() {
        Map<String, Long> nets = Map.of("alice", 400L, "bob", 300L, "carol", 300L, "dave", -600L, "erin", -400L);

        assertEquals(
                List.of(
                        new Debt("dave", "alice", 400),
                        new Debt("erin", "bob", 300),
                        new Debt("dave", "carol", 200),
                        new Debt("erin", "carol", 100)),
                simplifier.simplify(nets));
    }
}
