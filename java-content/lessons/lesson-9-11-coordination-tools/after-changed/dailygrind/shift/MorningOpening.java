package dailygrind.shift;

import java.time.Duration;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Runs the opening jobs, each on its own thread, and opens once they are done or time is up. */
public final class MorningOpening {
    private static final Duration DEFAULT_LIMIT = Duration.ofMinutes(2);

    private final Duration limit;

    public MorningOpening() {
        this(DEFAULT_LIMIT);
    }

    public MorningOpening(Duration limit) {
        this.limit = Objects.requireNonNull(limit, "limit");
    }

    /** Starts every job; true once all of them are done, false if the limit passes first. */
    public boolean open(List<OpeningJob> jobs) throws InterruptedException {
        CountDownLatch jobsLeft = new CountDownLatch(jobs.size());
        for (OpeningJob job : jobs) {
            Thread worker = new Thread(() -> runAndCountDown(job, jobsLeft));
            worker.setDaemon(true);
            worker.start();
        }
        return jobsLeft.await(limit.toNanos(), TimeUnit.NANOSECONDS);
    }

    private static void runAndCountDown(OpeningJob job, CountDownLatch jobsLeft) {
        try {
            job.work().run();
        } finally {
            jobsLeft.countDown();
        }
    }
}
