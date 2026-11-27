package dailygrind.tax;

import java.util.Map;
import java.util.Objects;

/** Finds the tax rule for a country. The only class that knows country codes. */
public final class TaxRules {
    private static final Map<String, TaxRule> BY_COUNTRY =
            Map.of(
                    "DE", new IncludedTax("VAT", 19),
                    "UK", new IncludedTax("VAT", 20),
                    "JP", new IncludedTax("consumption tax", 10),
                    "US", new AddedTax("sales tax", 625));

    private TaxRules() {}

    /** The rule for a country code such as "DE"; throws IllegalArgumentException for any other code. */
    public static TaxRule forCountry(String countryCode) {
        TaxRule rule = BY_COUNTRY.get(Objects.requireNonNull(countryCode, "countryCode"));
        if (rule == null) {
            throw new IllegalArgumentException("No tax rule for " + countryCode);
        }
        return rule;
    }
}
