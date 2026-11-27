package threadpool.pool;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.Callable;
import java.util.concurrent.CancellationException;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Future;
import java.util.concurrent.RunnableFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Consumer;

/** A submitted Callable and its outcome: a worker runs it once, get() waits, and listeners hear when it ends. */
final class TaskFuture<T> implements RunnableFuture<T>, ListenableFuture<T> {
    private enum State { WAITING, RUNNING, SUCCEEDED, FAILED, CANCELLED }

    private final Callable<T> task;
    private final AtomicReference<State> state = new AtomicReference<>(State.WAITING);
    private final CountDownLatch finished = new CountDownLatch(1);
    private final List<Consumer<? super Future<T>>> listeners = new ArrayList<>(); // guarded by listeners
    private boolean notified; // guarded by listeners: true once the listeners have been told
    private T value; // written before finished counts down, read only after it has
    private Throwable failure; // the same

    TaskFuture(Callable<T> task) {
        this.task = Objects.requireNonNull(task, "task");
    }

    /** Runs the task once, unless it was cancelled while it waited in the queue. */
    @Override
    public void run() {
        if (!state.compareAndSet(State.WAITING, State.RUNNING)) {
            return;
        }
        try {
            value = task.call();
            state.set(State.SUCCEEDED);
        } catch (Throwable thrown) {
            failure = thrown;
            state.set(State.FAILED);
        } finally {
            finish();
        }
    }

    /** Succeeds only while the task still waits; a task a worker has started always finishes. */
    @Override
    public boolean cancel(boolean mayInterruptIfRunning) {
        if (!state.compareAndSet(State.WAITING, State.CANCELLED)) {
            return false;
        }
        finish();
        return true;
    }

    @Override
    public void whenDone(Consumer<? super Future<T>> listener) {
        Objects.requireNonNull(listener, "listener");
        boolean alreadyDone;
        synchronized (listeners) {
            alreadyDone = notified;
            if (!alreadyDone) {
                listeners.add(listener);
            }
        }
        if (alreadyDone) {
            listener.accept(this); // outside the lock, like every listener call
        }
    }

    @Override
    public boolean isCancelled() {
        return state.get() == State.CANCELLED;
    }

    @Override
    public boolean isDone() {
        return finished.getCount() == 0;
    }

    @Override
    public T get() throws InterruptedException, ExecutionException {
        finished.await();
        return outcome();
    }

    @Override
    public T get(long timeout, TimeUnit unit)
            throws InterruptedException, ExecutionException, TimeoutException {
        if (!finished.await(timeout, unit)) {
            throw new TimeoutException("The task did not finish within " + timeout + " " + unit);
        }
        return outcome();
    }

    /** Wakes every waiter, then tells each listener once, holding no lock while they run. */
    private void finish() {
        finished.countDown();
        List<Consumer<? super Future<T>>> toTell;
        synchronized (listeners) {
            notified = true;
            toTell = List.copyOf(listeners);
            listeners.clear();
        }
        toTell.forEach(listener -> listener.accept(this));
    }

    private T outcome() throws ExecutionException {
        return switch (state.get()) {
            case SUCCEEDED -> value;
            case FAILED -> throw new ExecutionException(failure);
            default -> throw new CancellationException("The task was cancelled before it started");
        };
    }
}
