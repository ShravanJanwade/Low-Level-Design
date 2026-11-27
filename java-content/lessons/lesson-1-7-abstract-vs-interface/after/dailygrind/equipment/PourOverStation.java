package dailygrind.equipment;

/** The pour-over station: only the step that differs. */
public class PourOverStation extends Machine {
    public PourOverStation() {
        super("Pour-over station");
    }

    @Override
    protected String extract(String drink) {
        return "pours it slowly over the grounds for " + drink;
    }
}
