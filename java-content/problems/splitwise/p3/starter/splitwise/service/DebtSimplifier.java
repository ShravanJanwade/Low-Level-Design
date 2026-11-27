package splitwise.service;

import java.util.List;
import java.util.Map;
import splitwise.model.Debt;

/** Settles a group in few payments: whoever owes the most pays whoever is owed the most, first. */
public final class DebtSimplifier {

    /** The payments that settle these net balances: positive means owed money, negative owes it. */
    public List<Debt> simplify(Map<String, Long> netBalances) {
        throw new UnsupportedOperationException(
                "Part 3: let the biggest debtor pay the biggest creditor until everyone is even");
    }
}
