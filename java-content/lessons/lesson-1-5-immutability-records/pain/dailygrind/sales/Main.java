package dailygrind.sales;

import java.util.List;

/** Prices never changed during the day before; happy hour changes the latte's price at 3 pm. */
public class Main {
    public static void main(String[] args) {
        MenuItem latte = new MenuItem("Latte", 450);
        Receipt morning = new Receipt(List.of(latte));
        System.out.println("Morning receipt: " + morning.totalCents());

        latte.setPriceCents(360); // the change request: happy hour
        Receipt afternoon = new Receipt(List.of(latte));
        System.out.println("Afternoon receipt: " + afternoon.totalCents());
        System.out.println("Morning receipt: " + morning.totalCents());
    }
}
