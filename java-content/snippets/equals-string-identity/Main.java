public class Main {
    public static void main(String[] args) {
        String a = "latte";
        String b = "latte";
        String c = new String("latte");
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
    }
}
