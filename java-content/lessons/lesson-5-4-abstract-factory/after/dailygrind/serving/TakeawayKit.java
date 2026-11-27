package dailygrind.serving;

/** The parts for drinks to go: a paper cup with a sip lid. */
public final class TakeawayKit implements ServingKit {
    @Override
    public Cup cup() {
        return new PaperCup();
    }

    @Override
    public Cover cover() {
        return new SipLid();
    }
}
