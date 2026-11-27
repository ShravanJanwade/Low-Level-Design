package splitwise;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** The service a driver calls: commands add expenses, and queries read them without changing anything. */
public final class ExpenseService {
    private final Set<String> users;
    private final List<Expense> expenses = new ArrayList<>();

    public ExpenseService(Set<String> users) {
        this.users = Set.copyOf(users);
    }

    /** Command: splits the amount evenly, leftover cents going to the first participants. Returns the new id. */
    public String addEqualExpense(String paidBy, long amountCents, List<String> participants) {
        requireUser(paidBy);
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amountCents);
        }
        if (participants.isEmpty()) {
            throw new IllegalArgumentException("an expense needs at least one participant");
        }
        participants.forEach(this::requireUser);
        String id = "e" + (expenses.size() + 1);
        expenses.add(new Expense(id, paidBy, amountCents, splitEvenly(amountCents, participants)));
        return id;
    }

    /** Query: what the user is owed (positive) or owes (negative), in cents. */
    public long netBalanceCents(String user) {
        requireUser(user);
        long net = 0;
        for (Expense expense : expenses) {
            if (expense.paidBy().equals(user)) {
                net += expense.amountCents();
            }
            net -= expense.shares().getOrDefault(user, 0L);
        }
        return net;
    }

    /** Query: the expense with this id, if there is one. */
    public Optional<Expense> findExpense(String id) {
        return expenses.stream().filter(expense -> expense.id().equals(id)).findFirst();
    }

    private void requireUser(String user) {
        if (!users.contains(Objects.requireNonNull(user, "user"))) {
            throw new UnknownUserException(user);
        }
    }

    private static Map<String, Long> splitEvenly(long amountCents, List<String> participants) {
        Map<String, Long> shares = new LinkedHashMap<>();
        long base = amountCents / participants.size();
        long leftover = amountCents % participants.size();
        for (int i = 0; i < participants.size(); i++) {
            shares.merge(participants.get(i), base + (i < leftover ? 1 : 0), Long::sum);
        }
        return shares;
    }
}
