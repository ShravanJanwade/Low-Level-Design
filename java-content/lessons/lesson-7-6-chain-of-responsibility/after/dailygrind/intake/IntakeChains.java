package dailygrind.intake;

import java.util.Set;

/** Builds each channel's chain: the one place that knows which checks run, and in what order. */
public final class IntakeChains {
    private static final int MOBILE_MAX_ITEMS = 6;

    private IntakeChains() {}

    public static OrderHandler mobile(Set<String> soldOut) {
        OrderHandler head = new SizeLimit(MOBILE_MAX_ITEMS);
        head.then(new StockCheck(soldOut)).then(new Kitchen());
        return head;
    }

    public static OrderHandler catering(Set<String> soldOut) {
        OrderHandler head = new StockCheck(soldOut);
        head.then(new Kitchen());
        return head;
    }
}
