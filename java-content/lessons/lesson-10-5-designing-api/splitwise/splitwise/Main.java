package splitwise;

import java.util.List;
import java.util.Set;

/** Drives the service the way a caller would: three commands, some queries, then a broken rule. */
public final class Main {
    private static final List<String> USERS = List.of("ana", "ben", "cy");

    public static void main(String[] args) {
        ExpenseService service = new ExpenseService(Set.copyOf(USERS));
        String dinner = service.addEqualExpense("ana", 9_000, USERS);
        String taxi = service.addEqualExpense("ben", 1_000, List.of("ben", "cy"));
        String coffee = service.addEqualExpense("cy", 1_000, USERS);

        for (String id : List.of(dinner, taxi, coffee)) {
            service.findExpense(id).ifPresent(e -> System.out.println(id + ": " + e.paidBy() + " paid " + e.amountCents() + ", shares " + e.shares()));
        }
        for (String user : USERS) {
            System.out.println(user + " net " + service.netBalanceCents(user));
        }
        System.out.println("e9 found: " + service.findExpense("e9").isPresent());

        try {
            service.addEqualExpense("dan", 500, List.of("dan"));
        } catch (UnknownUserException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
