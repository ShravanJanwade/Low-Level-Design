package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.exception.NotAMemberException;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.model.Share;

@DisplayName("Group, part 1, hidden cases")
class GroupHiddenTest {
    private static final List<String> FOUR = List.of("alice", "bob", "carol", "dave");

    private final Group trip = new Group(FOUR);

    @Test
    @DisplayName("a group with no expenses owes nothing")
    void noExpenses() {
        assertEquals(List.of(), trip.balances());
        assertEquals(0, trip.netBalance("carol"));
    }

    @Test
    @DisplayName("a group needs at least two members")
    void oneMember() {
        assertThrows(IllegalArgumentException.class, () -> new Group(List.of("alice")));
    }

    @Test
    @DisplayName("a group refuses a member listed twice")
    void duplicateMember() {
        assertThrows(IllegalArgumentException.class, () -> new Group(List.of("alice", "bob", "alice")));
    }

    @Test
    @DisplayName("a group keeps its own copy of the member list")
    void copiesMembers() {
        List<String> members = new ArrayList<>(List.of("alice", "bob"));
        Group pair = new Group(members);
        members.add("zoe");

        assertThrows(NotAMemberException.class, () -> pair.addExpense("Lunch", "zoe", 1000, List.of("alice")));
    }

    @Test
    @DisplayName("a participant outside the group is refused, and nothing is recorded")
    void outsiderParticipates() {
        assertThrows(NotAMemberException.class, () -> trip.addExpense("Dinner", "alice", 3000, List.of("bob", "zoe")));

        assertEquals(List.of(), trip.expenses());
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("an expense of zero cents is refused")
    void zeroAmount() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Nothing", "alice", 0, FOUR));
    }

    @Test
    @DisplayName("a negative expense is refused")
    void negativeAmount() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Refund", "alice", -500, FOUR));
    }

    @Test
    @DisplayName("an expense with no participants is refused")
    void noParticipants() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Dinner", "alice", 3000, List.of()));
    }

    @Test
    @DisplayName("a participant listed twice is refused")
    void duplicateParticipant() {
        assertThrows(
                IllegalArgumentException.class,
                () -> trip.addExpense("Dinner", "alice", 3000, List.of("bob", "carol", "bob")));
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("a refused expense uses up no id")
    void refusedExpenseKeepsIds() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Nothing", "alice", 0, FOUR));

        assertEquals("E1", trip.addExpense("Dinner", "alice", 4000, FOUR).id());
    }

    @Test
    @DisplayName("a payer who is the only participant owes nobody")
    void payerAlone() {
        trip.addExpense("Souvenir", "bob", 1500, List.of("bob"));

        assertEquals(List.of(), trip.balances());
        assertEquals(0, trip.netBalance("bob"));
    }

    @Test
    @DisplayName("two cents shared by three people leaves the last one owing nothing")
    void tinyAmount() {
        Expense gum = trip.addExpense("Gum", "alice", 2, List.of("bob", "carol", "dave"));

        assertEquals(List.of(new Share("bob", 1), new Share("carol", 1), new Share("dave", 0)), gum.shares());
        assertEquals(List.of(new Debt("bob", "alice", 1), new Debt("carol", "alice", 1)), trip.balances());
    }

    @Test
    @DisplayName("debts that cancel exactly disappear from the balances")
    void exactCancel() {
        trip.addExpense("Coffee", "alice", 1000, List.of("bob"));
        trip.addExpense("Tea", "bob", 1000, List.of("alice"));

        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("balances are sorted by debtor, then by creditor")
    void sortedBalances() {
        trip.addExpense("Boat", "dave", 2000, List.of("carol", "alice"));
        trip.addExpense("Bus", "carol", 900, List.of("bob", "alice"));

        assertEquals(
                List.of(
                        new Debt("alice", "carol", 450),
                        new Debt("alice", "dave", 1000),
                        new Debt("bob", "carol", 450),
                        new Debt("carol", "dave", 1000)),
                trip.balances());
    }

    @Test
    @DisplayName("everyone's net balances add up to zero")
    void netBalancesSumToZero() {
        trip.addExpense("Dinner", "alice", 6001, FOUR);
        trip.addExpense("Taxi", "bob", 1000, List.of("bob", "carol", "dave"));
        trip.addExpense("Tickets", "carol", 4500, List.of("alice", "bob", "dave"));

        long total = FOUR.stream().mapToLong(trip::netBalance).sum();

        assertEquals(0, total);
    }

    @Test
    @DisplayName("the net balance of someone outside the group is refused")
    void outsiderBalance() {
        assertThrows(NotAMemberException.class, () -> trip.netBalance("zoe"));
    }

    @Test
    @DisplayName("the list of expenses cannot be changed from outside")
    void expensesAreReadOnly() {
        Expense dinner = trip.addExpense("Dinner", "alice", 4000, FOUR);

        assertThrows(UnsupportedOperationException.class, () -> trip.expenses().add(dinner));
        assertEquals(1, trip.expenses().size());
    }
}
