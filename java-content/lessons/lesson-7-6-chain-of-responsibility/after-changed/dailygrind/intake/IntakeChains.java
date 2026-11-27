package dailygrind.intake;

import java.util.Set;

/** Builds each channel's chain: the one place that knows which checks run, and in what order. */
public final class IntakeChains {
    private static final int MOBILE_MAX_ITEMS = 6;
    private static final int MAX_PER_ITEM = 4;

    private IntakeChains() {}

    public static OrderHandler mobile(Set<String> soldOut) {
        OrderHandler head = new SizeLimit(MOBILE_MAX_ITEMS);
        head.then(new PerItemLimit(MAX_PER_ITEM)).then(new StockCheck(soldOut)).then(new Kitchen());
        return head;
    }

    public static OrderHandler catering(Set<String> soldOut) {
        OrderHandler head = new PerItemLimit(MAX_PER_ITEM);
        head.then(new StockCheck(soldOut)).then(new Kitchen());
        return head;
    }
}
