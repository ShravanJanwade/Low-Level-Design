package digitalwallet.service;

import digitalwallet.exception.AccountNotFoundException;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.repository.TransactionLog;
import digitalwallet.spec.TransactionSpec;
import digitalwallet.spec.TransactionSpecs;
import java.time.Clock;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** The wallet: opens accounts, adds money from outside, moves it between accounts and answers history searches. */
public final class Wallet {
    private final TransactionLog log;
    private final Clock clock;
    private final Map<String, Account> accounts = new HashMap<>();
    private long accountCount;
    private long transactionCount;

    public Wallet(TransactionLog log, Clock clock) {
        this.log = Objects.requireNonNull(log, "log");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Opens an empty account for the owner and returns its id: "A1", then "A2" and so on. */
    public String openAccount(String owner) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("An account needs an owner's name");
        }
        String id = "A" + (++accountCount);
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
        account.credit(amountCents);
        Deposit deposit = new Deposit(nextTransactionId(), accountId, amountCents, clock.instant());
        log.append(deposit);
        return deposit;
    }

    /** Moves money from one account to another, or throws and changes nothing. */
    public Transfer transfer(String fromAccountId, String toAccountId, long amountCents) {
        requirePositive(amountCents);
        Account from = account(fromAccountId);
        Account to = account(toAccountId);
        if (from == to) {
            throw new IllegalArgumentException("An account cannot send money to itself: " + fromAccountId);
        }
        from.debit(amountCents);
        to.credit(amountCents);
        Transfer transfer = new Transfer(nextTransactionId(), fromAccountId, toAccountId, amountCents, clock.instant());
        log.append(transfer);
        return transfer;
    }

    /** Part 3: the same transfer, made at most once per key: a retry with the key gets the first transfer back. */
    public Transfer transfer(String idempotencyKey, String fromAccountId, String toAccountId, long amountCents) {
        throw new UnsupportedOperationException("Part 3: make the transfer once per key, and return it to every retry");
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
        return "T" + (++transactionCount);
    }

    private static void requirePositive(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("An amount must be more than zero cents, got " + amountCents);
        }
    }
}
