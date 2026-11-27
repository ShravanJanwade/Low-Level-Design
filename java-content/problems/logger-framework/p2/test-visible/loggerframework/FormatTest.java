package loggerframework;

import static org.junit.jupiter.api.Assertions.assertEquals;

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

@DisplayName("Formats and sinks, part 2")
class FormatTest {
    private static final Instant NINE = Instant.parse("2026-03-02T09:00:00Z");
    private final Clock clock = Clock.fixed(NINE, ZoneOffset.UTC);

    @Test
    @DisplayName("the text formatter writes the time, level, thread, logger and message")
    void textFormat() {
        LogRecord record = new LogRecord(NINE, Level.INFO, "checkout", "till-1", "Order 42 placed");

        assertEquals("2026-03-02T09:00:00Z INFO [till-1] checkout: Order 42 placed", new TextFormatter().format(record));
    }

    @Test
    @DisplayName("the JSON formatter writes one object with every field")
    void jsonFormat() {
        LogRecord record = new LogRecord(NINE, Level.ERROR, "payments", "till-2", "Card declined");

        assertEquals("{\"time\":\"2026-03-02T09:00:00Z\",\"level\":\"ERROR\",\"logger\":\"payments\","
                + "\"thread\":\"till-2\",\"message\":\"Card declined\"}", new JsonFormatter().format(record));
    }

    @Test
    @DisplayName("the JSON formatter escapes quotes, backslashes and line breaks")
    void jsonEscapes() {
        LogRecord record = new LogRecord(NINE, Level.WARN, "files", "main", "Path \"C:\\shop\"\nnot found");

        String line = new JsonFormatter().format(record);

        assertEquals("\"message\":\"Path \\\"C:\\\\shop\\\"\\nnot found\"}", line.substring(line.indexOf("\"message\"")));
    }

    @Test
    @DisplayName("a sink handler writes with the formatter it was given")
    void handlerUsesItsFormatter() {
        List<String> lines = new ArrayList<>();
        Logger logger = new Logger("checkout", clock, new SinkHandler(record -> record.level() + "|" + record.message(), lines::add));

        logger.warn("Card reader slow to answer");

        assertEquals(List.of("WARN|Card reader slow to answer"), lines);
    }

    @Test
    @DisplayName("one chain sends each record to every sink whose level gate it passes")
    void severalSinks() {
        MemorySink everything = new MemorySink(10);
        MemorySink console = new MemorySink(10);
        MemorySink alerts = new MemorySink(10);
        LogHandler chain = new SinkHandler(new TextFormatter(), everything);
        chain.then(new LevelFilter(Level.INFO))
                .then(new SinkHandler(new TextFormatter(), console))
                .then(new LevelFilter(Level.ERROR))
                .then(new SinkHandler(new JsonFormatter(), alerts));
        Logger logger = new Logger("checkout", clock, chain);

        logger.debug("Basket has 3 items");
        logger.info("Order 42 placed");
        logger.error("Card declined");

        assertEquals(3, everything.lines().size());
        assertEquals(2, console.lines().size());
        assertEquals(1, alerts.lines().size());
    }

    @Test
    @DisplayName("the memory sink keeps only its newest lines, oldest first")
    void memorySinkKeepsNewest() {
        MemorySink sink = new MemorySink(2);

        sink.write("one");
        sink.write("two");
        sink.write("three");

        assertEquals(List.of("two", "three"), sink.lines());
    }
}
