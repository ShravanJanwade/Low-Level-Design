package digitalwallet.model;

import java.time.Instant;
import java.util.Objects;

/** Money sent from one account to another inside the wallet. */
public record Transfer(String id, String fromAccountId, String toAccountId, long amountCents, Instant time)
        implements Transaction {
    public Transfer {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(fromAccountId, "fromAccountId");
        Objects.requireNonNull(toAccountId, "toAccountId");
        Objects.requireNonNull(time, "time");
        if (fromAccountId.equals(toAccountId)) {
            throw new IllegalArgumentException("A transfer needs two different accounts, got " + fromAccountId);
        }
        if (amountCents <= 0) {
            throw new IllegalArgumentException("A transfer must be more than zero, got " + amountCents);
        }
    }

    @Override
    public boolean addsTo(String account) {
        return toAccountId.equals(account);
    }

    @Override
    public boolean takesFrom(String account) {
        return fromAccountId.equals(account);
    }
}
