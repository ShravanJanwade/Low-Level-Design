package dailygrind.bar;

/** Ana makes two lattes. The shot count she reports is really the machine's. */
public class Main {
    public static void main(String[] args) {
        Barista ana = new Barista("Ana");
        System.out.println(ana.makeLatte());
        System.out.println(ana.makeLatte());
        System.out.println("Shots since descaling: " + ana.shotsPulled());
    }
}
