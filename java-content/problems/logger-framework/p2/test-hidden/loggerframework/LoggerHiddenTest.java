package loggerframework;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import loggerframework.format.TextFormatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;

@DisplayName("Logger and handlers, part 1, hidden cases")
class LoggerHiddenTest {
    private final Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);

    @Test
    @DisplayName("a filter in the middle stops a record for the handlers after it, not before it")
    void filterInTheMiddle() {
        List<String> before = new ArrayList<>();
        List<String> after = new ArrayList<>();
        LogHandler head = new SinkHandler(new TextFormatter(), before::add);
        head.then(new LevelFilter(Level.WARN)).then(new SinkHandler(new TextFormatter(), after::add));
        Logger logger = new Logger("checkout", clock, head);

        logger.info("Order 42 placed");
        logger.warn("Card reader slow to answer");

        assertEquals(2, before.size());
        assertEquals(1, after.size());
    }

    @Test
    @DisplayName("then returns the handler it links, so a chain reads left to right")
    void thenReturnsNext() {
        LogHandler head = new LevelFilter(Level.DEBUG);
        LogHandler sink = new SinkHandler(new TextFormatter(), line -> { });

        assertSame(sink, head.then(sink));
    }

    @Test
    @DisplayName("a handler can be linked to only one next handler")
    void linkOnce() {
        LogHandler head = new LevelFilter(Level.DEBUG);
        head.then(new SinkHandler(new TextFormatter(), line -> { }));

        assertThrows(IllegalStateException.class, () -> head.then(new SinkHandler(new TextFormatter(), line -> { })));
    }

    @Test
    @DisplayName("a chain cannot loop back on itself")
    void noLoops() {
        LogHandler first = new LevelFilter(Level.DEBUG);
        LogHandler second = new LevelFilter(Level.INFO);
        assertThrows(IllegalArgumentException.class, () -> first.then(first));

        first.then(second);

        assertThrows(IllegalArgumentException.class, () -> second.then(first));
    }

    @Test
    @DisplayName("a blank logger name is refused")
    void blankName() {
        LogHandler chain = new LevelFilter(Level.DEBUG);

        assertThrows(IllegalArgumentException.class, () -> new Logger(" ", clock, chain));
    }

    @Test
    @DisplayName("a line names the thread that logged it")
    void threadName() throws InterruptedException {
        List<String> lines = Collections.synchronizedList(new ArrayList<>());
        Logger logger = new Logger("checkout", clock, new SinkHandler(new TextFormatter(), lines::add));

        Thread till = new Thread(() -> logger.info("Order 42 placed"), "till-3");
        till.start();
        till.join();

        assertEquals(List.of("2026-03-02T09:00:00Z INFO [till-3] checkout: Order 42 placed"), lines);
    }

    @Test
    @DisplayName("the time comes from the clock the logger was given")
    void injectedClock() {
        List<String> lines = new ArrayList<>();
        Clock later = Clock.fixed(Instant.parse("2026-12-31T23:59:59Z"), ZoneOffset.UTC);

        new Logger("checkout", later, new SinkHandler(new TextFormatter(), lines::add)).error("Till offline");

        assertEquals("2026-12-31T23:59:59Z", lines.get(0).split(" ")[0]);
    }

    @Test
    @DisplayName("two loggers can share one chain")
    void sharedChain() {
        List<String> lines = new ArrayList<>();
        LogHandler chain = new LevelFilter(Level.INFO);
        chain.then(new SinkHandler(new TextFormatter(), lines::add));

        new Logger("checkout", clock, chain).info("Order 42 placed");
        new Logger("kitchen", clock, chain).info("Order 42 ready");

        assertEquals(List.of("checkout:", "kitchen:"), lines.stream().map(line -> line.split(" ")[3]).toList());
    }

    @Test
    @DisplayName("a message and its level cannot be missing")
    void nothingMissing() {
        Logger logger = new Logger("checkout", clock, new SinkHandler(new TextFormatter(), line -> { }));

        assertThrows(NullPointerException.class, () -> logger.info(null));
        assertThrows(NullPointerException.class, () -> logger.log(null, "Order 42 placed"));
    }
}
