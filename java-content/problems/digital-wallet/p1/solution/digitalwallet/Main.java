package digitalwallet;

import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.service.Wallet;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;

/** Runs part 1: Ana adds money, sends some to Ben, and a transfer bigger than her balance is refused. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        Wallet wallet = new Wallet(clock);
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        System.out.println("Opened " + ana + " for Ana and " + ben + " for Ben");

        System.out.println(describe(wallet.addMoney(ana, 10_000)));
        clock.advance(Duration.ofMinutes(5));
        System.out.println(describe(wallet.transfer(ana, ben, 2_500)));
        clock.advance(Duration.ofMinutes(5));
        try {
            wallet.transfer(ana, ben, 9_000);
        } catch (InsufficientFundsException refused) {
            System.out.println(time(clock.instant()) + " Refused: " + refused.getMessage());
        }
        System.out.println("Balances: " + balance(wallet, ana) + ", " + balance(wallet, ben));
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
