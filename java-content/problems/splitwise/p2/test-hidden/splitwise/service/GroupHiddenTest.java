package splitwise.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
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
import splitwise.strategy.SplitStrategy;

@DisplayName("Group, parts 1 and 2, hidden cases")
class GroupHiddenTest {
    private static final List<String> FOUR = List.of("alice", "bob", "carol", "dave");

    private final Group trip = new Group(FOUR);
    private final EqualSplit equally = new EqualSplit();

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

        assertThrows(
                NotAMemberException.class, () -> pair.addExpense("Lunch", "zoe", 1000, List.of("alice"), equally));
    }

    @Test
    @DisplayName("a participant outside the group is refused, and nothing is recorded")
    void outsiderParticipates() {
        assertThrows(
                NotAMemberException.class,
                () -> trip.addExpense("Dinner", "alice", 3000, List.of("bob", "zoe"), equally));

        assertEquals(List.of(), trip.expenses());
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("an expense of zero cents is refused")
    void zeroAmount() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Nothing", "alice", 0, FOUR, equally));
    }

    @Test
    @DisplayName("a negative expense is refused")
    void negativeAmount() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Refund", "alice", -500, FOUR, equally));
    }

    @Test
    @DisplayName("an expense with no participants is refused")
    void noParticipants() {
        assertThrows(
                IllegalArgumentException.class, () -> trip.addExpense("Dinner", "alice", 3000, List.of(), equally));
    }

    @Test
    @DisplayName("a participant listed twice is refused")
    void duplicateParticipant() {
        assertThrows(
                IllegalArgumentException.class,
                () -> trip.addExpense("Dinner", "alice", 3000, List.of("bob", "carol", "bob"), equally));
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("a refused expense uses up no id")
    void refusedExpenseKeepsIds() {
        assertThrows(IllegalArgumentException.class, () -> trip.addExpense("Nothing", "alice", 0, FOUR, equally));

        assertEquals("E1", trip.addExpense("Dinner", "alice", 4000, FOUR, equally).id());
    }

    @Test
    @DisplayName("a payer who is the only participant owes nobody")
    void payerAlone() {
        trip.addExpense("Souvenir", "bob", 1500, List.of("bob"), equally);

        assertEquals(List.of(), trip.balances());
        assertEquals(0, trip.netBalance("bob"));
    }

    @Test
    @DisplayName("two cents shared by three people leaves the last one owing nothing")
    void tinyAmount() {
        Expense gum = trip.addExpense("Gum", "alice", 2, List.of("bob", "carol", "dave"), equally);

        assertEquals(List.of(new Share("bob", 1), new Share("carol", 1), new Share("dave", 0)), gum.shares());
        assertEquals(List.of(new Debt("bob", "alice", 1), new Debt("carol", "alice", 1)), trip.balances());
    }

    @Test
    @DisplayName("debts that cancel exactly disappear from the balances")
    void exactCancel() {
        trip.addExpense("Coffee", "alice", 1000, List.of("bob"), equally);
        trip.addExpense("Tea", "bob", 1000, List.of("alice"), equally);

        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("balances are sorted by debtor, then by creditor")
    void sortedBalances() {
        trip.addExpense("Boat", "dave", 2000, List.of("carol", "alice"), equally);
        trip.addExpense("Bus", "carol", 900, List.of("bob", "alice"), equally);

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
        trip.addExpense("Dinner", "alice", 6001, FOUR, equally);
        trip.addExpense("Taxi", "bob", 1000, List.of("bob", "carol", "dave"), equally);
        trip.addExpense("Tickets", "carol", 4500, List.of("alice", "bob", "dave"), equally);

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
        Expense dinner = trip.addExpense("Dinner", "alice", 4000, FOUR, equally);

        assertThrows(UnsupportedOperationException.class, () -> trip.expenses().add(dinner));
        assertEquals(1, trip.expenses().size());
    }

    @Test
    @DisplayName("the group rejects a split whose shares do not add up to the amount")
    void sharesMustAddUp() {
        SplitStrategy shortChanges = (amountCents, people) -> List.of(new Share("bob", amountCents - 1));

        assertThrows(
                IllegalStateException.class,
                () -> trip.addExpense("Dinner", "alice", 1000, List.of("bob"), shortChanges));
        assertEquals(List.of(), trip.balances());
        assertEquals(List.of(), trip.expenses());
    }

    @Test
    @DisplayName("the group rejects a split that leaves out a participant")
    void everyParticipantGetsAShare() {
        SplitStrategy forgetsCarol = (amountCents, people) -> List.of(new Share("bob", amountCents));

        assertThrows(
                IllegalStateException.class,
                () -> trip.addExpense("Dinner", "alice", 1000, List.of("bob", "carol"), forgetsCarol));
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("the group rejects a split that charges someone who did not take part")
    void onlyParticipantsAreCharged() {
        SplitStrategy chargesDave = (amountCents, people) -> List.of(new Share("dave", amountCents));

        assertThrows(
                IllegalStateException.class,
                () -> trip.addExpense("Dinner", "alice", 1000, List.of("bob"), chargesDave));
        assertEquals(List.of(), trip.balances());
    }

    @Test
    @DisplayName("a refused split changes nothing and uses up no id")
    void refusedSplitKeepsIds() {
        assertThrows(
                InvalidSplitException.class,
                () -> trip.addExpense("Taxi", "alice", 1000, List.of("bob", "carol"), new ExactSplit(List.of(500L))));

        assertEquals(List.of(), trip.balances());
        assertEquals("E1", trip.addExpense("Dinner", "alice", 4000, FOUR, equally).id());
    }

    @Test
    @DisplayName("membership is checked before the split is worked out")
    void membersBeforeSplit() {
        assertThrows(
                NotAMemberException.class,
                () -> trip.addExpense(
                        "Taxi", "alice", 1000, List.of("bob", "zoe"), new ExactSplit(List.of(400L, 600L))));
        assertEquals(List.of(), trip.balances());
    }
}
