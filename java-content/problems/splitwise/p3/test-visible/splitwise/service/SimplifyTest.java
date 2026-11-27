package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.model.Debt;
import splitwise.strategy.EqualSplit;
import splitwise.strategy.ExactSplit;
import splitwise.strategy.PercentSplit;

@DisplayName("Group, part 3: simplifying debts")
class SimplifyTest {
    private static final List<String> FOUR = List.of("alice", "bob", "carol", "dave");

    private final EqualSplit equally = new EqualSplit();

    @Test
    @DisplayName("a chain of debts collapses into one payment")
    void chainCollapses() {
        Group trio = new Group(List.of("alice", "bob", "carol"));
        trio.addExpense("Lunch", "alice", 1000, List.of("bob"), equally);
        trio.addExpense("Cinema", "bob", 1000, List.of("carol"), equally);

        assertEquals(List.of(new Debt("carol", "alice", 1000)), trio.simplifiedDebts());
    }

    @Test
    @DisplayName("the member who owes the most pays the member owed the most first")
    void biggestFirst() {
        Group trip = new Group(FOUR);
        trip.addExpense("Boat", "alice", 3000, List.of("carol", "dave"), new ExactSplit(List.of(2500L, 500L)));
        trip.addExpense("Bikes", "bob", 1000, List.of("dave"), equally);

        assertEquals(
                List.of(new Debt("carol", "alice", 2500), new Debt("dave", "bob", 1000), new Debt("dave", "alice", 500)),
                trip.simplifiedDebts());
    }

    @Test
    @DisplayName("four friends with six debts settle in three payments")
    void sixDebtsThreePayments() {
        Group trip = tripWithSixDebts();
        assertEquals(6, trip.balances().size());

        assertEquals(
                List.of(new Debt("bob", "dave", 5734), new Debt("carol", "alice", 750), new Debt("carol", "dave", 533)),
                trip.simplifiedDebts());
    }

    @Test
    @DisplayName("the simplified payments leave every member exactly even")
    void paymentsMatchNetBalances() {
        Group trip = tripWithSixDebts();

        for (String member : FOUR) {
            long received = 0;
            for (Debt payment : trip.simplifiedDebts()) {
                received += payment.creditor().equals(member) ? payment.cents() : 0;
                received -= payment.debtor().equals(member) ? payment.cents() : 0;
            }
            assertEquals(trip.netBalance(member), received, member + " should end up even");
        }
    }

    @Test
    @DisplayName("a settled group needs no payments")
    void settledGroup() {
        Group pair = new Group(List.of("alice", "bob"));
        pair.addExpense("Coffee", "alice", 800, List.of("bob"), equally);
        pair.addExpense("Cake", "bob", 800, List.of("alice"), equally);

        assertEquals(List.of(), pair.simplifiedDebts());
        assertEquals(List.of(), new Group(FOUR).simplifiedDebts());
    }

    @Test
    @DisplayName("simplifying leaves the pairwise balances as they were")
    void balancesUnchanged() {
        Group trip = tripWithSixDebts();
        List<Debt> before = trip.balances();

        trip.simplifiedDebts();

        assertEquals(before, trip.balances());
        assertTrue(trip.simplifiedDebts().size() <= FOUR.size() - 1, "n members never need more than n - 1 payments");
    }

    /** The demo's trip: five expenses that leave six pairs owing each other. */
    private Group tripWithSixDebts() {
        Group trip = new Group(FOUR);
        trip.addExpense("Dinner", "alice", 6000, FOUR, equally);
        trip.addExpense("Taxi", "bob", 1000, List.of("bob", "carol", "dave"), equally);
        trip.addExpense("Museum tickets", "carol", 4500, List.of("alice", "bob", "dave"), equally);
        trip.addExpense("Hotel", "dave", 12000, FOUR, new PercentSplit(List.of(40, 20, 20, 20)));
        trip.addExpense("Groceries", "alice", 2550, List.of("bob", "carol"), new ExactSplit(List.of(1000L, 1550L)));
        return trip;
    }
}
