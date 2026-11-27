package dailygrind.serving;

/** A sticker over the lid that shows whether a delivery was opened on the way. */
public final class TamperSeal implements Cover {
    @Override
    public String fit() {
        return "with a tamper-proof seal";
    }
}
