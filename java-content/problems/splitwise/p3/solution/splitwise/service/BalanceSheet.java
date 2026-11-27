package splitwise.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import splitwise.model.Debt;

/** Who owes whom inside one group: a running amount for every pair of members, netted as it changes. */
final class BalanceSheet {
    // owes.get(a).get(b) is what a owes b, and always the negative of owes.get(b).get(a).
    private final Map<String, Map<String, Long>> owes = new TreeMap<>();

    BalanceSheet(List<String> members) {
        for (String member : members) {
            Map<String, Long> row = new TreeMap<>();
            for (String other : members) {
                if (!other.equals(member)) {
                    row.put(other, 0L);
                }
            }
            owes.put(member, row);
        }
    }

    /** Adds to what the debtor owes the creditor. A payer's own share changes nothing. */
    void add(String debtor, String creditor, long cents) {
        if (debtor.equals(creditor)) {
            return;
        }
        owes.get(debtor).merge(creditor, cents, Long::sum);
        owes.get(creditor).merge(debtor, -cents, Long::sum);
    }

    /** Every pair that still owes something, sorted by debtor and then creditor. */
    List<Debt> debts() {
        List<Debt> debts = new ArrayList<>();
        owes.forEach((debtor, row) -> row.forEach((creditor, cents) -> {
            if (cents > 0) {
                debts.add(new Debt(debtor, creditor, cents));
            }
        }));
        return List.copyOf(debts);
    }

    /** What the others owe this member, minus what the member owes them. */
    long netBalance(String member) {
        long owedByMember = owes.get(member).values().stream().mapToLong(Long::longValue).sum();
        return -owedByMember;
    }

    /** Every member's net balance, by member id. */
    Map<String, Long> netBalances() {
        Map<String, Long> nets = new TreeMap<>();
        for (String member : owes.keySet()) {
            nets.put(member, netBalance(member));
        }
        return nets;
    }
}
