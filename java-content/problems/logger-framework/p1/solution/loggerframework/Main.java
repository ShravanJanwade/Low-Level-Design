package loggerframework;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;
import loggerframework.sink.ConsoleSink;

/** Runs part 1: a level gate in front of the console, shared by two loggers on the till's thread. */
public final class Main {

    public static void main(String[] args) throws InterruptedException {
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);
        LogHandler chain = new LevelFilter(Level.INFO);
        chain.then(new SinkHandler(new ConsoleSink(System.out)));
        Logger checkout = new Logger("checkout", clock, chain);
        Logger kitchen = new Logger("kitchen", clock, chain);

        Thread till = new Thread(() -> {
            checkout.debug("Basket has 3 items");
            checkout.info("Order 42 placed");
            checkout.warn("Card reader slow to answer");
            kitchen.info("Order 42 ready");
            checkout.error("Payment for order 43 declined");
        }, "till-1");
        till.start();
        till.join();
    }
}
