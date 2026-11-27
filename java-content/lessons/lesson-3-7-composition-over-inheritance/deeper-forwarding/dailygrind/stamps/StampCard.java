package dailygrind.stamps;

/** A loyalty card: one stamp per drink. Its stampAll happens to call stamp for each drink. */
public class StampCard {
    private int stamps;

    public void stamp() {
        stamps++;
    }

    public void stampAll(int drinks) {
        for (int i = 0; i < drinks; i++) {
            stamp();
        }
    }

    public int stamps() {
        return stamps;
    }
}
