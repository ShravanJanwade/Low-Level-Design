package loggerframework;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import loggerframework.format.TextFormatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;
import loggerframework.sink.ConsoleSink;

@DisplayName("Logger and handlers, part 1")
class LoggerTest {
    private final Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);
    private final List<String> lines = new ArrayList<>();

    @Test
    @DisplayName("a message at or above the filter's level reaches the sink")
    void atOrAboveLevel() {
        Logger logger = logger(Level.INFO);

        logger.info("Order 42 placed");
        logger.error("Payment declined");

        assertEquals(2, lines.size(), lines.toString());
    }

    @Test
    @DisplayName("a message below the filter's level is dropped")
    void belowLevel() {
        Logger logger = logger(Level.WARN);

        logger.debug("Basket has 3 items");
        logger.info("Order 42 placed");

        assertTrue(lines.isEmpty(), lines.toString());
    }

    @Test
    @DisplayName("each line has the time, level, thread, logger name and message")
    void lineFormat() {
        logger(Level.DEBUG).warn("Card reader slow to answer");

        String thread = Thread.currentThread().getName();
        assertEquals(List.of("2026-03-02T09:00:00Z WARN [" + thread + "] checkout: Card reader slow to answer"), lines);
    }

    @Test
    @DisplayName("the four level methods log at their own level")
    void levelMethods() {
        Logger logger = logger(Level.DEBUG);

        logger.debug("one");
        logger.info("two");
        logger.warn("three");
        logger.error("four");

        assertEquals(List.of("DEBUG", "INFO", "WARN", "ERROR"), lines.stream().map(line -> line.split(" ")[1]).toList());
    }

    @Test
    @DisplayName("handlers run in the order they are linked, and each passes the record on")
    void linkedOrder() {
        List<String> seen = new ArrayList<>();
        LogHandler first = new SinkHandler(new TextFormatter(), line -> seen.add("first"));
        first.then(new SinkHandler(new TextFormatter(), line -> seen.add("second")));

        new Logger("checkout", clock, first).info("Order 42 placed");

        assertEquals(List.of("first", "second"), seen);
    }

    @Test
    @DisplayName("the console sink prints each line on its own line")
    void consoleSink() {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        ConsoleSink sink = new ConsoleSink(new PrintStream(bytes, true, StandardCharsets.UTF_8));

        sink.write("one");
        sink.write("two");

        assertEquals("one" + System.lineSeparator() + "two" + System.lineSeparator(), bytes.toString(StandardCharsets.UTF_8));
    }

    private Logger logger(Level minimum) {
        LogHandler chain = new LevelFilter(minimum);
        chain.then(new SinkHandler(new TextFormatter(), lines::add));
        return new Logger("checkout", clock, chain);
    }
}
