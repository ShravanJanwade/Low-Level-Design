package dailygrind.bar;

/** Four drinks through a three-button cache. */
public class Main {
    public static void main(String[] args) {
        RecentDrinks recent = new RecentDrinks();
        recent.put("latte", 450L);
        recent.put("mocha", 475L);
        recent.put("tea", 300L);
        recent.get("latte"); // using latte makes it the most recent
        recent.put("flat white", 425L); // a fourth drink pushes out the least recent
        System.out.println(recent.keySet());
    }
}
