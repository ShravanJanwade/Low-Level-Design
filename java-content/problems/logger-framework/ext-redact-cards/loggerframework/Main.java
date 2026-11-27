package loggerframework;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import loggerframework.format.JsonFormatter;
import loggerframework.format.RedactingFormatter;
import loggerframework.format.TextFormatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;
import loggerframework.sink.ConsoleSink;

/** The extension: card numbers are masked by wrapping each formatter, so no sink ever sees one. */
public final class Main {

    public static void main(String[] args) throws InterruptedException {
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);
        ConsoleSink console = new ConsoleSink(System.out);
        LogHandler chain = new LevelFilter(Level.INFO);
        chain.then(new SinkHandler(new RedactingFormatter(new TextFormatter()), console))
                .then(new LevelFilter(Level.ERROR))
                .then(new SinkHandler(new RedactingFormatter(new JsonFormatter()), console));
        Logger payments = new Logger("payments", clock, chain);

        Thread till = new Thread(() -> {
            payments.info("Order 1234567 paid by card 4000056655665556");
            payments.error("Card 4242424242424242 declined");
        }, "till-1");
        till.start();
        till.join();
    }
}
