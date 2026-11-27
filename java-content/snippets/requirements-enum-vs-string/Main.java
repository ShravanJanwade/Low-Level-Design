public class Main {
    enum Size { SMALL, MEDIUM, LARGE }

    public static void main(String[] args) {
        String typed = "LRAGE";
        System.out.println(typed.equals("LARGE") ? 100 : 0);
        try {
            System.out.println(Size.valueOf(typed));
        } catch (IllegalArgumentException e) {
            System.out.println("rejected " + typed);
        }
        System.out.println(Size.valueOf("LARGE").ordinal());
    }
}
