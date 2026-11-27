package dailygrind.welcome;

import java.time.LocalTime;

/** Prints what the welcome screen shows at three times of day. */
public class Main {
    public static void main(String[] args) {
        Greeting greeting = new Greeting();
        System.out.println("08:00 " + greeting.forCustomer("Ana", LocalTime.of(8, 0)));
        System.out.println("11:30 " + greeting.forCustomer("Ana", LocalTime.of(11, 30)));
        System.out.println("15:00 " + greeting.forCustomer("Ana", LocalTime.of(15, 0)));
    }
}
