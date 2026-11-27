package dailygrind.giftcards;

/** Sells a gift card, takes a payment, tops it up and checks a big order. */
public class Main {
    public static void main(String[] args) {
        GcData g = new GcData("GC-1042", 2_000);
        g.sub(450);
        g.add(1_000);
        System.out.println(g.getC() + " holds " + g.getB() + " cents after " + g.getN() + " payment");
        System.out.println("can cover a 3000-cent order: " + g.chk(3_000));
    }
}
