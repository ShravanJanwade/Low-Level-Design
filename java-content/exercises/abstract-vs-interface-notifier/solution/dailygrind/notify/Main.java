package dailygrind.notify;

/** Ana hears about her latte by email; Ben gets a text message about his flat white. */
public class Main {
    public static void main(String[] args) {
        Customer ana = new Customer("Ana", "ana@example.com", null);
        Customer ben = new Customer("Ben", "ben@example.com", "555-0142");

        EmailNotifier email = new EmailNotifier();
        SmsNotifier sms = new SmsNotifier();
        new OrderService(email).orderReady(ana, "latte");
        new OrderService(sms).orderReady(ben, "flat white");

        email.sent().forEach(System.out::println);
        sms.sent().forEach(System.out::println);
    }
}
