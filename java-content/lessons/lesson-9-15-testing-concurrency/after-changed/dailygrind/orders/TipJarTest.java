package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Tip jar")
class TipJarTest {
    @Test
    @DisplayName("tips from four tills at once all land in the jar")
    void everyTipCounts() throws InterruptedException {
        TipJar jar = new TipJar();

        StartingGate.race(
                4,
                () -> {
                    for (int tip = 0; tip < 1_000; tip++) {
                        jar.add(25);
                    }
                });

        assertEquals(100_000, jar.totalCents());
    }
}
