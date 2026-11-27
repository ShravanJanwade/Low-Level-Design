package logger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The tests phase: one rule per test, with a sink that remembers what it was given. */
class LoggerTest {
    private final List<String> lines = new ArrayList<>();
    private final Sink memory = (level, message) -> lines.add(level + " " + message);

    @Test
    @DisplayName("drops messages below the minimum level")
    void dropsMessagesBelowTheMinimum() {
        Logger logger = new Logger(LogLevel.WARN, List.of(memory));

        logger.info("server started");

        assertEquals(List.of(), lines);
    }

    @Test
    @DisplayName("sends a message at the minimum level to every sink")
    void sendsToEverySink() {
        List<String> second = new ArrayList<>();
        Logger logger = new Logger(LogLevel.WARN, List.of(memory, (level, message) -> second.add(message)));

        logger.warn("disk 91% full");

        assertEquals(List.of("WARN disk 91% full"), lines);
        assertEquals(List.of("disk 91% full"), second);
    }

    @Test
    @DisplayName("refuses to build a logger with no sinks")
    void refusesNoSinks() {
        assertThrows(IllegalArgumentException.class, () -> new Logger(LogLevel.INFO, List.of()));
    }
}
