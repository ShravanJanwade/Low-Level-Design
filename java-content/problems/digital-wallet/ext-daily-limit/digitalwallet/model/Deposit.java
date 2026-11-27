package digitalwallet.model;

import java.time.Instant;
import java.util.Objects;

/** Money added to one account from outside the wallet, such as from a bank card. */
public record Deposit(String id, String accountId, long amountCents, Instant time) implements Transaction {
    public Deposit {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(accountId, "accountId");
        Objects.requireNonNull(time, "time");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("A deposit must be more than zero, got " + amountCents);
        }
    }

    @Override
    public boolean addsTo(String account) {
        return accountId.equals(account);
    }

    @Override
    public boolean takesFrom(String account) {
        return false;
    }
}
