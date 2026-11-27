package dailygrind.rewards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Rewards, hidden cases")
class RewardsHiddenTest {
    @Test
    @DisplayName("an empty catalog has no cheapest reward")
    @SuppressWarnings("rawtypes")
    void emptyCatalog() {
        RewardCatalog catalog = new RewardCatalog();
        assertTrue(catalog.cheapest().isEmpty());
    }

    @Test
    @DisplayName("the catalog refuses a 21st reward")
    @SuppressWarnings({"rawtypes", "unchecked"})
    void refusesTooManyRewards() {
        RewardCatalog catalog = new RewardCatalog();
        for (int i = 0; i < 20; i++) {
            catalog.add(new FreeDrink("latte"));
        }
        assertThrows(IllegalStateException.class, () -> catalog.add(new FreeDrink("mocha")));
    }

    @Test
    @DisplayName("size counts the rewards added")
    @SuppressWarnings({"rawtypes", "unchecked"})
    void sizeCountsRewards() {
        RewardCatalog catalog = new RewardCatalog();
        catalog.add(new FreeDrink("latte"));
        catalog.add(new SizeUpgrade("mocha"));
        assertEquals(2, catalog.size());
    }

    @Test
    @DisplayName("the house catalog comes from a static method and holds two rewards")
    @SuppressWarnings("rawtypes")
    void houseCatalog() throws ReflectiveOperationException {
        Method factory = RewardCatalog.class.getMethod("withHouseRewards");
        if (!Modifier.isStatic(factory.getModifiers())) {
            fail("withHouseRewards is underlined in the diagram, so make it static");
        }
        RewardCatalog catalog = (RewardCatalog) factory.invoke(null);
        assertEquals(2, catalog.size());
        assertEquals("Upsize any drink (4 stamps)", ((Reward) catalog.cheapest().orElseThrow()).describe());
    }

    @Test
    @DisplayName("describe uses each reward's own cost and kind")
    void describeUsesOwnCost() {
        assertEquals("Upsize latte (4 stamps)", new SizeUpgrade("latte").describe());
    }
}
