package dailygrind.tax;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Tax rules by country, hidden cases")
class TaxRulesHiddenTest {
    @Test
    @DisplayName("VAT inside a price rounds to the nearest cent")
    void includedTaxRounds() {
        assertEquals(160, TaxRules.forCountry("DE").taxCents(1_000));
    }

    @Test
    @DisplayName("sales tax rounds to the nearest cent")
    void addedTaxRounds() {
        assertEquals(62, TaxRules.forCountry("US").taxCents(999));
    }

    @Test
    @DisplayName("the US receipt shows the tax added at checkout")
    void usCheckout() {
        Checkout us = new Checkout("US");
        assertEquals(1_275, us.totalCents(1_200));
        assertEquals("sales tax 6.25%: 75 cents", us.taxLine(1_200));
    }

    @Test
    @DisplayName("customers in the UK pay the shelf price")
    void ukPaysShelfPrice() {
        assertEquals(1_200, new Checkout("UK").totalCents(1_200));
    }

    @Test
    @DisplayName("two checkouts keep their own country's rule")
    void checkoutsAreSeparate() {
        Checkout germany = new Checkout("DE");
        Checkout us = new Checkout("US");
        assertEquals(1_000, germany.totalCents(1_000));
        assertEquals(1_063, us.totalCents(1_000));
    }

    @Test
    @DisplayName("Checkout refuses a country without a tax rule")
    void checkoutRefusesUnknownCountry() {
        assertThrows(IllegalArgumentException.class, () -> new Checkout("FR").totalCents(1_000));
    }
}
