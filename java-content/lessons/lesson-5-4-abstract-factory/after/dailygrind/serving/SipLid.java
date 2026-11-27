package dailygrind.serving;

/** A lid that snaps onto a paper cup. */
public final class SipLid implements Cover {
    @Override
    public String fit() {
        return "with a sip lid";
    }
}
