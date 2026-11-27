package dailygrind.channels;

/** Office catering: one flat service fee, and the coffee goes out in thermal carafes. */
public final class Catering implements OrderChannel {
    private static final long SERVICE_FEE_CENTS = 500;

    @Override
    public long feeCents(int drinks) {
        return SERVICE_FEE_CENTS;
    }

    @Override
    public String packaging() {
        return "thermal carafes";
    }
}
