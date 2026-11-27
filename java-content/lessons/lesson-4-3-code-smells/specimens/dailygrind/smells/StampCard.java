package dailygrind.smells;

/** A stamp card that only holds numbers: a getter and a setter for each. */
public class StampCard {
    private int stamps;
    private int freeDrinks;

    public int getStamps() {
        return stamps;
    }

    public void setStamps(int stamps) {
        this.stamps = stamps;
    }

    public int getFreeDrinks() {
        return freeDrinks;
    }

    public void setFreeDrinks(int freeDrinks) {
        this.freeDrinks = freeDrinks;
    }
}
