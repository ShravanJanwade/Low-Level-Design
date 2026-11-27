package dailygrind.shift;

import java.time.Duration;
import java.util.List;
import java.util.Objects;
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
        OpeningBoard board = new OpeningBoard(jobs.size());
        for (OpeningJob job : jobs) {
            Thread worker = new Thread(() -> runAndReport(job, board));
            worker.setDaemon(true);
            worker.start();
        }
        return board.awaitAllDone(limit.toNanos(), TimeUnit.NANOSECONDS);
    }

    private static void runAndReport(OpeningJob job, OpeningBoard board) {
        try {
            job.work().run();
        } finally {
            board.jobDone();
        }
    }
}
