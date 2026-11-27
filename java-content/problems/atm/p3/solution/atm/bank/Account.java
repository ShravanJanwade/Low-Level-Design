package atm.bank;

import java.time.Clock;
import java.time.LocalDate;

/**
 * One account. Its own lock guards the balance and today's withdrawals, and a withdrawal reads the date, checks both
 * rules and takes the money in one step, so two ATMs can never both spend the same money.
 */
final class Account {
    private final long dailyLimitCents;
    private final Clock clock;
    /** Guarded by this. */
    private long balanceCents;
    /** Guarded by this: the day that withdrawnTodayCents counts. */
    private LocalDate day;
    /** Guarded by this. */
    private long withdrawnTodayCents;

    Account(long balanceCents, long dailyLimitCents, Clock clock) {
        this.balanceCents = balanceCents;
        this.dailyLimitCents = dailyLimitCents;
        this.clock = clock;
    }

    synchronized long balance() {
        return balanceCents;
    }

    synchronized void deposit(long cents) {
        balanceCents += cents;
    }

    /** Checks the balance, then today's limit, and takes the money, all while holding this account's lock. */
    synchronized void withdraw(long cents) {
        LocalDate today = LocalDate.ofInstant(clock.instant(), clock.getZone());
        if (!today.equals(day)) {
            day = today;
            withdrawnTodayCents = 0;
        }
        if (cents > balanceCents) {
            throw new InsufficientFundsException(
                    "Cannot withdraw " + InMemoryBank.dollars(cents) + ": the balance is " + InMemoryBank.dollars(balanceCents));
        }
        if (withdrawnTodayCents + cents > dailyLimitCents) {
            throw new DailyLimitExceededException("Cannot withdraw " + InMemoryBank.dollars(cents) + ": only "
                    + InMemoryBank.dollars(dailyLimitCents - withdrawnTodayCents) + " of today's limit is left");
        }
        balanceCents -= cents;
        withdrawnTodayCents += cents;
    }
}
