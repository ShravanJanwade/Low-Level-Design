package loggerframework;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import loggerframework.format.TextFormatter;
import loggerframework.handler.LevelFilter;
import loggerframework.handler.LogHandler;
import loggerframework.handler.SinkHandler;
import loggerframework.model.Level;
import loggerframework.sink.AsyncSink;
import loggerframework.sink.MemorySink;

/** Runs part 3: three tills log at once through one asynchronous sink, then the sink is flushed and closed. */
public final class Main {

    public static void main(String[] args) throws InterruptedException {
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);
        MemorySink memory = new MemorySink(100);
        List<Thread> writers = new ArrayList<>();
        AsyncSink async = new AsyncSink(memory, 100, task -> {
            Thread writer = new Thread(task, "log-writer");
            writers.add(writer);
            return writer;
        });
        LogHandler chain = new LevelFilter(Level.INFO);
        chain.then(new SinkHandler(new TextFormatter(), async));
        Logger checkout = new Logger("checkout", clock, chain);

        List<Thread> tills = new ArrayList<>();
        for (int number = 1; number <= 3; number++) {
            int till = number;
            tills.add(new Thread(() -> {
                for (int order = 1; order <= 4; order++) {
                    checkout.info("Till " + till + " order " + order);
                }
                checkout.debug("Till " + till + " is idle");
            }, "till-" + till));
        }
        tills.forEach(Thread::start);
        for (Thread till : tills) {
            till.join();
        }

        async.flush();
        System.out.println("After flush: " + memory.lines().size() + " lines in the sink");
        async.close();
        System.out.println("After close: writer thread running = " + writers.get(0).isAlive() + ", failures = " + async.failures() + ", dropped = " + async.dropped());
        for (int till = 1; till <= 3; till++) {
            String tag = "[till-" + till + "]";
            List<String> orders = memory.lines().stream()
                    .filter(line -> line.contains(tag))
                    .map(line -> line.substring(line.indexOf(": ") + 2))
                    .toList();
            System.out.println("till-" + till + ": " + orders);
        }
        try {
            async.write("too late");
        } catch (IllegalStateException refused) {
            System.out.println("A write after close: " + refused.getMessage());
        }
    }
}
