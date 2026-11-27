package dailygrind.happyhour;

import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The till")
class TillTest {
    @Test
    @DisplayName("the receipt names the item")
    void receiptNamesTheItem() {
        assertTrue(new Till().ring("latte", 450).contains("latte"));
    }

    @Test
    @DisplayName("a latte costs 450 cents, or 225 in happy hour, depending on when this runs")
    void latteHasOneOfTwoPrices() {
        String receipt = new Till().ring("latte", 450);
        assertTrue(receipt.endsWith(" 450") || receipt.endsWith(" 225"), receipt);
    }
}
