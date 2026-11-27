package dailygrind.ordering;

/** A phone order with a typo, and a payment that comes up short: nothing stops either one. */
public class Main {
    public static void main(String[] args) {
        Order typo = new PhoneDesk().orderLattes("Ana", -2);
        System.out.println("phone order: " + typo.cups() + " cups, total " + typo.totalCents() + " cents");

        Order latte = new MobileApp().orderLattes("Ben", 1);
        System.out.println("paid 400 for a 450 latte, change: " + latte.pay(400) + " cents");
    }
}
