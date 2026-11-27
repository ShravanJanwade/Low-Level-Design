package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.exception.NotAMemberException;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.model.Share;

@DisplayName("Group, part 1")
class GroupTest {
    private static final List<String> EVERYONE = List.of("alice", "bob", "carol");

    private final Group trip = new Group(EVERYONE);

    @Test
    @DisplayName("an equal split of a dinner leaves each friend owing the payer a third")
    void equalSplit() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE);

        assertEquals(List.of(new Debt("bob", "alice", 1000), new Debt("carol", "alice", 1000)), trip.balances());
    }

    @Test
    @DisplayName("the payer's net balance is what the others owe them")
    void netBalances() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE);

        assertEquals(2000, trip.netBalance("alice"));
        assertEquals(-1000, trip.netBalance("bob"));
        assertEquals(-1000, trip.netBalance("carol"));
    }

    @Test
    @DisplayName("what two friends owe each other cancels out")
    void debtsCancelOut() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE);
        trip.addExpense("Taxi", "bob", 1200, List.of("alice", "bob"));

        assertEquals(List.of(new Debt("bob", "alice", 400), new Debt("carol", "alice", 1000)), trip.balances());
    }

    @Test
    @DisplayName("an uneven split gives the leftover cents to the first participants in order")
    void leftoverCents() {
        Expense snacks = trip.addExpense("Snacks", "alice", 1000, List.of("bob", "carol", "alice"));

        assertEquals(List.of(new Share("bob", 334), new Share("carol", 333), new Share("alice", 333)), snacks.shares());
        assertEquals(List.of(new Debt("bob", "alice", 334), new Debt("carol", "alice", 333)), trip.balances());
    }

    @Test
    @DisplayName("a payer who is not a participant is owed the whole amount")
    void payerOutsideTheSplit() {
        trip.addExpense("Concert tickets", "alice", 5000, List.of("bob", "carol"));

        assertEquals(5000, trip.netBalance("alice"));
        assertEquals(List.of(new Debt("bob", "alice", 2500), new Debt("carol", "alice", 2500)), trip.balances());
    }

    @Test
    @DisplayName("each expense gets the next id and is kept in the order added")
    void expenseIds() {
        Expense dinner = trip.addExpense("Dinner", "alice", 3000, EVERYONE);
        Expense taxi = trip.addExpense("Taxi", "bob", 1200, List.of("alice", "bob"));

        assertEquals("E1", dinner.id());
        assertEquals("E2", taxi.id());
        assertEquals(List.of(dinner, taxi), trip.expenses());
    }

    @Test
    @DisplayName("an expense paid by someone outside the group is refused")
    void outsiderPays() {
        assertThrows(NotAMemberException.class, () -> trip.addExpense("Dinner", "zoe", 3000, EVERYONE));

        assertEquals(List.of(), trip.expenses());
        assertEquals(List.of(), trip.balances());
    }
}
