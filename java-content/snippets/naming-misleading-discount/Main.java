public class Main {
    static final int STUDENT_PERCENT_OFF = 10;

    // Meant to return the student discount on a price.
    static long discount(long priceCents) {
        return priceCents * (100 - STUDENT_PERCENT_OFF) / 100;
    }

    public static void main(String[] args) {
        long latte = 450;
        long off = discount(latte);
        System.out.println("discount: " + off);
        System.out.println("to pay: " + (latte - off));
    }
}
