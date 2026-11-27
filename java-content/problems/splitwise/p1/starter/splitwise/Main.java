package splitwise;

import java.util.List;
import java.util.stream.Collectors;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.service.Group;

/** Runs part 1: four friends on a trip split three expenses equally and see who owes whom. */
public final class Main {
    private static final List<String> FRIENDS = List.of("alice", "bob", "carol", "dave");

    public static void main(String[] args) {
        Group trip = new Group(FRIENDS);
        System.out.println("Group: " + String.join(", ", FRIENDS));

        show(trip.addExpense("Dinner", "alice", 6000, FRIENDS));
        show(trip.addExpense("Taxi", "bob", 1000, List.of("bob", "carol", "dave")));
        show(trip.addExpense("Museum tickets", "carol", 4500, List.of("alice", "bob", "dave")));

        printBalances(trip);
        printNetBalances(trip);
    }

    private static void show(Expense expense) {
        String shares = expense.shares().stream()
                .map(share -> share.member() + " " + dollars(share.cents()))
                .collect(Collectors.joining(", "));
        System.out.println(expense.id() + " " + expense.description() + ": " + expense.paidBy()
                + " paid " + dollars(expense.amountCents()) + ", split equally: " + shares);
    }

    private static void printBalances(Group trip) {
        System.out.println("Balances:");
        for (Debt debt : trip.balances()) {
            System.out.println("  " + debt.debtor() + " owes " + debt.creditor() + " " + dollars(debt.cents()));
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
