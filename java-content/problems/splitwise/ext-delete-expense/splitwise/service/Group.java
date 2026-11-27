package splitwise.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import splitwise.exception.ExpenseNotFoundException;
import splitwise.exception.NotAMemberException;
import splitwise.model.Debt;
import splitwise.model.Expense;
import splitwise.model.Share;
import splitwise.strategy.SplitStrategy;

/** A group of friends who share expenses: it records each expense and keeps track of who owes whom. */
public final class Group {
    private static final int MIN_MEMBERS = 2;

    private final List<String> members;
    private final BalanceSheet balanceSheet;
    private final List<Expense> expenses = new ArrayList<>();
    private final DebtSimplifier simplifier = new DebtSimplifier();
    private long nextExpenseNumber = 1;

    public Group(List<String> members) {
        this.members = checkedMembers(members);
        this.balanceSheet = new BalanceSheet(this.members);
    }

    /** Splits the amount with the given strategy, records the expense and returns it. */
    public Expense addExpense(
            String description,
            String paidBy,
            long amountCents,
            List<String> participants,
            SplitStrategy split) {
        Objects.requireNonNull(description, "description");
        Objects.requireNonNull(split, "split");
        requireMember(paidBy);
        List<String> people = checkedParticipants(participants);
        if (amountCents <= 0) {
            throw new IllegalArgumentException("An expense is at least one cent, got " + amountCents);
        }
        List<Share> shares = checkedShares(split.split(amountCents, people), amountCents, people);
        Expense expense = new Expense("E" + nextExpenseNumber, description, paidBy, amountCents, shares);
        nextExpenseNumber++;
        expenses.add(expense);
        for (Share share : shares) {
            balanceSheet.add(share.member(), paidBy, share.cents());
        }
        return expense;
    }

    /** Removes an expense entered by mistake and takes its shares back out of the balances. */
    public Expense deleteExpense(String expenseId) {
        Objects.requireNonNull(expenseId, "expenseId");
        Expense expense = expenses.stream()
                .filter(candidate -> candidate.id().equals(expenseId))
                .findFirst()
                .orElseThrow(() -> new ExpenseNotFoundException(expenseId));
        expenses.remove(expense);
        for (Share share : expense.shares()) {
            balanceSheet.add(expense.paidBy(), share.member(), share.cents());
        }
        return expense;
    }

    /** Every expense recorded so far, oldest first. */
    public List<Expense> expenses() {
        return List.copyOf(expenses);
    }

    /** Who owes whom right now: one debt per pair of members, sorted by debtor and then creditor. */
    public List<Debt> balances() {
        return balanceSheet.debts();
    }

    /** What the member is owed minus what they owe; positive means they get money back. */
    public long netBalance(String member) {
        requireMember(member);
        return balanceSheet.netBalance(member);
    }

    /** The payments that would settle the group, worked out from every net balance. Changes nothing. */
    public List<Debt> simplifiedDebts() {
        return simplifier.simplify(balanceSheet.netBalances());
    }

    /** A strategy's answer must give each participant one share, in order, adding up to the amount. */
    private static List<Share> checkedShares(List<Share> shares, long amountCents, List<String> participants) {
        List<Share> copy = List.copyOf(Objects.requireNonNull(shares, "shares"));
        List<String> named = copy.stream().map(Share::member).toList();
        long total = copy.stream().mapToLong(Share::cents).sum();
        if (!named.equals(participants) || total != amountCents) {
            throw new IllegalStateException("The split must give " + participants
                    + " one share each, adding up to " + amountCents + " cents, but it gave " + copy);
        }
        return copy;
    }

    private List<String> checkedParticipants(List<String> participants) {
        List<String> people = List.copyOf(Objects.requireNonNull(participants, "participants"));
        if (people.isEmpty()) {
            throw new IllegalArgumentException("An expense needs at least one participant");
        }
        Set<String> seen = new HashSet<>();
        for (String person : people) {
            requireMember(person);
            if (!seen.add(person)) {
                throw new IllegalArgumentException(person + " is listed twice");
            }
        }
        return people;
    }

    private void requireMember(String member) {
        Objects.requireNonNull(member, "member");
        if (!members.contains(member)) {
            throw new NotAMemberException(member);
        }
    }

    private static List<String> checkedMembers(List<String> members) {
        List<String> copy = List.copyOf(Objects.requireNonNull(members, "members"));
        if (copy.size() < MIN_MEMBERS) {
            throw new IllegalArgumentException("A group needs at least two members, got " + copy.size());
        }
        if (Set.copyOf(copy).size() != copy.size()) {
            throw new IllegalArgumentException("A member is listed twice: " + copy);
        }
        return copy;
    }
}
