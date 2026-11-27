package dailygrind.tiers;

/** Three customers buy 1000 cents of coffee each: a gold member, a silver regular and a newcomer. */
public class Main {
    public static void main(String[] args) {
        Till till = new Till();
        Customer ana = Customer.gold("Ana", 3);
        Customer ben = Customer.silver("Ben", 52);
        Customer cy = Customer.regular("Cy", 1);
        System.out.println("Ana: " + till.totalCents(ana, 1_000) + " cents, " + till.badge(ana));
        System.out.println("Ben: " + till.totalCents(ben, 1_000) + " cents, " + till.badge(ben));
        System.out.println("Cy: " + till.totalCents(cy, 1_000) + " cents, " + till.badge(cy));
    }
}
