package dailygrind.menu;

import java.util.Objects;

/** The counter till. It rings up a drink and records the sale in the ledger. */
public final class Till {
    private final SalesLedger ledger;

    public Till(SalesLedger ledger) {
        this.ledger = Objects.requireNonNull(ledger, "ledger");
    }

    public long ring(Drink drink) {
        ledger.record(drink);
        return drink.priceCents();
    }
}
