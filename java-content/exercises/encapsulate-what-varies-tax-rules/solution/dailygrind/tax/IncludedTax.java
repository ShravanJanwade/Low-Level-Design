package dailygrind.tax;

import java.util.Objects;

/** A tax such as VAT that is already inside the shelf price, as in Germany, the UK and Japan. */
public final class IncludedTax implements TaxRule {
    private final String name;
    private final int percent;

    public IncludedTax(String name, int percent) {
        if (percent <= 0) {
            throw new IllegalArgumentException("The rate must be positive");
        }
        this.name = Objects.requireNonNull(name, "name");
        this.percent = percent;
    }

    @Override
    public long taxCents(long shelfPriceCents) {
        long divisor = 100L + percent;
        return (shelfPriceCents * percent + divisor / 2) / divisor;
    }

    @Override
    public long totalCents(long shelfPriceCents) {
        return shelfPriceCents;
    }

    @Override
    public String label() {
        return "includes " + name + " " + percent + "%";
    }
}
