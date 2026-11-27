package dailygrind.counter;

/** Makes drinks: fetches the cup for each size. */
public class Barista {
    public String cupFor(String size) {
        switch (size) {
            case "S":
                return "8 oz cup";
            case "M":
                return "12 oz cup";
            case "L":
                return "16 oz cup";
            case "XL":
                return "20 oz cup";
            default:
                throw new IllegalArgumentException("Unknown size " + size);
        }
    }
}
