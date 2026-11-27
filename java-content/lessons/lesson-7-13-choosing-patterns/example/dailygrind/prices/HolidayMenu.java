package dailygrind.prices;

import java.util.Objects;

/** A decorator: the same interface, plus a holiday surcharge on every price. */
public final class HolidayMenu implements Menu {
    private static final long SURCHARGE_CENTS = 50;

    private final Menu inner;

    public HolidayMenu(Menu inner) {
        this.inner = Objects.requireNonNull(inner, "inner");
    }

    @Override
    public long priceCents(String drink) {
        return inner.priceCents(drink) + SURCHARGE_CENTS;
    }
}
