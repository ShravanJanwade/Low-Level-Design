package greet;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicInteger;

/** Builds greetings and counts how many it built. */
public final class Greeter {
  private final AtomicInteger count = new AtomicInteger();

  public String greet(String name) {
    Objects.requireNonNull(name, "name");
    count.incrementAndGet();
    return "Hello, " + name + "!";
  }

  public int count() {
    return count.get();
  }
}
