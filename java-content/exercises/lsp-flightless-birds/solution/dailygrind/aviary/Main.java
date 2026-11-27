package dailygrind.aviary;

import java.util.List;

/** Morning at the aviary, then the Sunday air show. Every bird keeps the promises it makes. */
public class Main {
    public static void main(String[] args) {
        List<Bird> aviary = List.of(new Sparrow("Pip"), new Parrot("Kiwi"), new Penguin("Pingu"));
        new Keeper().morningExercise(aviary).forEach(System.out::println);
        System.out.println("air show: " + new AirShow().perform(List.of(new Sparrow("Pip"), new Parrot("Kiwi"))));
    }
}
