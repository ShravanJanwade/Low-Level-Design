package dailygrind.tax;

/** Finds the tax rule for a country. It should become the only class that knows country codes. */
public final class TaxRules {
    private TaxRules() {}

    /** The rule for a country code such as "DE"; throws IllegalArgumentException for any other code. */
    public static TaxRule forCountry(String countryCode) {
        throw new UnsupportedOperationException(
                "Return a TaxRule for each country Checkout knows today, and for Japan");
    }
}
