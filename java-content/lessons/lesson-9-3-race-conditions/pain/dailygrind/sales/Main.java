package dailygrind.sales;

/** A quiet morning: one till, three customers, two croissants. */
public class Main {
    public static void main(String[] args) {
        CupCounter cups = new CupCounter();
        PastryCase pastries = new PastryCase(2);
        Till front = new Till(cups, pastries);

        for (int customer = 1; customer <= 3; customer++) {
            boolean croissant = front.ringUp();
            System.out.println("Customer " + customer + " gets a croissant: " + croissant);
        }
        System.out.println("Cups sold: " + cups.total());
        System.out.println("Croissants left: " + pastries.left());
    }
}
