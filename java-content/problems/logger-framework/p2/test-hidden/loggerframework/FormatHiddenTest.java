package loggerframework;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import loggerframework.format.JsonFormatter;
import loggerframework.format.TextFormatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;
import loggerframework.model.LogRecord;
import loggerframework.sink.MemorySink;

@DisplayName("Formats and sinks, part 2, hidden cases")
class FormatHiddenTest {
    private static final Instant NINE = Instant.parse("2026-03-02T09:00:00Z");
    private final Clock clock = Clock.fixed(NINE, ZoneOffset.UTC);

    @Test
    @DisplayName("the JSON formatter escapes tabs and other control characters")
    void controlCharacters() {
        LogRecord record = new LogRecord(NINE, Level.INFO, "scanner", "main", "a\tb\u0001c\rd");

        String line = new JsonFormatter().format(record);

        assertTrue(line.endsWith("\"message\":\"a\\tb\\u0001c\\rd\"}"), line);
    }

    @Test
    @DisplayName("a JSON line stays one line, whatever the message holds")
    void jsonIsOneLine() {
        LogRecord record = new LogRecord(NINE, Level.ERROR, "kitchen", "main", "first line\nsecond line\r\nthird");

        String line = new JsonFormatter().format(record);

        assertFalse(line.contains("\n") || line.contains("\r"), line);
    }

    @Test
    @DisplayName("every field is escaped, not only the message")
    void everyFieldEscaped() {
        LogRecord record = new LogRecord(NINE, Level.INFO, "shop\"front", "till \"A\"", "ok");

        String line = new JsonFormatter().format(record);

        assertTrue(line.contains("\"logger\":\"shop\\\"front\""), line);
        assertTrue(line.contains("\"thread\":\"till \\\"A\\\"\""), line);
    }

    @Test
    @DisplayName("a memory sink needs room for at least one line")
    void memorySinkCapacity() {
        assertThrows(IllegalArgumentException.class, () -> new MemorySink(0));
    }

    @Test
    @DisplayName("nobody can change a memory sink's lines from outside")
    void memorySinkReadOnly() {
        MemorySink sink = new MemorySink(3);
        sink.write("one");

        assertThrows(UnsupportedOperationException.class, () -> sink.lines().clear());
        assertEquals(List.of("one"), sink.lines());
    }

    @Test
    @DisplayName("two handlers can share one sink and still format differently")
    void sharedSink() {
        List<String> lines = new ArrayList<>();
        LogHandler chain = new SinkHandler(new TextFormatter(), lines::add);
        chain.then(new SinkHandler(new JsonFormatter(), lines::add));

        new Logger("checkout", clock, chain).info("Order 42 placed");

        assertEquals(2, lines.size());
        assertTrue(lines.get(0).startsWith("2026-03-02T09:00:00Z INFO"), lines.get(0));
        assertTrue(lines.get(1).startsWith("{\"time\""), lines.get(1));
    }

    @Test
    @DisplayName("records too quiet for every gate still reach the sinks in front of the first gate")
    void sinksBeforeTheGates() {
        MemorySink everything = new MemorySink(10);
        MemorySink loud = new MemorySink(10);
        LogHandler chain = new SinkHandler(new TextFormatter(), everything);
        chain.then(new LevelFilter(Level.WARN)).then(new SinkHandler(new TextFormatter(), loud));
        Logger logger = new Logger("checkout", clock, chain);

        logger.debug("Basket has 3 items");
        logger.debug("Basket has 4 items");

        assertEquals(2, everything.lines().size());
        assertTrue(loud.lines().isEmpty());
    }
}
