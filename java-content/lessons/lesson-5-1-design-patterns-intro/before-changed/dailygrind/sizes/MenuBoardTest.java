package dailygrind.sizes;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class MenuBoardTest {
    @Test
    @DisplayName("lists a 400-cent latte in every size")
    void listsEverySize() {
        assertEquals(
                List.of("Latte SMALL: 400", "Latte MEDIUM: 450", "Latte LARGE: 480", "Latte EXTRA_LARGE: 520"),
                new MenuBoard().lines("Latte", 400));
    }

    @Test
    @DisplayName("rejects a size code the factory does not know")
    void rejectsUnknownSize() {
        assertThrows(IllegalArgumentException.class, () -> SizePricingFactory.create("HUGE"));
    }
}
