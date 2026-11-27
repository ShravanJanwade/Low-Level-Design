public class Main {
    static final int DISCOUNT_PERCENT = 30;

    static long happyHourPrice(long cents) {
        return cents - cents * DISCOUNT_PERCENT / 100;
    }

    static long studentPrice(long cents) {
        return cents - cents * DISCOUNT_PERCENT / 100;
    }

    public static void main(String[] args) {
        System.out.println("happy hour: " + happyHourPrice(500));
        System.out.println("student: " + studentPrice(500));
    }
}
