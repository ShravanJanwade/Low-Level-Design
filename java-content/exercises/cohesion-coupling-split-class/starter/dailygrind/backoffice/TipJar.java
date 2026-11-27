package dailygrind.backoffice;

import java.util.List;

/** The tip jar: tips in cents, shared evenly between the staff on shift. */
public final class TipJar {
    public void addTip(long cents) {
        throw new UnsupportedOperationException("Move addTip here from CafeManager");
    }

    public long totalCents() {
        throw new UnsupportedOperationException("Move tipsCents here from CafeManager, renamed totalCents");
    }

    public List<Long> split(int staff) {
        throw new UnsupportedOperationException("Move splitTips here from CafeManager, renamed split");
    }
}
