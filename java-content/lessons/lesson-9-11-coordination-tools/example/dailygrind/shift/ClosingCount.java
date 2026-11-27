package dailygrind.shift;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.BrokenBarrierException;
import java.util.concurrent.CyclicBarrier;

/** Each till counts its own cash at closing; once all have counted, the evening is added up. */
public final class ClosingCount {
    private final long[] counted; // each till writes only its own slot, before the barrier
    private final List<Long> eveningTotals = new ArrayList<>(); // written only by the barrier action
    private final CyclicBarrier tillsCounted;

    public ClosingCount(int tills) {
        this.counted = new long[tills];
        this.tillsCounted = new CyclicBarrier(tills, this::addUpTheEvening);
    }

    /** Records one till's count, then waits until every till has counted this evening. */
    public void tillCounted(int till, long cents) throws InterruptedException, BrokenBarrierException {
        counted[till] = cents;
        tillsCounted.await();
    }

    /** Each evening's takings in cents; read it after the till threads have finished. */
    public List<Long> eveningTotals() {
        return List.copyOf(eveningTotals);
    }

    private void addUpTheEvening() {
        long total = 0;
        for (long cents : counted) {
            total += cents;
        }
        eveningTotals.add(total);
    }
}
