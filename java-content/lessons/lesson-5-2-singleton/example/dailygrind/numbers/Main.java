package dailygrind.numbers;

/** The same morning rush, now with one counter for every till. */
public class Main {
    public static void main(String[] args) {
        Register register = new Register();
        Kiosk kiosk = new Kiosk();
        System.out.println(register.takeOrder("latte"));
        System.out.println(kiosk.takeOrder("mocha"));
        System.out.println(register.takeOrder("flat white"));
        System.out.println("One counter: " + (OrderNumbers.getInstance() == OrderNumbers.getInstance()));
    }
}
