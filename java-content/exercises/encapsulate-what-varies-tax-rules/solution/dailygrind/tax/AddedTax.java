package dailygrind.tax;

import java.util.Locale;
import java.util.Objects;

/** A sales tax added on top of the shelf price at checkout, as in US states. */
public final class AddedTax implements TaxRule {
    private static final long BASIS_POINTS_IN_ONE = 10_000;

    private final String name;
    private final int basisPoints;

    /** A rate in basis points: 625 is 6.25%. */
    public AddedTax(String name, int basisPoints) {
        if (basisPoints <= 0) {
            throw new IllegalArgumentException("The rate must be positive");
        }
        this.name = Objects.requireNonNull(name, "name");
        this.basisPoints = basisPoints;
    }

    @Override
    public long taxCents(long shelfPriceCents) {
        return (shelfPriceCents * basisPoints + BASIS_POINTS_IN_ONE / 2) / BASIS_POINTS_IN_ONE;
    }

    @Override
    public long totalCents(long shelfPriceCents) {
        return shelfPriceCents + taxCents(shelfPriceCents);
    }

    @Override
    public String label() {
        return String.format(Locale.ROOT, "%s %d.%02d%%", name, basisPoints / 100, basisPoints % 100);
    }
}
