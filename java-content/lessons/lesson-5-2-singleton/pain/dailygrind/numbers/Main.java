package dailygrind.numbers;

/** A morning rush: orders arrive at the register and at the kiosk. */
public class Main {
    public static void main(String[] args) {
        Register register = new Register();
        Kiosk kiosk = new Kiosk();
        System.out.println(register.takeOrder("latte"));
        System.out.println(kiosk.takeOrder("mocha"));
        System.out.println(register.takeOrder("flat white"));
    }
}
