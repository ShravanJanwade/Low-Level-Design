package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cold brew")
class ColdBrewTest {
    @Test
    @DisplayName("a cold brew costs 425 cents and has 200 mg of caffeine")
    void coldBrew() {
        assertEquals(425, new ColdBrew().priceCents());
        assertEquals(200, new ColdBrew().caffeineMg());
    }
}
