package dailygrind.tax;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Tax rules by country")
class TaxRulesTest {
    @Test
    @DisplayName("Germany's 19% VAT is already inside the shelf price")
    void germanVat() {
        TaxRule germany = TaxRules.forCountry("DE");
        assertEquals(190, germany.taxCents(1_190));
        assertEquals(1_190, germany.totalCents(1_190));
    }

    @Test
    @DisplayName("the US adds 6.25% sales tax on top of the shelf price")
    void usSalesTax() {
        TaxRule us = TaxRules.forCountry("US");
        assertEquals(63, us.taxCents(1_000));
        assertEquals(1_063, us.totalCents(1_000));
    }

    @Test
    @DisplayName("the UK receipt shows the VAT inside the price")
    void ukTaxLine() {
        assertEquals("includes VAT 20%: 200 cents", new Checkout("UK").taxLine(1_200));
    }

    @Test
    @DisplayName("Japan's 10% consumption tax is inside the shelf price")
    void japan() {
        Checkout japan = new Checkout("JP");
        assertEquals(1_100, japan.totalCents(1_100));
        assertEquals("includes consumption tax 10%: 100 cents", japan.taxLine(1_100));
    }

    @Test
    @DisplayName("a country without a tax rule is refused")
    void unknownCountry() {
        assertThrows(IllegalArgumentException.class, () -> TaxRules.forCountry("FR"));
    }
}
