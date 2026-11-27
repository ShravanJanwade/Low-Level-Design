public class Main {
    static final int MAX_DRINKS = 12;

    static String nested(int drinks) {
        String result;
        if (drinks <= MAX_DRINKS) {
            result = "accepted";
        } else {
            result = "too many";
        }
        return result;
    }

    static String guarded(int drinks) {
        if (drinks >= MAX_DRINKS) {
            return "too many";
        }
        return "accepted";
    }

    public static void main(String[] args) {
        for (int drinks : new int[] {11, 12, 13}) {
            System.out.println(drinks + ": " + nested(drinks) + " / " + guarded(drinks));
        }
    }
}
