package dailygrind.menu;

import java.util.Objects;

/** Orders that arrive from the delivery app, recorded in the same ledger. */
public final class DeliveryApp {
    private final SalesLedger ledger;

    public DeliveryApp(SalesLedger ledger) {
        this.ledger = Objects.requireNonNull(ledger, "ledger");
    }

    public long accept(Drink drink) {
        ledger.record(drink);
        return drink.priceCents();
    }
}
