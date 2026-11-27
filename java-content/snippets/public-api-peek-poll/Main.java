import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Optional;

public class Main {
    public static void main(String[] args) {
        Deque<String> queue = new ArrayDeque<>();
        queue.add("A-17");
        queue.add("A-18");
        System.out.println(queue.peek());
        System.out.println(queue.peek());
        System.out.println(queue.poll());
        System.out.println(queue.size());

        Deque<String> empty = new ArrayDeque<>();
        Optional<String> next = Optional.ofNullable(empty.peek());
        System.out.println(next.orElse("nobody"));
    }
}
