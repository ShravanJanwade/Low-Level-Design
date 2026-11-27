package dailygrind.drinks;

/** Makes one of each drink and prints its steps. */
public class Main {
    public static void main(String[] args) {
        System.out.println("Latte: " + String.join(" > ", new Latte().make("Ana")));
        System.out.println("Mocha: " + String.join(" > ", new Mocha().make("Cai")));
        System.out.println("Americano: " + String.join(" > ", new Americano().make("Ben")));
    }
}
