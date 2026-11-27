package dailygrind.shift;

/** Counts the opening jobs still running, so the café opens only when every one is done. */
public final class OpeningBoard {
    private int jobsLeft; // guarded by this

    public OpeningBoard(int jobs) {
        if (jobs < 0) {
            throw new IllegalArgumentException("jobs must not be negative");
        }
        this.jobsLeft = jobs;
    }

    /** A job calls this once, when it has finished. */
    public synchronized void jobDone() {
        jobsLeft--;
        if (jobsLeft == 0) {
            notifyAll();
        }
    }

    /** Waits until every job has called jobDone(). */
    public synchronized void awaitAllDone() throws InterruptedException {
        while (jobsLeft > 0) {
            wait();
        }
    }
}
