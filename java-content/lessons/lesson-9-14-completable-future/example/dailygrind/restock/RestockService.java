package dailygrind.restock;

import java.time.Duration;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/** Restocks beans without blocking: each bean is a pipeline, and every bean runs at once. */
public final class RestockService {
    private static final int KILOS = 5;

    private final Roaster roaster;
    private final Duration timeout;

    public RestockService(Roaster roaster, Duration timeout) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
        this.timeout = Objects.requireNonNull(timeout, "timeout");
    }

    /** Quote, then order, then a report line. A failure or a slow roaster becomes a line too. */
    public CompletableFuture<String> restock(String bean) {
        return roaster.quote(bean, KILOS)
                .thenCompose(roaster::order)
                .thenApply(orderId -> bean + ": " + orderId)
                .orTimeout(timeout.toMillis(), TimeUnit.MILLISECONDS)
                .exceptionally(failure -> bean + ": not ordered, " + reason(failure));
    }

    /** Starts every bean's pipeline, then completes once the last of them is done. */
    public CompletableFuture<List<String>> restockAll(List<String> beans) {
        List<CompletableFuture<String>> lines = beans.stream().map(this::restock).toList();
        return CompletableFuture.allOf(lines.toArray(new CompletableFuture<?>[0]))
                .thenApply(allDone -> lines.stream().map(CompletableFuture::join).toList());
    }

    private String reason(Throwable failure) {
        Throwable cause = failure;
        if (cause instanceof CompletionException && cause.getCause() != null) {
            cause = cause.getCause();
        }
        if (cause instanceof TimeoutException) {
            return "no answer within " + timeout.toMillis() + " ms";
        }
        return cause.getMessage();
    }
}
