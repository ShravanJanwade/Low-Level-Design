package dailygrind.shift;

import java.util.List;

/** Runs the opening jobs, each on its own thread, and returns once every one is done. */
public final class MorningOpening {
    /** Starts every job and waits until all of them have finished. */
    public void open(List<OpeningJob> jobs) throws InterruptedException {
        OpeningBoard board = new OpeningBoard(jobs.size());
        for (OpeningJob job : jobs) {
            Thread worker = new Thread(() -> runAndReport(job, board));
            worker.setDaemon(true);
            worker.start();
        }
        board.awaitAllDone();
    }

    private static void runAndReport(OpeningJob job, OpeningBoard board) {
        try {
            job.work().run();
        } finally {
            board.jobDone();
        }
    }
}
