package digitalwallet.strategy;

import static digitalwallet.spec.TransactionSpecs.between;
import static digitalwallet.spec.TransactionSpecs.moneyOut;

import digitalwallet.model.Transaction;
import digitalwallet.repository.TransactionLog;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Objects;

/** At most a fixed amount sent by each account per day (UTC), counted from the transaction log. */
public final class DailyLimit implements TransferLimit {
    private final TransactionLog log;
    private final Clock clock;
    private final long limitCents;

    public DailyLimit(TransactionLog log, Clock clock, long limitCents) {
        this.log = Objects.requireNonNull(log, "log");
        this.clock = Objects.requireNonNull(clock, "clock");
        if (limitCents <= 0) {
            throw new IllegalArgumentException("A daily limit must be more than zero, got " + limitCents);
        }
        this.limitCents = limitCents;
    }

    @Override
    public boolean allows(String accountId, long amountCents) {
        LocalDate today = LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);
        Instant start = today.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant end = today.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        long sentToday = log.matching(moneyOut(accountId).and(between(start, end))).stream()
                .mapToLong(Transaction::amountCents)
                .sum();
        return sentToday + amountCents <= limitCents;
    }
}
