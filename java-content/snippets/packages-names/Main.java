import java.util.List;

public class Main {
    public static void main(String[] args) {
        System.out.println(List.class.getName());
        System.out.println(List.class.getSimpleName());
        System.out.println(List.class.getPackageName());
        System.out.println(Main.class.getPackageName().isEmpty());
    }
}
