import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static void main(String[] args) {
        Deque<String> plates = new ArrayDeque<>();
        plates.push("blue");
        plates.push("green");
        plates.push("red");

        Deque<String> line = new ArrayDeque<>();
        line.offer("Ana");
        line.offer("Ben");
        line.offer("Cy");

        System.out.println(plates.pop() + " " + line.poll());
        System.out.println(plates + " " + line);
    }
}
