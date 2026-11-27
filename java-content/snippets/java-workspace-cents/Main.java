public class Main {
    public static void main(String[] args) {
        long cents = 105;
        System.out.println(cents / 100);
        System.out.println(cents % 100);
        System.out.println(String.format("$%d.%02d", cents / 100, cents % 100));
    }
}
