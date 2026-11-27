package dailygrind.bar;

/** The container of coffee beans on top of the grinder, measured in grams. */
public class BeanHopper {
    private int grams;

    public BeanHopper(int grams) {
        this.grams = grams;
    }

    public int getGrams() {
        return grams;
    }

    public void setGrams(int grams) {
        this.grams = grams;
    }
}
