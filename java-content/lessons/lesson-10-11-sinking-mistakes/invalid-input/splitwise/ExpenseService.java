package splitwise;

import java.util.HashMap;
import java.util.Map;

/** Records shared expenses and keeps each person's balance in cents. */
public class ExpenseService {
    private final Map<String, Long> balances = new HashMap<>();

    public void addUser(String name) {
        balances.putIfAbsent(name, 0L);
    }

    /** Splits an expense by percentages: the payer is owed each person's share. */
    public void addPercentExpense(String paidBy, long amountCents, Map<String, Integer> percents) {
        if (percents.isEmpty()) {
            return;
        }
        for (Map.Entry<String, Integer> share : percents.entrySet()) {
            long owedCents = amountCents * share.getValue() / 100;
            balances.merge(share.getKey(), -owedCents, Long::sum);
            balances.merge(paidBy, owedCents, Long::sum);
        }
    }

    public long balanceOf(String name) {
        Long balance = balances.get(name);
        if (balance == null) {
            throw new IllegalArgumentException("Unknown user: " + name);
        }
        return balance;
    }
}
