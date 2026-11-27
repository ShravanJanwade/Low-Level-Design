package dailygrind.giftcards;

import java.util.Objects;

/** Manages gift card data. */
public class GcData {
    private final String c;
    private long b;
    private int n;

    public GcData(String c, long b) {
        if (b <= 0 || b > 50_000) {
            throw new IllegalArgumentException("bad amt: " + b);
        }
        this.c = Objects.requireNonNull(c, "c");
        this.b = b;
    }

    /** Adds. */
    public void add(long amt) {
        if (amt <= 0) {
            throw new IllegalArgumentException("bad amt: " + amt);
        }
        if (b + amt > 50_000) {
            throw new IllegalStateException("over max");
        }
        b += amt;
    }

    /** Subtracts. */
    public void sub(long amt) {
        if (amt <= 0) {
            throw new IllegalArgumentException("bad amt: " + amt);
        }
        if (amt > b) {
            throw new IllegalStateException("not enough");
        }
        b -= amt;
        n++;
    }

    public boolean chk(long amt) {
        return amt <= b;
    }

    public String getC() {
        return c;
    }

    public long getB() {
        return b;
    }

    public int getN() {
        return n;
    }
}
