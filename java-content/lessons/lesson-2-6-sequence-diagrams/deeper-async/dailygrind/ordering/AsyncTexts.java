package dailygrind.ordering;

import java.util.Objects;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;

/** Sends order texts on an executor, so orderPlaced returns before the text goes out. */
public final class AsyncTexts {
    private final TextSender sender;
    private final Executor executor;

    public AsyncTexts(TextSender sender, Executor executor) {
        this.sender = Objects.requireNonNull(sender, "sender");
        this.executor = Objects.requireNonNull(executor, "executor");
    }

    public CompletableFuture<Void> orderPlaced(String customer, String drink) {
        String text = "Your " + drink + " is being made";
        return CompletableFuture.runAsync(() -> sender.send(customer, text), executor);
    }
}
