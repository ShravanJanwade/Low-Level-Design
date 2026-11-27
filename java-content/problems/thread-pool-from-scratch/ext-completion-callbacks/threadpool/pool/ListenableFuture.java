package threadpool.pool;

import java.util.concurrent.Future;
import java.util.function.Consumer;

/** A future that also tells its listeners when the task finishes, fails or is cancelled. */
public interface ListenableFuture<T> extends Future<T> {
    /** Calls the listener once the future is done: on the finishing thread, or at once if it already is. */
    void whenDone(Consumer<? super Future<T>> listener);
}
