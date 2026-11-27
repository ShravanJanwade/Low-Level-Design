package splitwise.service;

import java.util.List;
import splitwise.model.Debt;
import splitwise.model.Expense;

/** A group of friends who share expenses: it records each expense and keeps track of who owes whom. */
public final class Group {

    public Group(List<String> members) {
        throw new UnsupportedOperationException(
                "Part 1: keep at least two members, none listed twice");
    }

    /** Splits the amount equally among the participants, records the expense and returns it. */
    public Expense addExpense(
            String description, String paidBy, long amountCents, List<String> participants) {
        throw new UnsupportedOperationException(
                "Part 1: split the amount equally and record what each participant owes the payer");
    }

    /** Every expense recorded so far, oldest first. */
    public List<Expense> expenses() {
        throw new UnsupportedOperationException("Part 1: list the expenses in the order they were added");
    }

    /** Who owes whom right now: one debt per pair of members, sorted by debtor and then creditor. */
    public List<Debt> balances() {
        throw new UnsupportedOperationException(
                "Part 1: let each pair's debts cancel out and list what is still owed");
    }

    /** What the member is owed minus what they owe; positive means they get money back. */
    public long netBalance(String member) {
        throw new UnsupportedOperationException(
                "Part 1: add up what the member is owed and subtract what they owe");
    }
}
