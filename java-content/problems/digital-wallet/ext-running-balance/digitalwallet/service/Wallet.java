package digitalwallet.service;

import digitalwallet.exception.AccountNotFoundException;
import digitalwallet.exception.IdempotencyKeyReusedException;
import digitalwallet.model.Deposit;
import digitalwallet.model.StatementLine;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.repository.TransactionLog;
import digitalwallet.spec.TransactionSpec;
import digitalwallet.spec.TransactionSpecs;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * The wallet: opens accounts, adds money, moves it between accounts and answers history searches.
 * Safe for many threads: each account has its own lock, and a transfer takes the lower id's first.
 */
public final class Wallet {
    private final TransactionLog log;
    private final Clock clock;
    private final Map<String, Account> accounts = new ConcurrentHashMap<>();
    private final Map<String, Transfer> transfersByKey = new ConcurrentHashMap<>();
    private final AtomicLong accountCount = new AtomicLong();
    private final AtomicLong transactionCount = new AtomicLong();

    public Wallet(TransactionLog log, Clock clock) {
        this.log = Objects.requireNonNull(log, "log");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Opens an empty account for the owner and returns its id: "A1", then "A2" and so on. */
    public String openAccount(String owner) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("An account needs an owner's name");
        }
        String id = "A" + accountCount.incrementAndGet();
        accounts.put(id, new Account(id, owner));
        return id;
    }

    public String owner(String accountId) {
        return account(accountId).owner();
    }

    /** Adds money from outside the wallet, such as from a bank card, to the account. */
    public Deposit addMoney(String accountId, long amountCents) {
        requirePositive(amountCents);
        Account account = account(accountId);
        synchronized (account) {
            account.credit(amountCents);
            Deposit deposit = new Deposit(nextTransactionId(), accountId, amountCents, clock.instant());
            log.append(deposit);
            return deposit;
        }
    }

    /** Moves money from one account to another, or throws and changes nothing. */
    public Transfer transfer(String fromAccountId, String toAccountId, long amountCents) {
        requirePositive(amountCents);
        Account from = account(fromAccountId);
        Account to = account(toAccountId);
        if (from == to) {
            throw new IllegalArgumentException("An account cannot send money to itself: " + fromAccountId);
        }
        Account first = from.id().compareTo(to.id()) < 0 ? from : to;
        Account second = first == from ? to : from;
        synchronized (first) {
            synchronized (second) {
                from.debit(amountCents);
                to.credit(amountCents);
                Transfer transfer = new Transfer(nextTransactionId(), fromAccountId, toAccountId, amountCents, clock.instant());
                log.append(transfer);
                return transfer;
            }
        }
    }

    /** The same transfer, made at most once per key: a retry with the key gets the first transfer back. */
    public Transfer transfer(String idempotencyKey, String fromAccountId, String toAccountId, long amountCents) {
        if (idempotencyKey == null || idempotencyKey.isBlank()) {
            throw new IllegalArgumentException("A retried transfer needs an idempotency key");
        }
        Transfer first = transfersByKey.computeIfAbsent(
                idempotencyKey, key -> transfer(fromAccountId, toAccountId, amountCents));
        boolean sameTransfer = first.fromAccountId().equals(fromAccountId)
                && first.toAccountId().equals(toAccountId)
                && first.amountCents() == amountCents;
        if (!sameTransfer) {
            throw new IdempotencyKeyReusedException(idempotencyKey);
        }
        return first;
    }

    public long balance(String accountId) {
        return account(accountId).balanceCents();
    }

    /** The account's transactions that the rule accepts, oldest first. */
    public List<Transaction> history(String accountId, TransactionSpec spec) {
        account(accountId);
        Objects.requireNonNull(spec, "spec");
        return log.matching(TransactionSpecs.involving(accountId).and(spec));
    }

    /**
     * The account's statement: each transaction the rule accepts, with the balance right after it.
     * The whole history is replayed, because the log lists each account's changes in the order they happened.
     */
    public List<StatementLine> statement(String accountId, TransactionSpec spec) {
        Objects.requireNonNull(spec, "spec");
        List<StatementLine> lines = new ArrayList<>();
        long balance = 0;
        for (Transaction transaction : history(accountId, TransactionSpecs.any())) {
            long change = transaction.addsTo(accountId) ? transaction.amountCents() : -transaction.amountCents();
            balance += change;
            if (spec.isSatisfiedBy(transaction)) {
                lines.add(new StatementLine(transaction, change, balance));
            }
        }
        return List.copyOf(lines);
    }

    private Account account(String accountId) {
        Objects.requireNonNull(accountId, "accountId");
        Account account = accounts.get(accountId);
        if (account == null) {
            throw new AccountNotFoundException(accountId);
        }
        return account;
    }

    /** Called only once every check has passed, so a refused call uses up no id. */
    private String nextTransactionId() {
        return "T" + transactionCount.incrementAndGet();
    }

    private static void requirePositive(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("An amount must be more than zero cents, got " + amountCents);
        }
    }
}
