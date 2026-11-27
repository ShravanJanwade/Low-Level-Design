package dailygrind.channels;

/** Drinking in the café: no fee, and the drinks come in mugs. */
public final class ForHere implements OrderChannel {
    @Override
    public long feeCents(int drinks) {
        return 0;
    }

    @Override
    public String packaging() {
        return "mugs";
    }
}
