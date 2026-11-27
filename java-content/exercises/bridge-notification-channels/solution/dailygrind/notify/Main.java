package dailygrind.notify;

/** Sends notifications over three channels from five small classes. */
public class Main {
    public static void main(String[] args) {
        Channel email = new EmailChannel();
        Channel sms = new SmsChannel();
        Channel push = new PushChannel();

        System.out.println(new OrderReadyNotification(email, 42).send("ana@example.com"));
        System.out.println(new OrderReadyNotification(sms, 42).send("555-0101"));
        System.out.println(new PromoNotification(sms, "Mocha", 20).send("555-0101"));
        System.out.println(new PromoNotification(push, "Mocha", 20).send("ana"));
    }
}
