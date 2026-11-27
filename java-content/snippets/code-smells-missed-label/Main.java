public class Main {
    static long price(String size) {
        switch (size) {
            case "S":
                return 350;
            case "M":
                return 400;
            case "L":
                return 450;
            case "XL":
                return 500;
            default:
                throw new IllegalArgumentException("Unknown size " + size);
        }
    }

    static String label(String size) {
        return size.equals("S") ? "small" : size.equals("M") ? "medium" : "large";
    }

    public static void main(String[] args) {
        for (String size : new String[] {"M", "L", "XL"}) {
            System.out.println(label(size) + " " + price(size));
        }
    }
}
