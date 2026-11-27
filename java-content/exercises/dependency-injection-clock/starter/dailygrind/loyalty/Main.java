package dailygrind.loyalty;

/** Ana collects five stamps today and earns a free drink. */
public class Main {
    public static void main(String[] args) {
        StampService stamps = new StampService();

        for (int i = 1; i <= 5; i++) {
            stamps.addStamp("Ana");
        }
        System.out.println("Ana has " + stamps.liveStamps("Ana") + " live stamps");
        System.out.println("Free drink due: " + stamps.freeDrinkDue("Ana"));
    }
}
