package dailygrind.counter;

/** Makes drinks: fetches the cup that fits the size. */
public class Barista {
    public String cupFor(Size size) {
        return size.cupOunces() + " oz cup";
    }
}
