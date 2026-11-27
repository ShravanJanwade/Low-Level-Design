package loggerframework;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import loggerframework.format.JsonFormatter;
import loggerframework.format.TextFormatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;
import loggerframework.sink.ConsoleSink;
import loggerframework.sink.MemorySink;

/** Runs part 2: one chain feeds three sinks, each behind its own level gate and in its own format. */
public final class Main {

    public static void main(String[] args) throws InterruptedException {
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);
        MemorySink recent = new MemorySink(3);
        MemorySink alerts = new MemorySink(10);
        LogHandler chain = new SinkHandler(new TextFormatter(), recent);
        chain.then(new LevelFilter(Level.INFO))
                .then(new SinkHandler(new TextFormatter(), new ConsoleSink(System.out)))
                .then(new LevelFilter(Level.ERROR))
                .then(new SinkHandler(new JsonFormatter(), alerts));
        Logger checkout = new Logger("checkout", clock, chain);

        Thread till = new Thread(() -> {
            checkout.debug("Basket has 3 items");
            checkout.info("Order 42 placed");
            checkout.warn("Card reader slow to answer");
            checkout.error("Card \"4242\" declined");
            checkout.debug("Retrying with cash");
        }, "till-1");
        till.start();
        till.join();

        System.out.println("Support screen, last 3 lines:");
        recent.lines().forEach(line -> System.out.println("  " + line));
        System.out.println("Alerts as JSON:");
        alerts.lines().forEach(line -> System.out.println("  " + line));
    }
}
