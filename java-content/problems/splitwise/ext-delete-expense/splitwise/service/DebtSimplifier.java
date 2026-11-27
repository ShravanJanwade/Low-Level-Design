package splitwise.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.PriorityQueue;
import splitwise.model.Debt;

/** Settles a group in few payments: whoever owes the most pays whoever is owed the most, first. */
public final class DebtSimplifier {
    private static final Comparator<Amount> BIGGEST_FIRST =
            Comparator.comparingLong(Amount::cents).reversed().thenComparing(Amount::member);

    /** The payments that settle these net balances: positive means owed money, negative owes it. */
    public List<Debt> simplify(Map<String, Long> netBalances) {
        PriorityQueue<Amount> owed = new PriorityQueue<>(BIGGEST_FIRST);
        PriorityQueue<Amount> owing = new PriorityQueue<>(BIGGEST_FIRST);
        sortBySign(netBalances, owed, owing);
        List<Debt> payments = new ArrayList<>();
        while (!owing.isEmpty()) {
            Amount debtor = owing.poll();
            Amount creditor = owed.poll();
            long cents = Math.min(debtor.cents(), creditor.cents());
            payments.add(new Debt(debtor.member(), creditor.member(), cents));
            requeue(owing, debtor, cents);
            requeue(owed, creditor, cents);
        }
        return List.copyOf(payments);
    }

    /** Creditors go in owed and debtors in owing; a member who is already even takes no part. */
    private static void sortBySign(
            Map<String, Long> netBalances, PriorityQueue<Amount> owed, PriorityQueue<Amount> owing) {
        long total = 0;
        for (Map.Entry<String, Long> entry : netBalances.entrySet()) {
            String member = Objects.requireNonNull(entry.getKey(), "member");
            long cents = Objects.requireNonNull(entry.getValue(), "net balance");
            total += cents;
            if (cents > 0) {
                owed.add(new Amount(member, cents));
            } else if (cents < 0) {
                owing.add(new Amount(member, -cents));
            }
        }
        if (total != 0) {
            throw new IllegalArgumentException("Net balances must add up to zero, got " + total + " cents");
        }
    }

    /** Puts a member back in line with whatever is left after this payment. */
    private static void requeue(PriorityQueue<Amount> queue, Amount amount, long paid) {
        long left = amount.cents() - paid;
        if (left > 0) {
            queue.add(new Amount(amount.member(), left));
        }
    }

    /** What one member still owes, or is still owed, in cents. */
    private record Amount(String member, long cents) {}
}
