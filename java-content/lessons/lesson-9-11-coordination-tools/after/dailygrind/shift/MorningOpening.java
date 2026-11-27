package dailygrind.shift;

import java.util.List;
import java.util.concurrent.CountDownLatch;

/** Runs the opening jobs, each on its own thread, and returns once every one is done. */
public final class MorningOpening {
    /** Starts every job and waits until all of them have finished. */
    public void open(List<OpeningJob> jobs) throws InterruptedException {
        CountDownLatch jobsLeft = new CountDownLatch(jobs.size());
        for (OpeningJob job : jobs) {
            Thread worker = new Thread(() -> runAndCountDown(job, jobsLeft));
            worker.setDaemon(true);
            worker.start();
        }
        jobsLeft.await();
    }

    private static void runAndCountDown(OpeningJob job, CountDownLatch jobsLeft) {
        try {
            job.work().run();
        } finally {
            jobsLeft.countDown();
        }
    }
}
