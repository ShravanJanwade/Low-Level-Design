package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MobileApp")
class MobileAppTest {
    private final Boiler boiler = new Boiler();
    private final MobileApp app = new MobileApp(new Grinder(), boiler, new Pump(boiler), new MilkSteamer());

    @Test
    @DisplayName("an espresso grinds, heats, flushes and pulls a shot, in that order")
    void espresso() {
        assertEquals("espresso: 18 g ground, water at 93 C, group head flushed, 30 ml shot", app.espresso());
    }

    @Test
    @DisplayName("a latte adds 180 ml of steamed milk")
    void latte() {
        assertEquals(
                "latte: 18 g ground, water at 93 C, group head flushed, 30 ml shot, 180 ml milk steamed",
                app.latte());
    }
}
