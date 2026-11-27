public class Main {
    /** A token bucket that earns one token back every refillMillis, worked out on each call. */
    static final class Bucket {
        private final int capacity;
        private final long refillMillis;
        private int tokens;
        private long lastRefillMillis;

        Bucket(int capacity, long refillMillis) {
            this.capacity = capacity;
            this.refillMillis = refillMillis;
            this.tokens = capacity;
        }

        boolean tryAcquire(long nowMillis) {
            long earned = (nowMillis - lastRefillMillis) / refillMillis;
            if (earned > 0) {
                tokens = (int) Math.min(capacity, tokens + earned);
                lastRefillMillis += earned * refillMillis;
            }
            if (tokens == 0) {
                return false;
            }
            tokens--;
            return true;
        }
    }

    public static void main(String[] args) {
        Bucket bucket = new Bucket(2, 1_000);
        long[] times = {0, 0, 0, 1_500, 2_000};
        for (long t : times) {
            System.out.println(t + " " + (bucket.tryAcquire(t) ? "allowed" : "rejected"));
        }
    }
}
