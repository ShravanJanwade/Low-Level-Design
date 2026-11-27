package dailygrind.rewards;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Rewards")
class RewardsTest {
    @Test
    @DisplayName("a free drink costs 10 stamps")
    void freeDrinkCost() {
        assertEquals(10, new FreeDrink("latte").costInStamps());
    }

    @Test
    @DisplayName("a free drink describes itself")
    void freeDrinkDescription() {
        assertEquals("Free latte (10 stamps)", new FreeDrink("latte").describe());
    }

    @Test
    @DisplayName("a size upgrade costs 4 stamps and describes itself")
    void sizeUpgrade() {
        SizeUpgrade upsize = new SizeUpgrade("mocha");
        assertEquals(4, upsize.costInStamps());
        assertEquals("Upsize mocha (4 stamps)", upsize.describe());
    }

    @Test
    @DisplayName("the catalog finds the cheapest reward")
    @SuppressWarnings({"rawtypes", "unchecked"})
    void findsTheCheapestReward() {
        RewardCatalog catalog = new RewardCatalog();
        catalog.add(new FreeDrink("latte"));
        catalog.add(new SizeUpgrade("mocha"));
        Reward cheapest = (Reward) catalog.cheapest().orElseThrow();
        assertEquals("Upsize mocha (4 stamps)", cheapest.describe());
    }
}
