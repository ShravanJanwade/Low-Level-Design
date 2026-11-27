package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.exception.InvalidSplitException;
import splitwise.exception.NotAMemberException;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.model.Share;
import splitwise.strategy.EqualSplit;
import splitwise.strategy.ExactSplit;
import splitwise.strategy.PercentSplit;

@DisplayName("Group, parts 1 and 2")
class GroupTest {
    private static final List<String> EVERYONE = List.of("alice", "bob", "carol");

    private final Group trip = new Group(EVERYONE);
    private final EqualSplit equally = new EqualSplit();

    @Test
    @DisplayName("an equal split of a dinner leaves each friend owing the payer a third")
    void equalSplit() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE, equally);

        assertEquals(List.of(new Debt("bob", "alice", 1000), new Debt("carol", "alice", 1000)), trip.balances());
    }

    @Test
    @DisplayName("the payer's net balance is what the others owe them")
    void netBalances() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE, equally);

        assertEquals(2000, trip.netBalance("alice"));
        assertEquals(-1000, trip.netBalance("bob"));
        assertEquals(-1000, trip.netBalance("carol"));
    }

    @Test
    @DisplayName("what two friends owe each other cancels out")
    void debtsCancelOut() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE, equally);
        trip.addExpense("Taxi", "bob", 1200, List.of("alice", "bob"), equally);

        assertEquals(List.of(new Debt("bob", "alice", 400), new Debt("carol", "alice", 1000)), trip.balances());
    }

    @Test
    @DisplayName("an uneven split gives the leftover cents to the first participants in order")
    void leftoverCents() {
        Expense snacks = trip.addExpense("Snacks", "alice", 1000, List.of("bob", "carol", "alice"), equally);

        assertEquals(List.of(new Share("bob", 334), new Share("carol", 333), new Share("alice", 333)), snacks.shares());
        assertEquals(List.of(new Debt("bob", "alice", 334), new Debt("carol", "alice", 333)), trip.balances());
    }

    @Test
    @DisplayName("a payer who is not a participant is owed the whole amount")
    void payerOutsideTheSplit() {
        trip.addExpense("Concert tickets", "alice", 5000, List.of("bob", "carol"), equally);

        assertEquals(5000, trip.netBalance("alice"));
        assertEquals(List.of(new Debt("bob", "alice", 2500), new Debt("carol", "alice", 2500)), trip.balances());
    }

    @Test
    @DisplayName("each expense gets the next id and is kept in the order added")
    void expenseIds() {
        Expense dinner = trip.addExpense("Dinner", "alice", 3000, EVERYONE, equally);
        Expense taxi = trip.addExpense("Taxi", "bob", 1200, List.of("alice", "bob"), equally);

        assertEquals("E1", dinner.id());
        assertEquals("E2", taxi.id());
        assertEquals(List.of(dinner, taxi), trip.expenses());
    }

    @Test
    @DisplayName("an expense paid by someone outside the group is refused")
    void outsiderPays() {
        assertThrows(NotAMemberException.class, () -> trip.addExpense("Dinner", "zoe", 3000, EVERYONE, equally));

        assertEquals(List.of(), trip.expenses());
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("an exact split charges each participant the amount given")
    void exactSplit() {
        Expense taxi = trip.addExpense(
                "Taxi", "alice", 1250, List.of("bob", "carol"), new ExactSplit(List.of(370L, 880L)));

        assertEquals(List.of(new Share("bob", 370), new Share("carol", 880)), taxi.shares());
        assertEquals(List.of(new Debt("bob", "alice", 370), new Debt("carol", "alice", 880)), trip.balances());
    }

    @Test
    @DisplayName("a percent split charges each participant their percentage of the amount")
    void percentSplit() {
        trip.addExpense("Hotel", "carol", 2000, EVERYONE, new PercentSplit(List.of(50, 30, 20)));

        assertEquals(List.of(new Debt("alice", "carol", 1000), new Debt("bob", "carol", 600)), trip.balances());
    }

    @Test
    @DisplayName("exact amounts that do not add up to the expense are refused, and nothing is recorded")
    void exactAmountsMustAddUp() {
        assertThrows(
                InvalidSplitException.class,
                () -> trip.addExpense(
                        "Snacks", "bob", 2500, List.of("alice", "carol"), new ExactSplit(List.of(1000L, 1400L))));

        assertEquals(List.of(), trip.expenses());
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("percentages that do not add up to 100 are refused")
    void percentagesMustAddUp() {
        assertThrows(
                InvalidSplitException.class,
                () -> trip.addExpense("Hotel", "carol", 2000, List.of("alice", "bob"), new PercentSplit(List.of(50, 40))));
    }

    @Test
    @DisplayName("a percent split gives the leftover cents to the first participants in order")
    void percentLeftoverCents() {
        Expense fuel = trip.addExpense(
                "Fuel", "alice", 999, List.of("bob", "carol", "alice"), new PercentSplit(List.of(40, 30, 30)));

        assertEquals(List.of(new Share("bob", 400), new Share("carol", 300), new Share("alice", 299)), fuel.shares());
    }

    @Test
    @DisplayName("equal, exact and percent expenses all count toward the same balances")
    void splitsCombine() {
        trip.addExpense("Dinner", "alice", 3000, EVERYONE, equally);
        trip.addExpense("Taxi", "bob", 1250, List.of("alice", "carol"), new ExactSplit(List.of(370L, 880L)));
        trip.addExpense("Hotel", "carol", 2000, EVERYONE, new PercentSplit(List.of(50, 30, 20)));

        assertEquals(List.of(new Debt("bob", "alice", 630), new Debt("carol", "bob", 280)), trip.balances());
        assertEquals(-350, trip.netBalance("bob"));
    }
}
