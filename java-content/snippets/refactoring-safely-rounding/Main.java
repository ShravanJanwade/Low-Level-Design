public class Main {
    static long legacyDiscount(long cents) {
        return cents - cents / 10;
    }

    static long tidiedDiscount(long cents) {
        return cents * 9 / 10;
    }

    public static void main(String[] args) {
        for (long cents : new long[] {1000, 945}) {
            long before = legacyDiscount(cents);
            long after = tidiedDiscount(cents);
            String verdict = before == after ? "same" : "CHANGED";
            System.out.println(cents + ": " + before + " " + after + " " + verdict);
        }
    }
}
