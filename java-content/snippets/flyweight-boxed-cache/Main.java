public class Main {
    public static void main(String[] args) {
        Integer small1 = 100;
        Integer small2 = 100;
        Integer big1 = 1000;
        Integer big2 = 1000;
        int plain = 1000;
        System.out.println(small1 == small2);
        System.out.println(big1 == big2);
        System.out.println(big1 == plain);
        System.out.println(big1.equals(big2));
    }
}
