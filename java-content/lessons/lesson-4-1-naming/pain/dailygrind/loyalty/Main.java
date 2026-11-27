package dailygrind.loyalty;

/** Ana buys three lattes with her student discount, then eight more at full price. */
public class Main {
    public static void main(String[] args) {
        CustData d = new CustData("Ana");
        Till t = new Till();
        Receipt r = new Receipt();
        System.out.println(r.prt(d, t.ring(d, 3, true)));
        System.out.println(r.prt(d, t.ring(d, 8, false)));
        System.out.println("free drink waiting: " + d.chk());
    }
}
