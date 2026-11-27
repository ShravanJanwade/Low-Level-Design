package splitwise;

import java.util.List;
import java.util.stream.Collectors;
import splitwise.exception.InvalidSplitException;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.service.Group;
import splitwise.strategy.EqualSplit;
import splitwise.strategy.ExactSplit;
import splitwise.strategy.PercentSplit;
import splitwise.strategy.SplitStrategy;

/** Runs every part, then deletes an expense entered by mistake and simplifies again. */
public final class Main {
    private static final List<String> FRIENDS = List.of("alice", "bob", "carol", "dave");

    public static void main(String[] args) {
        Group trip = new Group(FRIENDS);
        System.out.println("Group: " + String.join(", ", FRIENDS));

        SplitStrategy equally = new EqualSplit();
        show("split equally", trip.addExpense("Dinner", "alice", 6000, FRIENDS, equally));
        show("split equally", trip.addExpense("Taxi", "bob", 1000, List.of("bob", "carol", "dave"), equally));
        show("split equally",
                trip.addExpense("Museum tickets", "carol", 4500, List.of("alice", "bob", "dave"), equally));
        show("split 40/20/20/20",
                trip.addExpense("Hotel", "dave", 12000, FRIENDS, new PercentSplit(List.of(40, 20, 20, 20))));
        show("split by exact amounts", trip.addExpense(
                "Groceries", "alice", 2550, List.of("bob", "carol"), new ExactSplit(List.of(1000L, 1550L))));
        try {
            trip.addExpense("Snacks", "bob", 2500, List.of("alice", "carol"), new ExactSplit(List.of(1000L, 1400L)));
        } catch (InvalidSplitException refused) {
            System.out.println("Snacks refused: " + refused.getMessage());
        }

        List<Debt> balances = trip.balances();
        print("Balances: " + balances.size() + " debts", balances, "owes");
        printNetBalances(trip);
        List<Debt> payments = trip.simplifiedDebts();
        print("Simplified: " + payments.size() + " payments settle the group", payments, "pays");

        Expense mistake = trip.deleteExpense("E3");
        System.out.println("Deleted " + mistake.id() + " " + mistake.description() + ", entered by mistake");
        List<Debt> afterDelete = trip.simplifiedDebts();
        print("Simplified now: " + afterDelete.size() + " payments", afterDelete, "pays");
    }

    private static void show(String how, Expense expense) {
        String shares = expense.shares().stream()
                .map(share -> share.member() + " " + dollars(share.cents()))
                .collect(Collectors.joining(", "));
        System.out.println(expense.id() + " " + expense.description() + ": " + expense.paidBy()
                + " paid " + dollars(expense.amountCents()) + ", " + how + ": " + shares);
    }

    private static void print(String heading, List<Debt> debts, String verb) {
        System.out.println(heading);
        for (Debt debt : debts) {
            System.out.println("  " + debt.debtor() + " " + verb + " " + debt.creditor() + " " + dollars(debt.cents()));
        }
    }

    private static void printNetBalances(Group trip) {
        String nets = FRIENDS.stream()
                .map(friend -> friend + " " + signed(trip.netBalance(friend)))
                .collect(Collectors.joining(", "));
        System.out.println("Net: " + nets);
    }

    private static String signed(long cents) {
        return (cents < 0 ? "-" : "+") + dollars(Math.abs(cents));
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
