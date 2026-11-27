package dailygrind.tax;

import java.util.Objects;

/** Totals an order from the online shop and writes its tax line, using whatever rule it is given. */
public final class Checkout {
    private final TaxRule rule;

    public Checkout(TaxRule rule) {
        this.rule = Objects.requireNonNull(rule, "rule");
    }

    /** Looks up the rule for a country code such as "DE", once. */
    public Checkout(String countryCode) {
        this(TaxRules.forCountry(countryCode));
    }

    /** What the customer pays for goods with this shelf price, in cents. */
    public long totalCents(long shelfPriceCents) {
        return rule.totalCents(shelfPriceCents);
    }

    /** The receipt's tax line, such as "includes VAT 19%: 190 cents". */
    public String taxLine(long shelfPriceCents) {
        return rule.label() + ": " + rule.taxCents(shelfPriceCents) + " cents";
    }
}
