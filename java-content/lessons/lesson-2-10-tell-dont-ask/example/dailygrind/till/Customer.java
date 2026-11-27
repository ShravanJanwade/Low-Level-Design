package dailygrind.till;

import java.util.Objects;

/** A café customer. The till asks them to pay; how they pay is their own business. */
public final class Customer {
    private final String name;
    private final Wallet wallet;

    public Customer(String name, Wallet wallet) {
        this.name = Objects.requireNonNull(name, "name");
        this.wallet = Objects.requireNonNull(wallet, "wallet");
    }

    public String name() {
        return name;
    }

    public void pay(long amountCents) {
        wallet.take(amountCents);
    }
}
