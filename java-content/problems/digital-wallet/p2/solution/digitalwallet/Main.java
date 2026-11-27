package digitalwallet;

import static digitalwallet.spec.TransactionSpecs.amountAtLeast;
import static digitalwallet.spec.TransactionSpecs.between;
import static digitalwallet.spec.TransactionSpecs.involving;
import static digitalwallet.spec.TransactionSpecs.moneyIn;
import static digitalwallet.spec.TransactionSpecs.moneyOut;
import static digitalwallet.spec.TransactionSpecs.transfers;

import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.repository.InMemoryTransactionLog;
import digitalwallet.service.Wallet;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.stream.Collectors;

/** Runs part 2: five transactions among three friends, then history searches built from small rules. */
public final class Main {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(NINE_AM);
        Wallet wallet = new Wallet(new InMemoryTransactionLog(), clock);
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        String cy = wallet.openAccount("Cy");
        System.out.println("Opened " + ana + " for Ana, " + ben + " for Ben and " + cy + " for Cy");

        print(clock, wallet.addMoney(ana, 10_000));
        print(clock, wallet.transfer(ana, ben, 2_500));
        print(clock, wallet.transfer(ana, cy, 4_000));
        print(clock, wallet.transfer(ben, ana, 1_000));
        print(clock, wallet.addMoney(ben, 5_000));

        show("Ana's money out", wallet.history(ana, moneyOut(ana)));
        show("Ana's money in of 20.00 or more", wallet.history(ana, moneyIn(ana).and(amountAtLeast(2_000))));
        show("Ana's transfers with Ben", wallet.history(ana, transfers().and(involving(ben))));
        Instant from = NINE_AM.plus(Duration.ofMinutes(10));
        Instant to = NINE_AM.plus(Duration.ofMinutes(20));
        show("Ben's history from 09:10 to 09:20", wallet.history(ben, between(from, to)));
        System.out.println("Balances: " + balance(wallet, ana) + ", " + balance(wallet, ben) + ", " + balance(wallet, cy));
    }

    /** Prints the transaction, then lets five minutes pass. */
    private static void print(ManualClock clock, Transaction transaction) {
        System.out.println(describe(transaction));
        clock.advance(Duration.ofMinutes(5));
    }

    private static void show(String search, List<Transaction> found) {
        System.out.println(search + ": " + found.stream().map(Transaction::id).collect(Collectors.joining(", ")));
    }

    static String describe(Transaction transaction) {
        String start = transaction.id() + " " + time(transaction.time()) + " " + money(transaction.amountCents());
        if (transaction instanceof Deposit deposit) {
            return start + " added to " + deposit.accountId();
        }
        Transfer transfer = (Transfer) transaction;
        return start + " sent from " + transfer.fromAccountId() + " to " + transfer.toAccountId();
    }

    static String balance(Wallet wallet, String accountId) {
        return wallet.owner(accountId) + " " + money(wallet.balance(accountId));
    }

    static LocalTime time(Instant instant) {
        return LocalTime.ofInstant(instant, ZoneOffset.UTC);
    }

    static String money(long cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
