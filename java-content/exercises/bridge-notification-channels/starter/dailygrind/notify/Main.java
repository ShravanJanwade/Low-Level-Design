package dailygrind.notify;

/** Sends today's notifications: one class for every type-and-channel pair. */
public class Main {
    public static void main(String[] args) {
        System.out.println(new OrderReadyEmail(42).send("ana@example.com"));
        System.out.println(new OrderReadySms(42).send("555-0101"));
        System.out.println(new PromoSms("Mocha", 20).send("555-0101"));
    }
}
