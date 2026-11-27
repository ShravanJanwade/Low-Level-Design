package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.exception.ExpenseNotFoundException;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.strategy.EqualSplit;

@DisplayName("Group.deleteExpense")
class DeleteExpenseTest {
    private static final List<String> TRIO = List.of("alice", "bob", "carol");

    private final Group trip = new Group(TRIO);
    private final EqualSplit equally = new EqualSplit();

    @Test
    @DisplayName("deleting an expense takes its shares back out of the balances")
    void sharesComeBackOut() {
        trip.addExpense("Dinner", "alice", 3000, TRIO, equally);
        Expense mistake = trip.addExpense("Taxi", "bob", 1200, List.of("alice", "bob"), equally);

        trip.deleteExpense(mistake.id());

        assertEquals(List.of(new Debt("bob", "alice", 1000), new Debt("carol", "alice", 1000)), trip.balances());
        assertEquals(1, trip.expenses().size());
    }

    @Test
    @DisplayName("deleting the only expense leaves nothing owed")
    void nothingOwed() {
        Expense only = trip.addExpense("Dinner", "alice", 3000, TRIO, equally);

        trip.deleteExpense(only.id());

        assertEquals(List.of(), trip.balances());
        assertEquals(List.of(), trip.simplifiedDebts());
    }

    @Test
    @DisplayName("a deleted expense's id is never handed out again")
    void idsAreNotReused() {
        trip.addExpense("Dinner", "alice", 3000, TRIO, equally);
        trip.deleteExpense("E1");

        assertEquals("E2", trip.addExpense("Lunch", "bob", 900, TRIO, equally).id());
    }

    @Test
    @DisplayName("an unknown expense id is refused")
    void unknownId() {
        assertThrows(ExpenseNotFoundException.class, () -> trip.deleteExpense("E9"));
    }
}
