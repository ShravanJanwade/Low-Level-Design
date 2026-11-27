package dailygrind.channels;

/** Taking drinks away: a fee for each paper cup. */
public final class ToGo implements OrderChannel {
    private static final long CUP_FEE_CENTS = 25;

    @Override
    public long feeCents(int drinks) {
        return CUP_FEE_CENTS * drinks;
    }

    @Override
    public String packaging() {
        return "paper cups";
    }
}
