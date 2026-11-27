package matchingengine.engine;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import matchingengine.book.OrderBook;

/** A symbol's book and the one thread allowed to touch it: every change and read runs on that thread. */
final class SymbolWriter {
    private final OrderBook book = new OrderBook(); // confined to the writer thread
    private final ExecutorService thread;

    SymbolWriter(String symbol) {
        this.thread = Executors.newSingleThreadExecutor(work -> new Thread(work, "writer-" + symbol));
    }

    /** Queues work for the writer thread; the future completes with its answer. */
    <T> CompletableFuture<T> run(Function<OrderBook, T> work) {
        return CompletableFuture.supplyAsync(() -> work.apply(book), thread);
    }

    /** Lets queued work finish, then stops the writer thread. */
    void stop() throws InterruptedException {
        thread.shutdown();
        if (!thread.awaitTermination(1, TimeUnit.SECONDS)) {
            thread.shutdownNow();
        }
    }
}
