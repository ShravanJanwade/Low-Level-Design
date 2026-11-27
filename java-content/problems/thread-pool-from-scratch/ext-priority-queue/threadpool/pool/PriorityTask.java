package threadpool.pool;

import java.util.Comparator;
import java.util.Objects;

/** A task with a priority; a queue ordered by ORDER hands out the highest priority first, then the oldest. */
public record PriorityTask(int priority, long sequence, Runnable task) implements Runnable {
    /** Highest priority first, equal priorities by sequence; any other Runnable counts as priority 0. */
    public static final Comparator<Runnable> ORDER =
            Comparator.<Runnable>comparingInt(PriorityTask::priorityOf)
                    .reversed()
                    .thenComparingLong(PriorityTask::sequenceOf);

    public PriorityTask {
        Objects.requireNonNull(task, "task");
    }

    @Override
    public void run() {
        task.run();
    }

    private static int priorityOf(Runnable task) {
        return task instanceof PriorityTask prioritized ? prioritized.priority() : 0;
    }

    private static long sequenceOf(Runnable task) {
        return task instanceof PriorityTask prioritized ? prioritized.sequence() : Long.MAX_VALUE;
    }
}
