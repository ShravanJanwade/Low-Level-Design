package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    private final Boiler boiler = new Boiler();
    private final Till till = new Till(new Grinder(), boiler, new Pump(boiler), new MilkSteamer());

    @Test
    @DisplayName("an espresso grinds, heats, flushes and pulls a shot, in that order")
    void espresso() {
        assertEquals("espresso: 18 g ground, water at 93 C, group head flushed, 30 ml shot", till.espresso());
    }

    @Test
    @DisplayName("a latte adds 180 ml of steamed milk")
    void latte() {
        assertEquals(
                "latte: 18 g ground, water at 93 C, group head flushed, 30 ml shot, 180 ml milk steamed",
                till.latte());
    }
}
